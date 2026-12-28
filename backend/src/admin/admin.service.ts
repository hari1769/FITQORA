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
}
