import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { SafeUser } from '../auth/jwt.strategy.js';
import { UpsertBrandProfileDto } from './dto/upsert-brand-profile.dto.js';
import { UpsertTrainerProfileDto } from './dto/upsert-trainer-profile.dto.js';
import { ProfilesService } from './profiles.service.js';

interface AuthenticatedRequest extends Request {
  user: SafeUser;
}

@Controller('api/v1')
@UseGuards(JwtAuthGuard)
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Get('trainers/profile/me')
  getMyTrainerProfile(@Req() req: AuthenticatedRequest) {
    return this.profilesService.getMyTrainerProfile(req.user.id);
  }

  @Post('trainers/profile')
  upsertTrainerProfile(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpsertTrainerProfileDto,
  ) {
    return this.profilesService.upsertTrainerProfile(
      req.user.id,
      req.user.role,
      dto,
    );
  }

  @Get('brands/profile/me')
  getMyBrandProfile(@Req() req: AuthenticatedRequest) {
    return this.profilesService.getMyBrandProfile(req.user.id);
  }

  @Post('brands/profile')
  upsertBrandProfile(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpsertBrandProfileDto,
  ) {
    return this.profilesService.upsertBrandProfile(
      req.user.id,
      req.user.role,
      dto,
    );
  }
}
