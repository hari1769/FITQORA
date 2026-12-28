import { Test, TestingModule } from '@nestjs/testing';
import { SAFE_USER_SELECT } from '../auth/jwt.strategy.js';
import { UserRole } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AdminService } from './admin.service.js';

describe('AdminService', () => {
  let service: AdminService;
  let prisma: {
    user: {
      count: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
    };
    trainerProfile: {
      count: ReturnType<typeof vi.fn>;
    };
    brandProfile: {
      count: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(async () => {
    prisma = {
      user: {
        count: vi.fn(),
        findMany: vi.fn(),
      },
      trainerProfile: {
        count: vi.fn(),
      },
      brandProfile: {
        count: vi.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [AdminService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<AdminService>(AdminService);
  });

  it('computes overview counts from database tables', async () => {
    prisma.user.count.mockResolvedValue(5);
    prisma.trainerProfile.count
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(1);
    prisma.brandProfile.count
      .mockResolvedValueOnce(3)
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(2);

    const result = await service.getOverview();

    expect(result).toEqual({
      overview: {
        totalUsers: 5,
        totalTrainers: 2,
        activeTrainers: 1,
        totalBrands: 3,
        activeBrands: 1,
        pendingReviews: 3,
      },
    });
  });

  it('returns community users using SAFE_USER_SELECT (never password)', async () => {
    const safeUsers = [
      {
        id: 'u1',
        name: 'Trainee One',
        email: 'trainee@example.com',
        role: UserRole.TRAINEE,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
    prisma.user.findMany.mockResolvedValue(safeUsers);

    const result = await service.getUsers();

    expect(result).toEqual({ users: safeUsers });
    expect(prisma.user.findMany).toHaveBeenCalledWith({
      where: {
        OR: [
          { role: null },
          {
            role: {
              in: [UserRole.TRAINEE, UserRole.TRAINER, UserRole.BRAND],
            },
          },
        ],
      },
      select: SAFE_USER_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  });
});
