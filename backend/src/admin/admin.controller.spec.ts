import { GUARDS_METADATA } from '@nestjs/common/constants.js';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ROLES_KEY } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { UserRole } from '../generated/prisma/enums.js';
import { AdminController } from './admin.controller.js';
import { AdminService } from './admin.service.js';

describe('AdminController', () => {
  let controller: AdminController;
  let adminService: {
    getOverview: ReturnType<typeof vi.fn>;
    getUsers: ReturnType<typeof vi.fn>;
    getLogins: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    adminService = {
      getOverview: vi.fn(),
      getUsers: vi.fn(),
      getLogins: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdminController],
      providers: [{ provide: AdminService, useValue: adminService }],
    }).compile();

    controller = module.get<AdminController>(AdminController);
  });

  it('is protected by JwtAuthGuard, RolesGuard, and @Roles(ADMIN)', () => {
    const guards = Reflect.getMetadata(GUARDS_METADATA, AdminController) as
      | unknown[]
      | undefined;
    expect(guards).toContain(JwtAuthGuard);
    expect(guards).toContain(RolesGuard);

    const roles = Reflect.getMetadata(ROLES_KEY, AdminController) as
      | UserRole[]
      | undefined;
    expect(roles).toEqual([UserRole.ADMIN]);
  });

  it('delegates overview and users requests to AdminService', async () => {
    const overviewPayload = {
      overview: {
        totalUsers: 4,
        totalTrainers: 1,
        activeTrainers: 0,
        totalBrands: 1,
        activeBrands: 1,
        pendingReviews: 1,
      },
    };
    adminService.getOverview.mockResolvedValue(overviewPayload);
    await expect(controller.getOverview()).resolves.toEqual(overviewPayload);

    const usersPayload = { users: [] };
    adminService.getUsers.mockResolvedValue(usersPayload);
    await expect(controller.getUsers()).resolves.toEqual(usersPayload);

    const loginsPayload = {
      logins: [],
      pagination: { page: 2, limit: 10, total: 0, totalPages: 1 },
    };
    adminService.getLogins.mockResolvedValue(loginsPayload);
    await expect(
      controller.getLogins({ page: 2, limit: 10 }),
    ).resolves.toEqual(loginsPayload);
    expect(adminService.getLogins).toHaveBeenCalledWith(2, 10);
  });
});
