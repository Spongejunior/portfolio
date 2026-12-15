import { CanActivate, ExecutionContext, ForbiddenException, Inject, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { ENV } from '../config/env.token.js';
import type { Env } from '../config/env.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** CSRF defence: state-changing requests must come from the configured frontend. */
@Injectable()
export class OriginGuard implements CanActivate {
  private readonly allowed: Set<string>;

  constructor(@Inject(ENV) env: Env) {
    this.allowed = new Set(env.FRONTEND_URLS);
    // Lets Swagger UI, served by the API itself, send requests during development.
    if (env.ENABLE_SWAGGER && env.NODE_ENV !== 'production') this.allowed.add(`http://localhost:${env.PORT}`);
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (SAFE_METHODS.has(request.method)) return true;
    const origin = request.headers.origin;
    if (origin && this.allowed.has(origin)) return true;
    throw new ForbiddenException('Request origin is not allowed.');
  }
}
