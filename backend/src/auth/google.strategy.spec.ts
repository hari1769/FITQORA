import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Profile } from 'passport-google-oauth20';
import {
  extractGoogleProfilePayload,
  isGoogleOAuthConfigured,
} from './google.strategy.js';

describe('GoogleStrategy helpers', () => {
  it('detects when all three GOOGLE_* env variables are configured', () => {
    const missing = {
      get: vi.fn((key: string) =>
        key === 'GOOGLE_CLIENT_ID' ? 'id' : undefined,
      ),
    } as unknown as ConfigService;
    expect(isGoogleOAuthConfigured(missing)).toBe(false);

    const configured = {
      get: vi.fn((key: string) => {
        if (key === 'GOOGLE_CLIENT_ID') return 'id';
        if (key === 'GOOGLE_CLIENT_SECRET') return 'secret';
        if (key === 'GOOGLE_CALLBACK_URL')
          return 'http://localhost:3001/api/v1/auth/google/callback';
        return undefined;
      }),
    } as unknown as ConfigService;
    expect(isGoogleOAuthConfigured(configured)).toBe(true);
  });

  it('extracts normalized email, googleId, name, and emailVerified from Google profile', () => {
    const profile = {
      id: 'google-123',
      displayName: '  Jane Doe  ',
      emails: [{ value: 'Jane.Doe@Example.com', verified: true }],
      _json: { email_verified: true },
    } as unknown as Profile;

    expect(extractGoogleProfilePayload(profile)).toEqual({
      googleId: 'google-123',
      email: 'jane.doe@example.com',
      name: 'Jane Doe',
      emailVerified: true,
    });
  });

  it('sets emailVerified to false when Google reports unverified email', () => {
    const profile = {
      id: 'google-456',
      displayName: 'Unverified User',
      emails: [{ value: 'unverified@example.com', verified: false }],
      _json: { email_verified: false },
    } as unknown as Profile;

    expect(extractGoogleProfilePayload(profile)).toEqual({
      googleId: 'google-456',
      email: 'unverified@example.com',
      name: 'Unverified User',
      emailVerified: false,
    });
  });

  it('throws UnauthorizedException when Google profile is missing email or id', () => {
    expect(() =>
      extractGoogleProfilePayload({ id: 'google-789', emails: [] } as Profile),
    ).toThrow(UnauthorizedException);
  });
});
