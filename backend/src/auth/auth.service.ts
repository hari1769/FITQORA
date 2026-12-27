import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserRole } from '../generated/prisma/enums.js';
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

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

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

    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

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
