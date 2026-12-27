import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import {
  AUTH_COOKIE_NAME,
  extractTokenFromCookieHeader,
  getAuthCookieOptions,
  getClearAuthCookieOptions,
} from './auth-cookie.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Controller('api/v1/auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Get('session')
  async getSession(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = extractTokenFromCookieHeader(req.headers?.cookie);
    const session = await this.authService.getSession(token);
    if (token && !session.authenticated) {
      res.clearCookie(
        AUTH_COOKIE_NAME,
        getClearAuthCookieOptions(this.configService),
      );
    }
    return session;
  }

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.register(
      dto.name,
      dto.email,
      dto.password,
    );
    res.cookie(
      AUTH_COOKIE_NAME,
      result.access_token,
      getAuthCookieOptions(this.configService),
    );
    return {
      message: result.message,
      user: result.user,
    };
  }

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(dto.email, dto.password);
    res.cookie(
      AUTH_COOKIE_NAME,
      result.access_token,
      getAuthCookieOptions(this.configService),
    );
    return {
      message: result.message,
      role: result.role,
      user: result.user,
    };
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(
      AUTH_COOKIE_NAME,
      getClearAuthCookieOptions(this.configService),
    );
    return { message: 'Logout successful' };
  }
}
