import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { BadRequestException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service.js';
import { REFRESH_GRACE_MS, REFRESH_TTL_SECONDS } from './auth.constants.js';
import type { AuthUser } from './auth.decorators.js';

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  /** Verified when the email is unknown, so response time does not reveal which emails exist. */
  private readonly decoyHash = argon2.hash(randomBytes(32).toString('hex'));

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string): Promise<SessionTokens> {
    const user = await this.prisma.adminUser.findUnique({ where: { email } });
    const valid = await argon2.verify(user?.passwordHash ?? (await this.decoyHash), password);
    if (!user || !valid) {
      this.logger.warn('Failed admin login attempt');
      throw new UnauthorizedException('Incorrect email or password.');
    }
    await this.prisma.refreshToken.deleteMany({ where: { expiresAt: { lt: new Date() } } });
    await this.prisma.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    return this.issue(user.id, randomUUID());
  }

  async refresh(token: string | undefined): Promise<SessionTokens> {
    if (!token) throw new UnauthorizedException('Please sign in.');
    const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(token) } });
    if (!stored || stored.revokedAt || stored.expiresAt <= new Date()) {
      throw new UnauthorizedException('Your session has expired.');
    }

    // Atomic claim: only one request can be the first to rotate a token.
    const claimed = await this.prisma.refreshToken.updateMany({
      where: { id: stored.id, rotatedAt: null, revokedAt: null },
      data: { rotatedAt: new Date() },
    });
    if (claimed.count === 0) {
      const current = await this.prisma.refreshToken.findUnique({ where: { id: stored.id } });
      const age = current?.rotatedAt ? Date.now() - current.rotatedAt.getTime() : Infinity;
      if (!current || current.revokedAt || age > REFRESH_GRACE_MS) {
        this.logger.warn('Refresh token reuse detected; session revoked');
        await this.revokeSession(stored.sessionId);
        throw new UnauthorizedException('Your session has ended.');
      }
    }
    return this.issue(stored.userId, stored.sessionId);
  }

  async logout(token: string | undefined): Promise<void> {
    if (!token) return;
    const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(token) } });
    if (stored) await this.revokeSession(stored.sessionId);
  }

  me(userId: string) {
    return this.prisma.adminUser.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, email: true, name: true, lastLoginAt: true },
    });
  }

  async changePassword(auth: AuthUser, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.prisma.adminUser.findUniqueOrThrow({ where: { id: auth.id } });
    if (!(await argon2.verify(user.passwordHash, currentPassword))) {
      throw new BadRequestException('Your current password is incorrect.');
    }
    const passwordHash = await argon2.hash(newPassword);
    await this.prisma.$transaction([
      this.prisma.adminUser.update({ where: { id: user.id }, data: { passwordHash } }),
      // Sign out every other device.
      this.prisma.refreshToken.updateMany({
        where: { userId: user.id, sessionId: { not: auth.sessionId }, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);
  }

  private async revokeSession(sessionId: string) {
    await this.prisma.refreshToken.updateMany({
      where: { sessionId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private async issue(userId: string, sessionId: string): Promise<SessionTokens> {
    const refreshToken = randomBytes(32).toString('base64url');
    await this.prisma.refreshToken.create({
      data: {
        userId,
        sessionId,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TTL_SECONDS * 1000),
      },
    });
    return { accessToken: await this.jwt.signAsync({ sub: userId, sid: sessionId }), refreshToken };
  }
}
