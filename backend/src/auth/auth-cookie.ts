import type { ConfigService } from '@nestjs/config';
import type { CookieOptions } from 'express';

export const AUTH_COOKIE_NAME = 'fitqora_access_token';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export function extractTokenFromCookieHeader(
  cookieHeader?: string,
): string | null {
  if (!cookieHeader) {
    return null;
  }

  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const eqIndex = pair.indexOf('=');
    if (eqIndex <= 0) {
      continue;
    }

    const name = pair.slice(0, eqIndex).trim();
    if (name !== AUTH_COOKIE_NAME) {
      continue;
    }

    const rawValue = pair.slice(eqIndex + 1).trim();
    if (!rawValue) {
      return null;
    }

    try {
      return decodeURIComponent(rawValue);
    } catch {
      return rawValue;
    }
  }

  return null;
}

function resolveCookieSecurity(configService: ConfigService): {
  secure: boolean;
  sameSite: 'lax' | 'strict' | 'none';
} {
  const explicitSecure = configService.get<string>('COOKIE_SECURE');
  const frontendUrl = configService.get<string>('FRONTEND_URL') ?? '';
  const secure =
    explicitSecure === 'true'
      ? true
      : explicitSecure === 'false'
        ? false
        : frontendUrl.startsWith('https://');

  const explicitSameSite = configService
    .get<string>('COOKIE_SAMESITE')
    ?.toLowerCase();
  if (
    explicitSameSite === 'lax' ||
    explicitSameSite === 'strict' ||
    explicitSameSite === 'none'
  ) {
    return { secure, sameSite: explicitSameSite };
  }

  return {
    secure,
    sameSite: secure ? 'none' : 'lax',
  };
}

export function getAuthCookieOptions(
  configService: ConfigService,
): CookieOptions {
  const { secure, sameSite } = resolveCookieSecurity(configService);
  return {
    httpOnly: true,
    path: '/',
    maxAge: ONE_DAY_MS,
    secure,
    sameSite,
  };
}

export function getClearAuthCookieOptions(
  configService: ConfigService,
): CookieOptions {
  const { secure, sameSite } = resolveCookieSecurity(configService);
  return {
    httpOnly: true,
    path: '/',
    secure,
    sameSite,
  };
}
