import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: {
    user: {
      findUnique: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
    };
  };
  let jwtService: {
    sign: ReturnType<typeof vi.fn>;
    verifyAsync: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: vi.fn(),
        create: vi.fn(),
      },
    };
    jwtService = {
      sign: vi.fn().mockReturnValue('signed-jwt'),
      verifyAsync: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('registers a new user with a hashed password, null role, and omits password in response', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockImplementation(
      ({ data }: { data: { name: string; email: string; password: string } }) =>
        Promise.resolve({
          id: 'user-1',
          name: data.name,
          email: data.email,
          role: null,
          password: data.password,
        }),
    );

    const result = await service.register(
      'Alice',
      'alice@example.com',
      'secret123',
    );

    expect(result).toEqual({
      message: 'Registration successful',
      user: {
        id: 'user-1',
        name: 'Alice',
        email: 'alice@example.com',
        role: null,
      },
      access_token: 'signed-jwt',
    });
    expect(result.user).not.toHaveProperty('password');

    const createArg = prisma.user.create.mock.calls[0][0] as {
      data: { password: string };
    };
    expect(createArg.data.password).not.toBe('secret123');
    await expect(
      bcrypt.compare('secret123', createArg.data.password),
    ).resolves.toBe(true);
  });

  it('throws ConflictException (409) when registering a duplicate email', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'existing',
      email: 'alice@example.com',
    });

    await expect(
      service.register('Alice', 'alice@example.com', 'secret123'),
    ).rejects.toThrow(ConflictException);
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('logs in with valid credentials and returns role and access_token', async () => {
    const hashedPassword = await bcrypt.hash('secret123', 4);
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-1',
      name: 'Alice',
      email: 'alice@example.com',
      role: 'TRAINEE',
      password: hashedPassword,
    });

    const result = await service.login('alice@example.com', 'secret123');

    expect(result).toEqual({
      message: 'Login successful',
      role: 'TRAINEE',
      user: {
        id: 'user-1',
        name: 'Alice',
        email: 'alice@example.com',
        role: 'TRAINEE',
      },
      access_token: 'signed-jwt',
    });
    expect(jwtService.sign).toHaveBeenCalledWith({
      sub: 'user-1',
      email: 'alice@example.com',
      role: 'TRAINEE',
    });
  });

  it('throws UnauthorizedException (401) for wrong password', async () => {
    const hashedPassword = await bcrypt.hash('secret123', 4);
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-1',
      name: 'Alice',
      email: 'alice@example.com',
      role: null,
      password: hashedPassword,
    });

    await expect(
      service.login('alice@example.com', 'wrongpass'),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException (401) when user does not exist', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(
      service.login('missing@example.com', 'secret123'),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('returns unauthenticated on getSession when token is missing or invalid', async () => {
    await expect(service.getSession(null)).resolves.toEqual({
      authenticated: false,
      user: null,
    });

    jwtService.verifyAsync.mockRejectedValueOnce(new Error('bad token'));
    await expect(service.getSession('bad')).resolves.toEqual({
      authenticated: false,
      user: null,
    });
  });

  it('returns authenticated safe user on getSession when token is valid', async () => {
    const safeUser = {
      id: 'user-1',
      name: 'Alice',
      email: 'alice@example.com',
      role: 'TRAINEE',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    jwtService.verifyAsync.mockResolvedValueOnce({ sub: 'user-1' });
    prisma.user.findUnique.mockResolvedValueOnce(safeUser);

    await expect(service.getSession('good-token')).resolves.toEqual({
      authenticated: true,
      user: safeUser,
    });
  });
});
