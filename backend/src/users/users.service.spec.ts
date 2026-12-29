import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  UnauthorizedException,
  ValidationPipe,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { SAFE_USER_SELECT } from '../auth/jwt.strategy.js';
import { UserRole } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateMeDto } from './dto/update-me.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
import { UsersService } from './users.service.js';

describe('UsersService', () => {
  let service: UsersService;
  let prisma: {
    user: {
      findUnique: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
      updateMany: ReturnType<typeof vi.fn>;
      delete: ReturnType<typeof vi.fn>;
    };
  };

  const safeUser = {
    id: 'u1',
    name: 'Alice',
    email: 'alice@example.com',
    phone: null,
    fitnessGoal: null,
    role: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: vi.fn(),
        update: vi.fn(),
        updateMany: vi.fn(),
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

  it('updates phone and fitnessGoal and maps empty strings to null', async () => {
    const updated = {
      ...safeUser,
      phone: '+91 98765 43210',
      fitnessGoal: 'Train 4x weekly',
    };
    prisma.user.update.mockResolvedValueOnce(updated);

    const result = await service.updateMe('u1', {
      phone: '+91 98765 43210',
      fitnessGoal: 'Train 4x weekly',
    });

    expect(result).toEqual(updated);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'u1' },
      data: { phone: '+91 98765 43210', fitnessGoal: 'Train 4x weekly' },
      select: SAFE_USER_SELECT,
    });

    prisma.user.update.mockResolvedValueOnce(safeUser);
    await service.updateMe('u1', { phone: '', fitnessGoal: '' });
    expect(prisma.user.update).toHaveBeenLastCalledWith({
      where: { id: 'u1' },
      data: { phone: null, fitnessGoal: null },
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

  it('sets role once when user role is null', async () => {
    const withRole = { ...safeUser, role: UserRole.TRAINER };
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 'u1', role: null })
      .mockResolvedValueOnce(withRole);
    prisma.user.updateMany.mockResolvedValue({ count: 1 });

    await expect(service.updateRole('u1', UserRole.TRAINER)).resolves.toEqual(
      withRole,
    );
    expect(prisma.user.updateMany).toHaveBeenCalledWith({
      where: { id: 'u1', role: null },
      data: { role: UserRole.TRAINER },
    });
  });

  it('returns ConflictException (409) on a second role change for non-admin users', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      role: UserRole.TRAINEE,
    });

    await expect(service.updateRole('u1', UserRole.BRAND)).rejects.toThrow(
      ConflictException,
    );
    expect(prisma.user.updateMany).not.toHaveBeenCalled();
  });

  it('returns ConflictException (409) on concurrent second role update when updateMany matches 0 rows', async () => {
    prisma.user.findUnique
      .mockResolvedValueOnce({ id: 'u1', role: null })
      .mockResolvedValueOnce({ id: 'u1' });
    prisma.user.updateMany.mockResolvedValue({ count: 0 });

    await expect(service.updateRole('u1', UserRole.TRAINEE)).rejects.toThrow(
      ConflictException,
    );
  });

  it('rejects self-assignment to ADMIN with ForbiddenException (403)', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 'u1', role: null });

    await expect(service.updateRole('u1', UserRole.ADMIN)).rejects.toThrow(
      ForbiddenException,
    );
    expect(prisma.user.updateMany).not.toHaveBeenCalled();
  });

  it('allows an existing ADMIN user to update role without 409', async () => {
    const adminUpdated = { ...safeUser, role: UserRole.TRAINEE };
    prisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      role: UserRole.ADMIN,
    });
    prisma.user.update.mockResolvedValue(adminUpdated);

    await expect(service.updateRole('u1', UserRole.TRAINEE)).resolves.toEqual(
      adminUpdated,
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

  it('rejects disallowed fields and invalid roles in DTOs via ValidationPipe', async () => {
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

    await expect(
      pipe.transform(
        { role: 'INVALID' },
        { type: 'body', metatype: UpdateRoleDto },
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
