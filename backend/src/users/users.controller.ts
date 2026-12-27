import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { SafeUser } from '../auth/jwt.strategy.js';
import { UsersService } from './users.service.js';
import { UpdateMeDto } from './dto/update-me.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';

interface AuthenticatedRequest extends Request {
  user: SafeUser;
}

@Controller('api/v1/users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  getMe(@Req() req: AuthenticatedRequest) {
    return this.usersService.getMe(req.user.id);
  }

  @Patch('me')
  updateMe(@Req() req: AuthenticatedRequest, @Body() dto: UpdateMeDto) {
    return this.usersService.updateMe(req.user.id, dto);
  }

  @Patch('me/role')
  updateRole(@Req() req: AuthenticatedRequest, @Body() dto: UpdateRoleDto) {
    return this.usersService.updateRole(req.user.id, dto.role);
  }

  @Delete('me')
  deleteMe(@Req() req: AuthenticatedRequest) {
    return this.usersService.deleteMe(req.user.id);
  }
}
