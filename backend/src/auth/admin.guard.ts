import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { ACCESS_COOKIE } from './auth.constants.js';
import { IS_PUBLIC, type AuthedRequest } from './auth.decorators.js';

/** Applied globally: every route needs a valid admin session unless it is marked @Public(). */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()])) {
      return true;
    }
    const request = context.switchToHttp().getRequest<AuthedRequest>();
    const token: unknown = request.cookies?.[ACCESS_COOKIE];
    if (typeof token !== 'string') throw new UnauthorizedException('Please sign in.');

    let payload: { sub: string; sid: string };
    try {
      payload = await this.jwt.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Your session has expired.');
    }

    // Checking the session in the database makes logout and password changes take effect immediately.
    const session = await this.prisma.refreshToken.findFirst({
      where: { sessionId: payload.sid, userId: payload.sub, revokedAt: null, expiresAt: { gt: new Date() } },
      select: { id: true },
    });
    if (!session) throw new UnauthorizedException('Your session has ended.');

    request.user = { id: payload.sub, sessionId: payload.sid };
    return true;
  }
}
