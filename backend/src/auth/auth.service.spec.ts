import {
  ConflictException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { SheetSyncService } from '../sheets/sheet-sync.service.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: {
    user: {
      findUnique: ReturnType<typeof vi.fn>;
      create: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
    };
    loginEvent: {
      create: ReturnType<typeof vi.fn>;
    };
  };
  let jwtService: {
    sign: ReturnType<typeof vi.fn>;
    verifyAsync: ReturnType<typeof vi.fn>;
  };
  let sheetSyncService: {
    scheduleSync: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
      loginEvent: {
        create: vi.fn().mockResolvedValue({}),
      },
    };
    jwtService = {
      sign: vi.fn().mockReturnValue('signed-jwt'),
      verifyAsync: vi.fn(),
    };
    sheetSyncService = {
      scheduleSync: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwtService },
        { provide: SheetSyncService, useValue: sheetSyncService },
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
    expect(prisma.loginEvent.create).toHaveBeenCalledWith({
      data: { userId: 'user-1', method: 'PASSWORD' },
    });
    expect(sheetSyncService.scheduleSync).toHaveBeenCalledTimes(1);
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

  it('rejects password login with 401 for Google-only users (password null)', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'user-g1',
      name: 'Google User',
      email: 'g@example.com',
      role: null,
      password: null,
      googleId: 'google-1',
    });

    await expect(service.login('g@example.com', 'secret123')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('creates a new user with null password and null role on first Google login', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce(null) // by googleId
      .mockResolvedValueOnce(null); // by email
    prisma.user.create.mockResolvedValue({
      id: 'user-new-g',
      name: 'New Google User',
      email: 'newg@example.com',
      password: null,
      googleId: 'google-new',
      role: null,
    });

    const result = await service.loginWithGoogle({
      googleId: 'google-new',
      email: 'NewG@Example.com',
      name: 'New Google User',
      emailVerified: true,
    });

    expect(prisma.user.create).toHaveBeenCalledWith({
      data: {
        name: 'New Google User',
        email: 'newg@example.com',
        password: null,
        googleId: 'google-new',
      },
    });
    expect(result).toEqual({
      message: 'Login successful',
      role: null,
      user: {
        id: 'user-new-g',
        name: 'New Google User',
        email: 'newg@example.com',
        role: null,
      },
      access_token: 'signed-jwt',
    });
  });

  it('logs in an existing user matched by googleId without creating a duplicate', async () => {
    prisma.user.findUnique.mockResolvedValueOnce({
      id: 'user-g1',
      name: 'Google User',
      email: 'g@example.com',
      role: 'TRAINEE',
      password: null,
      googleId: 'google-1',
    });

    const result = await service.loginWithGoogle({
      googleId: 'google-1',
      email: 'g@example.com',
      name: 'Google User',
      emailVerified: true,
    });

    expect(prisma.user.create).not.toHaveBeenCalled();
    expect(prisma.user.update).not.toHaveBeenCalled();
    expect(result.role).toBe('TRAINEE');
    expect(result.user.id).toBe('user-g1');
  });

  it('links googleId to an existing non-admin verified email account without duplicating', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce(null) // by googleId
      .mockResolvedValueOnce({
        id: 'user-existing',
        name: 'Existing User',
        email: 'existing@example.com',
        role: 'TRAINER',
        password: 'hashed-password',
        googleId: null,
      });
    prisma.user.update.mockResolvedValue({
      id: 'user-existing',
      name: 'Existing User',
      email: 'existing@example.com',
      role: 'TRAINER',
      password: 'hashed-password',
      googleId: 'google-link',
    });

    const result = await service.loginWithGoogle({
      googleId: 'google-link',
      email: 'existing@example.com',
      name: 'Existing User',
      emailVerified: true,
    });

    expect(prisma.user.create).not.toHaveBeenCalled();
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'user-existing' },
      data: { googleId: 'google-link' },
    });
    expect(result.role).toBe('TRAINER');
    expect(result.user.id).toBe('user-existing');
    expect(prisma.loginEvent.create).toHaveBeenCalledWith({
      data: { userId: 'user-existing', method: 'GOOGLE' },
    });
    expect(sheetSyncService.scheduleSync).toHaveBeenCalledTimes(1);
  });

  it('blocks Google linking for ADMIN accounts without updating googleId', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce(null) // by googleId
      .mockResolvedValueOnce({
        id: 'admin-1',
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'ADMIN',
        password: 'hashed-password',
        googleId: null,
      });

    await expect(
      service.loginWithGoogle({
        googleId: 'google-admin-attempt',
        email: 'admin@example.com',
        name: 'Admin User',
        emailVerified: true,
      }),
    ).rejects.toThrow(
      new ForbiddenException('admin_password_required'),
    );
    expect(prisma.user.update).not.toHaveBeenCalled();
    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('rejects Google sign-in when email is not verified', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        id: 'user-existing',
        email: 'existing@example.com',
        role: 'TRAINEE',
        googleId: null,
      });

    await expect(
      service.loginWithGoogle({
        googleId: 'google-unverified',
        email: 'existing@example.com',
        name: 'Existing User',
        emailVerified: false,
      }),
    ).rejects.toThrow(new UnauthorizedException('google_email_unverified'));
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('rejects linking a second googleId to an already linked email row', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({
        id: 'user-existing',
        email: 'existing@example.com',
        role: 'TRAINEE',
        googleId: 'google-original',
      });

    await expect(
      service.loginWithGoogle({
        googleId: 'google-different',
        email: 'existing@example.com',
        name: 'Existing User',
        emailVerified: true,
      }),
    ).rejects.toThrow(new ConflictException('google_account_conflict'));
    expect(prisma.user.update).not.toHaveBeenCalled();
  });
});
