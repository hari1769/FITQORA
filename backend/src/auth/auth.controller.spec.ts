import { ConflictException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import type { Response } from 'express';
import { AUTH_COOKIE_NAME } from './auth-cookie.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: {
    register: ReturnType<typeof vi.fn>;
    login: ReturnType<typeof vi.fn>;
    loginWithGoogle: ReturnType<typeof vi.fn>;
    getSession: ReturnType<typeof vi.fn>;
  };
  let mockResponse: {
    cookie: ReturnType<typeof vi.fn>;
    clearCookie: ReturnType<typeof vi.fn>;
    redirect: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    authService = {
      register: vi.fn(),
      login: vi.fn(),
      loginWithGoogle: vi.fn(),
      getSession: vi.fn(),
    };
    mockResponse = {
      cookie: vi.fn(),
      clearCookie: vi.fn(),
      redirect: vi.fn(),
    };

    const configService = {
      get: vi.fn((key: string) =>
        key === 'FRONTEND_URL' ? 'http://localhost:3000' : undefined,
      ),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('sets an httpOnly cookie on register and omits access_token from JSON body', async () => {
    const dto = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    };
    const user = { id: 'u1', name: dto.name, email: dto.email, role: null };
    authService.register.mockResolvedValue({
      message: 'Registration successful',
      user,
      access_token: 'tok',
    });

    const result = await controller.register(
      dto,
      mockResponse as unknown as Response,
    );

    expect(result).toEqual({
      message: 'Registration successful',
      user,
    });
    expect(result).not.toHaveProperty('access_token');
    expect(mockResponse.cookie).toHaveBeenCalledWith(
      AUTH_COOKIE_NAME,
      'tok',
      expect.objectContaining({
        httpOnly: true,
        path: '/',
        sameSite: 'lax',
        secure: false,
      }),
    );
  });

  it('sets an httpOnly cookie on login, returns role, and omits access_token from JSON body', async () => {
    const dto = { email: 'test@example.com', password: 'password123' };
    const user = {
      id: 'u1',
      name: 'Test User',
      email: dto.email,
      role: 'TRAINER',
    };
    authService.login.mockResolvedValue({
      message: 'Login successful',
      role: 'TRAINER',
      user,
      access_token: 'tok',
    });

    const result = await controller.login(
      dto,
      mockResponse as unknown as Response,
    );

    expect(result).toEqual({
      message: 'Login successful',
      role: 'TRAINER',
      user,
    });
    expect(result).not.toHaveProperty('access_token');
    expect(mockResponse.cookie).toHaveBeenCalledWith(
      AUTH_COOKIE_NAME,
      'tok',
      expect.objectContaining({
        httpOnly: true,
        path: '/',
      }),
    );
  });

  it('clears the httpOnly cookie on logout', () => {
    const result = controller.logout(mockResponse as unknown as Response);

    expect(result).toEqual({ message: 'Logout successful' });
    expect(mockResponse.clearCookie).toHaveBeenCalledWith(
      AUTH_COOKIE_NAME,
      expect.objectContaining({
        httpOnly: true,
        path: '/',
      }),
    );
  });

  it('returns unauthenticated session without error and clears invalid cookie', async () => {
    authService.getSession.mockResolvedValue({
      authenticated: false,
      user: null,
    });

    const result = await controller.getSession(
      { headers: { cookie: `${AUTH_COOKIE_NAME}=stale` } } as Parameters<
        AuthController['getSession']
      >[0],
      mockResponse as unknown as Response,
    );

    expect(result).toEqual({ authenticated: false, user: null });
    expect(mockResponse.clearCookie).toHaveBeenCalledWith(
      AUTH_COOKIE_NAME,
      expect.objectContaining({ httpOnly: true, path: '/' }),
    );
  });

  it('sets httpOnly cookie on Google callback and redirects to /role-selection when role is null', async () => {
    authService.loginWithGoogle.mockResolvedValue({
      message: 'Login successful',
      role: null,
      user: { id: 'g1', name: 'G', email: 'g@example.com', role: null },
      access_token: 'g-tok',
    });

    await controller.googleAuthCallback(
      {
        user: {
          googleId: 'gid-1',
          email: 'g@example.com',
          name: 'G',
          emailVerified: true,
        },
      } as Parameters<AuthController['googleAuthCallback']>[0],
      mockResponse as unknown as Response,
    );

    expect(mockResponse.cookie).toHaveBeenCalledWith(
      AUTH_COOKIE_NAME,
      'g-tok',
      expect.objectContaining({
        httpOnly: true,
        path: '/',
        sameSite: 'lax',
        secure: false,
      }),
    );
    expect(mockResponse.redirect).toHaveBeenCalledWith(
      'http://localhost:3000/role-selection',
    );
  });

  it('sets httpOnly cookie on Google callback and redirects to role dashboard when role exists', async () => {
    authService.loginWithGoogle.mockResolvedValue({
      message: 'Login successful',
      role: 'TRAINER',
      user: { id: 'g2', name: 'G2', email: 'g2@example.com', role: 'TRAINER' },
      access_token: 'g-tok-2',
    });

    await controller.googleAuthCallback(
      {
        user: {
          googleId: 'gid-2',
          email: 'g2@example.com',
          name: 'G2',
          emailVerified: true,
        },
      } as Parameters<AuthController['googleAuthCallback']>[0],
      mockResponse as unknown as Response,
    );

    expect(mockResponse.redirect).toHaveBeenCalledWith(
      'http://localhost:3000/trainer/dashboard',
    );
  });

  it('redirects to /login?error=admin_password_required without setting cookie for ADMIN accounts', async () => {
    authService.loginWithGoogle.mockRejectedValue(
      new ForbiddenException('admin_password_required'),
    );

    await controller.googleAuthCallback(
      {
        user: {
          googleId: 'gid-admin',
          email: 'admin@example.com',
          name: 'Admin',
          emailVerified: true,
        },
      } as Parameters<AuthController['googleAuthCallback']>[0],
      mockResponse as unknown as Response,
    );

    expect(mockResponse.cookie).not.toHaveBeenCalled();
    expect(mockResponse.redirect).toHaveBeenCalledWith(
      'http://localhost:3000/login?error=admin_password_required',
    );
  });

  it('redirects to /login?error=google_account_conflict without setting cookie on conflict', async () => {
    authService.loginWithGoogle.mockRejectedValue(
      new ConflictException('google_account_conflict'),
    );

    await controller.googleAuthCallback(
      {
        user: {
          googleId: 'gid-other',
          email: 'user@example.com',
          name: 'User',
          emailVerified: true,
        },
      } as Parameters<AuthController['googleAuthCallback']>[0],
      mockResponse as unknown as Response,
    );

    expect(mockResponse.cookie).not.toHaveBeenCalled();
    expect(mockResponse.redirect).toHaveBeenCalledWith(
      'http://localhost:3000/login?error=google_account_conflict',
    );
  });

  it('redirects to /login?error=google_auth_failed when callback user is missing', async () => {
    await controller.googleAuthCallback(
      { user: null } as Parameters<AuthController['googleAuthCallback']>[0],
      mockResponse as unknown as Response,
    );

    expect(mockResponse.cookie).not.toHaveBeenCalled();
    expect(mockResponse.redirect).toHaveBeenCalledWith(
      'http://localhost:3000/login?error=google_auth_failed',
    );
  });
});
