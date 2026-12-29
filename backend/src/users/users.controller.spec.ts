import { Test, TestingModule } from '@nestjs/testing';
import { GUARDS_METADATA } from '@nestjs/common/constants.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { UserRole } from '../generated/prisma/enums.js';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';

describe('UsersController', () => {
  let controller: UsersController;
  let usersService: {
    getMe: ReturnType<typeof vi.fn>;
    updateMe: ReturnType<typeof vi.fn>;
    updateRole: ReturnType<typeof vi.fn>;
    deleteMe: ReturnType<typeof vi.fn>;
  };

  const mockUser = {
    id: 'u1',
    name: 'Alice',
    email: 'alice@example.com',
    role: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    usersService = {
      getMe: vi.fn(),
      updateMe: vi.fn(),
      updateRole: vi.fn(),
      deleteMe: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: usersService }],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('is protected by JwtAuthGuard', () => {
    const guards = Reflect.getMetadata(GUARDS_METADATA, UsersController) as
      | unknown[]
      | undefined;
    expect(guards).toContain(JwtAuthGuard);
  });

  it('returns the logged-in user profile on getMe', async () => {
    usersService.getMe.mockResolvedValue(mockUser);
    const req = { user: mockUser } as Parameters<UsersController['getMe']>[0];

    await expect(controller.getMe(req)).resolves.toEqual(mockUser);
    expect(usersService.getMe).toHaveBeenCalledWith('u1');
  });

  it('updates name/email on updateMe', async () => {
    const updated = { ...mockUser, name: 'Alice Updated' };
    usersService.updateMe.mockResolvedValue(updated);
    const req = { user: mockUser } as Parameters<UsersController['updateMe']>[0];

    await expect(
      controller.updateMe(req, { name: 'Alice Updated' }),
    ).resolves.toEqual(updated);
    expect(usersService.updateMe).toHaveBeenCalledWith('u1', {
      name: 'Alice Updated',
    });
  });

  it('sets user role on updateRole', async () => {
    const updated = { ...mockUser, role: UserRole.TRAINEE };
    usersService.updateRole.mockResolvedValue(updated);
    const req = { user: mockUser } as Parameters<
      UsersController['updateRole']
    >[0];

    await expect(
      controller.updateRole(req, { role: UserRole.TRAINEE }),
    ).resolves.toEqual(updated);
    expect(usersService.updateRole).toHaveBeenCalledWith(
      'u1',
      UserRole.TRAINEE,
    );
  });

  it('deletes the logged-in user on deleteMe', async () => {
    const response = { message: 'Account deleted successfully', user: mockUser };
    usersService.deleteMe.mockResolvedValue(response);
    const req = { user: mockUser } as Parameters<UsersController['deleteMe']>[0];

    await expect(controller.deleteMe(req)).resolves.toEqual(response);
    expect(usersService.deleteMe).toHaveBeenCalledWith('u1');
  });
});
