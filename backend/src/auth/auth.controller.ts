import {
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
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
import { GoogleAuthGuard, GoogleCallbackAuthGuard } from './google-auth.guard.js';
import type { GoogleProfilePayload } from './google.strategy.js';

function getFrontendBaseUrl(configService: ConfigService): string {
  return (
    configService.get<string>('FRONTEND_URL')?.trim() || 'http://localhost:3000'
  ).replace(/\/+$/, '');
}

function mapGoogleAuthErrorCode(error: unknown): string {
  if (
    error instanceof ForbiddenException &&
    error.message === 'admin_password_required'
  ) {
    return 'admin_password_required';
  }
  if (
    error instanceof ConflictException &&
    error.message === 'google_account_conflict'
  ) {
    return 'google_account_conflict';
  }
  if (
    error instanceof UnauthorizedException &&
    error.message === 'google_email_unverified'
  ) {
    return 'google_email_unverified';
  }
  return 'google_auth_failed';
}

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

  @Get('google')
  @UseGuards(GoogleAuthGuard)
  googleAuth() {
    // Guard initiates redirect to Google OAuth consent screen.
  }

  @Get('google/callback')
  @UseGuards(GoogleCallbackAuthGuard)
  async googleAuthCallback(
    @Req() req: Request & { user?: GoogleProfilePayload | null },
    @Res() res: Response,
  ) {
    const frontendUrl = getFrontendBaseUrl(this.configService);
    const profile = req.user;

    if (!profile) {
      res.redirect(`${frontendUrl}/login?error=google_auth_failed`);
      return;
    }

    try {
      const result = await this.authService.loginWithGoogle(profile);
      res.cookie(
        AUTH_COOKIE_NAME,
        result.access_token,
        getAuthCookieOptions(this.configService),
      );
      const targetPath = result.role
        ? `/${result.role.toLowerCase()}/dashboard`
        : '/role-selection';
      res.redirect(`${frontendUrl}${targetPath}`);
    } catch (error) {
      const code = mapGoogleAuthErrorCode(error);
      res.redirect(`${frontendUrl}/login?error=${code}`);
    }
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
