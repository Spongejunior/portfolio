import { Body, Controller, Get, HttpCode, Inject, Post, Req, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { CookieOptions, Request, Response } from 'express';
import { ENV } from '../config/env.token.js';
import type { Env } from '../config/env.js';
import { ACCESS_COOKIE, ACCESS_TTL_SECONDS, REFRESH_COOKIE, REFRESH_TTL_SECONDS } from './auth.constants.js';
import { CurrentUser, Public, type AuthUser } from './auth.decorators.js';
import { ChangePasswordDto, LoginDto } from './auth.dto.js';
import { AuthService, type SessionTokens } from './auth.service.js';

const ACCESS_PATH = '/api/admin';
const REFRESH_PATH = '/api/admin/auth';

@ApiTags('Admin: auth')
@Controller('admin/auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  @HttpCode(204)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response): Promise<void> {
    this.setCookies(response, await this.auth.login(dto.email, dto.password));
  }

  @Public()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @Post('refresh')
  @HttpCode(204)
  async refresh(@Req() request: Request, @Res({ passthrough: true }) response: Response): Promise<void> {
    this.setCookies(response, await this.auth.refresh(request.cookies?.[REFRESH_COOKIE]));
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response): Promise<void> {
    await this.auth.logout(request.cookies?.[REFRESH_COOKIE]);
    response.clearCookie(ACCESS_COOKIE, this.cookie(ACCESS_PATH));
    response.clearCookie(REFRESH_COOKIE, this.cookie(REFRESH_PATH));
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('change-password')
  @HttpCode(204)
  async changePassword(@CurrentUser() user: AuthUser, @Body() dto: ChangePasswordDto): Promise<void> {
    await this.auth.changePassword(user, dto.currentPassword, dto.newPassword);
  }

  private cookie(path: string): CookieOptions {
    return { httpOnly: true, secure: this.env.NODE_ENV === 'production', sameSite: 'strict', path };
  }

  private setCookies(response: Response, tokens: SessionTokens) {
    response.cookie(ACCESS_COOKIE, tokens.accessToken, {
      ...this.cookie(ACCESS_PATH),
      maxAge: ACCESS_TTL_SECONDS * 1000,
    });
    response.cookie(REFRESH_COOKIE, tokens.refreshToken, {
      ...this.cookie(REFRESH_PATH),
      maxAge: REFRESH_TTL_SECONDS * 1000,
    });
  }
}
