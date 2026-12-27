import { ForbiddenException, Injectable } from '@nestjs/common';
import { UserRole } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpsertBrandProfileDto } from './dto/upsert-brand-profile.dto.js';
import { UpsertTrainerProfileDto } from './dto/upsert-trainer-profile.dto.js';

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async getMyTrainerProfile(userId: string) {
    const profile = await this.prisma.trainerProfile.findUnique({
      where: { userId },
    });
    return { profile };
  }

  async upsertTrainerProfile(
    userId: string,
    role: UserRole | null,
    dto: UpsertTrainerProfileDto,
  ) {
    if (role !== UserRole.TRAINER) {
      throw new ForbiddenException(
        'Only trainer accounts can save a trainer profile',
      );
    }

    const hourlyRateInr = dto.hourlyRateInr ?? 0;

    const profile = await this.prisma.trainerProfile.upsert({
      where: { userId },
      create: {
        userId,
        fullName: dto.fullName,
        email: dto.email,
        phone: dto.phone,
        specialization: dto.specialization,
        hourlyRateInr,
      },
      update: {
        fullName: dto.fullName,
        email: dto.email,
        phone: dto.phone,
        specialization: dto.specialization,
        hourlyRateInr,
      },
    });

    return { profile };
  }

  async getMyBrandProfile(userId: string) {
    const profile = await this.prisma.brandProfile.findUnique({
      where: { userId },
    });
    return { profile };
  }

  async upsertBrandProfile(
    userId: string,
    role: UserRole | null,
    dto: UpsertBrandProfileDto,
  ) {
    if (role !== UserRole.BRAND) {
      throw new ForbiddenException(
        'Only brand accounts can save a brand profile',
      );
    }

    const profile = await this.prisma.brandProfile.upsert({
      where: { userId },
      create: {
        userId,
        businessName: dto.businessName,
        businessEmail: dto.businessEmail,
        phone: dto.phone,
        category: dto.category,
      },
      update: {
        businessName: dto.businessName,
        businessEmail: dto.businessEmail,
        phone: dto.phone,
        category: dto.category,
      },
    });

    return { profile };
  }
}
