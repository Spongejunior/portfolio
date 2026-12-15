import { CallHandler, ExecutionContext, Inject, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import type { Request } from 'express';
import { mergeMap, type Observable } from 'rxjs';
import { ENV } from '../config/env.token.js';
import type { Env } from '../config/env.js';

/** Admin routes whose changes are not shown on the public site. */
const PRIVATE_ROUTES = /^\/api\/admin\/(auth|messages|media)(\/|$)/;

/** After an admin change is saved, tells the frontend to refresh its cached public pages. */
@Injectable()
export class RevalidationInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Revalidation');

  constructor(@Inject(ENV) private readonly env: Env) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const { method, path } = context.switchToHttp().getRequest<Request>();
    if (method === 'GET' || !path.startsWith('/api/admin/') || PRIVATE_ROUTES.test(path)) return next.handle();
    return next.handle().pipe(
      mergeMap(async (value) => {
        await this.trigger();
        return value;
      }),
    );
  }

  /** The change is already saved, so a failure here is logged and never fails the request. */
  private async trigger() {
    try {
      const response = await fetch(this.env.REVALIDATE_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${this.env.REVALIDATE_SECRET}` },
        signal: AbortSignal.timeout(4000),
      });
      if (!response.ok) this.logger.warn(`Frontend refresh returned ${response.status}`);
    } catch (error) {
      this.logger.warn(`Frontend refresh failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
