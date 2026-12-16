import { isIP } from 'node:net';
import { CanActivate, ExecutionContext, HttpException, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';

interface Limit {
  limit: number;
  /** Length of the counting window in milliseconds. */
  ttl: number;
}

const RATE_LIMIT = 'rateLimit';
const DEFAULT: Limit = { limit: 300, ttl: 60_000 };
const SWEEP_AT = 10_000;

/** Overrides the default limit of a route. */
export const RateLimit = (limit: Limit) => SetMetadata(RATE_LIMIT, limit);
/** Opts a route or controller out of rate limiting. */
export const SkipRateLimit = () => SetMetadata(RATE_LIMIT, false);

/** One IPv6 customer usually controls a whole /64 network, so its addresses are counted together. */
function visitor(address = ''): string {
  const ip = address.replace(/^::ffff:(?=\d+\.)/i, '');
  if (isIP(ip) !== 6) return ip;
  const [head = [], tail = []] = ip.split('::').map((part) => part.split(':').filter(Boolean));
  const zeros = Array<string>(Math.max(0, 8 - head.length - tail.length)).fill('0');
  return [...head, ...zeros, ...tail].slice(0, 4).join(':');
}

/** Limits requests per visitor and route. Counts are kept in memory, separately in each running copy of the API. */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly windows = new Map<string, { hits: number; resetAt: number }>();

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const handler = context.getHandler();
    const controller = context.getClass();
    const rule = this.reflector.getAllAndOverride<Limit | false | undefined>(RATE_LIMIT, [handler, controller]);
    if (rule === false) return true;
    const { limit, ttl } = rule ?? DEFAULT;

    const http = context.switchToHttp();
    const key = `${controller.name}.${handler.name}|${visitor(http.getRequest<Request>().ip)}`;
    const now = Date.now();
    let window = this.windows.get(key);
    if (!window || window.resetAt <= now) {
      if (this.windows.size >= SWEEP_AT) this.sweep(now);
      window = { hits: 0, resetAt: now + ttl };
      this.windows.set(key, window);
    }
    if (++window.hits <= limit) return true;

    http.getResponse<Response>().setHeader('Retry-After', Math.ceil((window.resetAt - now) / 1000));
    throw new HttpException('Too many requests. Please try again later.', 429);
  }

  private sweep(now: number) {
    for (const [key, { resetAt }] of this.windows) if (resetAt <= now) this.windows.delete(key);
  }
}
