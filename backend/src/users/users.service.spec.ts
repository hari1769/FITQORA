import {
  BadRequestException,
  ConflictException,
  UnauthorizedException,
  ValidationPipe,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { SAFE_USER_SELECT } from '../auth/jwt.strategy.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateMeDto } from './dto/update-me.dto.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  let service: UsersService;
  let prisma: {
    user: {
      findUnique: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
    };
  };

  const safeUser = {
    id: 'u1',
    name: 'Alice',
    email: 'alice@example.com',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('returns the current user without password', async () => {
    prisma.user.findUnique.mockResolvedValue(safeUser);

    const result = await service.getMe('u1');

    expect(result).toEqual(safeUser);
    expect(result).not.toHaveProperty('password');
    expect(prisma.user.findUnique).toHaveBeenCalledWith({
      where: { id: 'u1' },
      select: SAFE_USER_SELECT,
    });
  });

  it('throws UnauthorizedException (401) on getMe when user was deleted', async () => {
    prisma.user.findUnique.mockResolvedValue(null);

    await expect(service.getMe('deleted-id')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects empty updateMe payload with BadRequestException (400)', async () => {
    await expect(service.updateMe('u1', {})).rejects.toThrow(
      BadRequestException,
    );
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('updates name and email using SAFE_USER_SELECT', async () => {
    const updated = {
      ...safeUser,
      name: 'Alice B',
      email: 'alice.b@example.com',
    };
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.update.mockResolvedValue(updated);

    const result = await service.updateMe('u1', {
      name: 'Alice B',
      email: 'alice.b@example.com',
    });

    expect(result).toEqual(updated);
    expect(result).not.toHaveProperty('password');
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'u1' },
      data: { name: 'Alice B', email: 'alice.b@example.com' },
      select: SAFE_USER_SELECT,
    });
  });

  it('throws ConflictException (409) when updating to an email owned by another user', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'other-user' });

    await expect(
      service.updateMe('u1', { email: 'taken@example.com' }),
    ).rejects.toThrow(ConflictException);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('allows updating to the same email owned by the current user', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'u1' });
    prisma.user.update.mockResolvedValue(safeUser);

    await expect(
      service.updateMe('u1', { email: 'alice@example.com' }),
    ).resolves.toEqual(safeUser);
  });

  it('maps Prisma P2002 to ConflictException (409) and P2025 to UnauthorizedException (401)', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.update.mockRejectedValueOnce({ code: 'P2002' });
    await expect(
      service.updateMe('u1', { email: 'race@example.com' }),
    ).rejects.toThrow(ConflictException);

    prisma.user.update.mockRejectedValueOnce({ code: 'P2025' });
    await expect(service.updateMe('u1', { name: 'Ghost' })).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('deletes the current user without returning password and returns 401 on P2025', async () => {
    prisma.user.delete.mockResolvedValueOnce(safeUser);

    const result = await service.deleteMe('u1');
    expect(result).toEqual({
      message: 'Account deleted successfully',
      user: safeUser,
    });
    expect(result.user).not.toHaveProperty('password');
    expect(prisma.user.delete).toHaveBeenCalledWith({
      where: { id: 'u1' },
      select: SAFE_USER_SELECT,
    });

    prisma.user.delete.mockRejectedValueOnce({ code: 'P2025' });
    await expect(service.deleteMe('deleted-id')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects disallowed fields like password or role in UpdateMeDto via ValidationPipe', async () => {
    const pipe = new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    });

    await expect(
      pipe.transform(
        { name: 'Alice', password: 'newpassword' },
        { type: 'body', metatype: UpdateMeDto },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      pipe.transform(
        { role: 'admin' },
        { type: 'body', metatype: UpdateMeDto },
      ),
    ).rejects.toThrow(BadRequestException);

    await expect(
      pipe.transform(
        { email: 'bad-email' },
        { type: 'body', metatype: UpdateMeDto },
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
