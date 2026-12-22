import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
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
    const data: { name?: string; email?: string } = {};

    if (dto.name !== undefined) {
      data.name = dto.name;
    }

    if (dto.email !== undefined) {
      data.email = dto.email;
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException(
        'Provide at least one field to update: name or email',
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
