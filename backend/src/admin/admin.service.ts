import { Injectable } from '@nestjs/common';
import { SAFE_USER_SELECT } from '../auth/jwt.strategy.js';
import { UserRole } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';

const COMMUNITY_USER_WHERE = {
  OR: [
    { role: null },
    { role: { in: [UserRole.TRAINEE, UserRole.TRAINER, UserRole.BRAND] } },
  ],
};

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const [
      totalUsers,
      totalTrainers,
      activeTrainers,
      totalBrands,
      activeBrands,
      pendingTrainers,
      pendingBrands,
    ] = await Promise.all([
      this.prisma.user.count({ where: COMMUNITY_USER_WHERE }),
      this.prisma.trainerProfile.count(),
      this.prisma.trainerProfile.count({
        where: { verificationStatus: 'verified' },
      }),
      this.prisma.brandProfile.count(),
      this.prisma.brandProfile.count({
        where: { verificationStatus: 'verified' },
      }),
      this.prisma.trainerProfile.count({
        where: { verificationStatus: { in: ['pending', 'in_review'] } },
      }),
      this.prisma.brandProfile.count({
        where: { verificationStatus: { in: ['pending', 'in_review'] } },
      }),
    ]);

    return {
      overview: {
        totalUsers,
        totalTrainers,
        activeTrainers,
        totalBrands,
        activeBrands,
        pendingReviews: pendingTrainers + pendingBrands,
      },
    };
  }

  async getUsers() {
    const users = await this.prisma.user.findMany({
      where: COMMUNITY_USER_WHERE,
      select: SAFE_USER_SELECT,
      orderBy: { createdAt: 'desc' },
    });

    return { users };
  }

  async getLogins(page = 1, limit = 20) {
    const safePage = Math.max(1, Math.floor(page));
    const safeLimit = Math.min(100, Math.max(1, Math.floor(limit)));
    const skip = (safePage - 1) * safeLimit;

    const [total, events] = await Promise.all([
      this.prisma.loginEvent.count(),
      this.prisma.loginEvent.findMany({
        select: {
          id: true,
          method: true,
          createdAt: true,
          user: {
            select: {
              name: true,
              email: true,
              role: true,
            },
          },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip,
        take: safeLimit,
      }),
    ]);

    return {
      logins: events.map((event) => ({
        id: event.id,
        name: event.user.name,
        email: event.user.email,
        role: event.user.role,
        method: event.method,
        createdAt: event.createdAt,
      })),
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      },
    };
  }
}
