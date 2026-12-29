import {
  Injectable,
  ConflictException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginMethod, UserRole } from '../generated/prisma/enums.js';
import { SheetSyncService } from '../sheets/sheet-sync.service.js';
import type { GoogleProfilePayload } from './google.strategy.js';
import {
  type JwtPayload,
  SAFE_USER_SELECT,
  type SafeUser,
} from './jwt.strategy.js';

export interface AuthUserSummary {
  id: string;
  name: string;
  email: string;
  role: UserRole | null;
}

function getPrismaErrorCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private sheetSyncService: SheetSyncService,
  ) {}

  private async recordLoginEvent(userId: string, method: LoginMethod) {
    await this.prisma.loginEvent.create({
      data: {
        userId,
        method,
      },
    });
    this.sheetSyncService.scheduleSync();
  }

  async register(name: string, email: string, password: string) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role ?? null,
    });

    return {
      message: 'Registration successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role ?? null,
      },
      access_token: token,
    };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.recordLoginEvent(user.id, LoginMethod.PASSWORD);

    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role ?? null,
    });

    return {
      message: 'Login successful',
      role: user.role ?? null,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role ?? null,
      },
      access_token: token,
    };
  }

  async loginWithGoogle(profile: GoogleProfilePayload) {
    const email = profile.email.trim().toLowerCase();
    const googleId = profile.googleId.trim();
    const name = profile.name.trim() || email.split('@')[0] || 'FitQora Member';

    if (!googleId || !email) {
      throw new UnauthorizedException('google_auth_failed');
    }

    let user = await this.prisma.user.findUnique({
      where: { googleId },
    });

    if (user) {
      if (user.role === UserRole.ADMIN) {
        throw new ForbiddenException('admin_password_required');
      }
    } else {
      const existingByEmail = await this.prisma.user.findUnique({
        where: { email },
      });

      if (existingByEmail) {
        if (existingByEmail.role === UserRole.ADMIN) {
          throw new ForbiddenException('admin_password_required');
        }
        if (!profile.emailVerified) {
          throw new UnauthorizedException('google_email_unverified');
        }
        if (
          existingByEmail.googleId &&
          existingByEmail.googleId !== googleId
        ) {
          throw new ConflictException('google_account_conflict');
        }

        try {
          user = await this.prisma.user.update({
            where: { id: existingByEmail.id },
            data: { googleId },
          });
        } catch (error) {
          if (getPrismaErrorCode(error) === 'P2002') {
            throw new ConflictException('google_account_conflict');
          }
          throw error;
        }
      } else {
        if (!profile.emailVerified) {
          throw new UnauthorizedException('google_email_unverified');
        }

        try {
          user = await this.prisma.user.create({
            data: {
              name,
              email,
              password: null,
              googleId,
            },
          });
        } catch (error) {
          if (getPrismaErrorCode(error) === 'P2002') {
            throw new ConflictException('google_account_conflict');
          }
          throw error;
        }
      }
    }

    await this.recordLoginEvent(user.id, LoginMethod.GOOGLE);

    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role ?? null,
    });

    return {
      message: 'Login successful',
      role: user.role ?? null,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role ?? null,
      },
      access_token: token,
    };
  }

  async getSession(
    token: string | null,
  ): Promise<{ authenticated: boolean; user: SafeUser | null }> {
    if (!token) {
      return { authenticated: false, user: null };
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      if (!payload?.sub || typeof payload.sub !== 'string') {
        return { authenticated: false, user: null };
      }

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: SAFE_USER_SELECT,
      });

      if (!user) {
        return { authenticated: false, user: null };
      }

      return { authenticated: true, user };
    } catch {
      return { authenticated: false, user: null };
    }
  }
}
