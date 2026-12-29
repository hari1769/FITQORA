import {
  type ExecutionContext,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '@nestjs/passport';
import {
  type GoogleProfilePayload,
  isGoogleOAuthConfigured,
} from './google.strategy.js';

@Injectable()
export class GoogleAuthGuard extends AuthGuard('google') {
  constructor(private readonly configService: ConfigService) {
    super();
  }

  override canActivate(context: ExecutionContext) {
    if (!isGoogleOAuthConfigured(this.configService)) {
      throw new ServiceUnavailableException('Google Sign-In is not configured');
    }
    return super.canActivate(context);
  }
}

@Injectable()
export class GoogleCallbackAuthGuard extends AuthGuard('google') {
  constructor(private readonly configService: ConfigService) {
    super();
  }

  override canActivate(context: ExecutionContext) {
    if (!isGoogleOAuthConfigured(this.configService)) {
      throw new ServiceUnavailableException('Google Sign-In is not configured');
    }
    return super.canActivate(context);
  }

  override handleRequest<TUser = GoogleProfilePayload | null>(
    err: unknown,
    user: TUser,
  ): TUser {
    if (err || !user) {
      return null as TUser;
    }
    return user;
  }
}
