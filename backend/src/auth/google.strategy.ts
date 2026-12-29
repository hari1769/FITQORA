import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, type Profile } from 'passport-google-oauth20';

export interface GoogleProfilePayload {
  googleId: string;
  email: string;
  name: string;
  emailVerified: boolean;
}

export function isGoogleOAuthConfigured(configService: ConfigService): boolean {
  const clientId = configService.get<string>('GOOGLE_CLIENT_ID')?.trim();
  const clientSecret = configService
    .get<string>('GOOGLE_CLIENT_SECRET')
    ?.trim();
  const callbackUrl = configService.get<string>('GOOGLE_CALLBACK_URL')?.trim();
  return Boolean(clientId && clientSecret && callbackUrl);
}

export function extractGoogleProfilePayload(
  profile: Profile | undefined,
): GoogleProfilePayload {
  const googleId = profile?.id?.trim();
  const primaryEmail = profile?.emails?.[0];
  const email = primaryEmail?.value?.trim().toLowerCase();

  if (!googleId || !email) {
    throw new UnauthorizedException('Google profile missing required email');
  }

  const jsonVerified = (profile?._json as { email_verified?: unknown } | undefined)
    ?.email_verified;
  const emailVerified =
    jsonVerified === true ||
    jsonVerified === 'true' ||
    primaryEmail?.verified === true;

  const fallbackName = [profile?.name?.givenName, profile?.name?.familyName]
    .filter((part): part is string => Boolean(part?.trim()))
    .join(' ')
    .trim();
  const name =
    profile?.displayName?.trim() ||
    fallbackName ||
    email.split('@')[0] ||
    'FitQora Member';

  return {
    googleId,
    email,
    name,
    emailVerified,
  };
}

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(configService: ConfigService) {
    super({
      clientID:
        configService.get<string>('GOOGLE_CLIENT_ID')?.trim() ||
        'google-oauth-not-configured',
      clientSecret:
        configService.get<string>('GOOGLE_CLIENT_SECRET')?.trim() ||
        'google-oauth-not-configured',
      callbackURL:
        configService.get<string>('GOOGLE_CALLBACK_URL')?.trim() ||
        'http://localhost:3001/api/v1/auth/google/callback',
      scope: ['email', 'profile'],
    });
  }

  validate(
    _accessToken: string,
    _refreshToken: string,
    profile: Profile,
  ): GoogleProfilePayload {
    return extractGoogleProfilePayload(profile);
  }
}
