import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserRole } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SAFE_USER_SELECT, SafeUser } from '../auth/jwt.strategy.js';
import { UpdateMeDto } from './dto/update-me.dto.js';

function getPrismaErrorCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string): Promise<SafeUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: SAFE_USER_SELECT,
    });

    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }

    return user;
  }

  async updateMe(userId: string, dto: UpdateMeDto): Promise<SafeUser> {
    const data: {
      name?: string;
      email?: string;
      phone?: string | null;
      fitnessGoal?: string | null;
    } = {};

    if (dto.name !== undefined) {
      data.name = dto.name;
    }

    if (dto.email !== undefined) {
      data.email = dto.email;
    }

    if (dto.phone !== undefined) {
      data.phone = dto.phone === '' ? null : dto.phone;
    }

    if (dto.fitnessGoal !== undefined) {
      data.fitnessGoal = dto.fitnessGoal === '' ? null : dto.fitnessGoal;
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException(
        'Provide at least one field to update: name, email, phone, or fitnessGoal',
      );
    }

    if (data.email !== undefined) {
      const existing = await this.prisma.user.findUnique({
        where: { email: data.email },
        select: { id: true },
      });

      if (existing && existing.id !== userId) {
        throw new ConflictException('Email already registered');
      }
    }

    try {
      return await this.prisma.user.update({
        where: { id: userId },
        data,
        select: SAFE_USER_SELECT,
      });
    } catch (error) {
      const code = getPrismaErrorCode(error);
      if (code === 'P2002') {
        throw new ConflictException('Email already registered');
      }
      if (code === 'P2025') {
        throw new UnauthorizedException('User no longer exists');
      }
      throw error;
    }
  }

  async updateRole(userId: string, role: UserRole): Promise<SafeUser> {
    const existing = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true },
    });

    if (!existing) {
      throw new UnauthorizedException('User no longer exists');
    }

    if (existing.role === UserRole.ADMIN) {
      try {
        return await this.prisma.user.update({
          where: { id: userId },
          data: { role },
          select: SAFE_USER_SELECT,
        });
      } catch (error) {
        if (getPrismaErrorCode(error) === 'P2025') {
          throw new UnauthorizedException('User no longer exists');
        }
        throw error;
      }
    }

    if (role === UserRole.ADMIN) {
      throw new ForbiddenException('Cannot self-assign ADMIN role');
    }

    if (existing.role !== null) {
      throw new ConflictException(
        'Role has already been set and cannot be changed',
      );
    }

    const updated = await this.prisma.user.updateMany({
      where: { id: userId, role: null },
      data: { role },
    });

    if (updated.count === 0) {
      const current = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { id: true },
      });
      if (!current) {
        throw new UnauthorizedException('User no longer exists');
      }
      throw new ConflictException(
        'Role has already been set and cannot be changed',
      );
    }

    return this.getMe(userId);
  }

  async deleteMe(
    userId: string,
  ): Promise<{ message: string; user: SafeUser }> {
    try {
      const user = await this.prisma.user.delete({
        where: { id: userId },
        select: SAFE_USER_SELECT,
      });

      return {
        message: 'Account deleted successfully',
        user,
      };
    } catch (error) {
      if (getPrismaErrorCode(error) === 'P2025') {
        throw new UnauthorizedException('User no longer exists');
      }
      throw error;
    }
  }
}
