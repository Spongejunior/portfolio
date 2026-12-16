import { CallHandler, ExecutionContext, Inject, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import type { Request } from 'express';
import { mergeMap, type Observable } from 'rxjs';
import { runInBackground } from '../common/background.js';
import { ENV } from '../config/env.token.js';
import type { Env } from '../config/env.js';

/** Admin routes whose changes are not shown on the public site. */
const PRIVATE_ROUTES = /^\/api\/admin\/(auth|messages|media)(\/|$)/;

/** Waits before each retry. The frontend may be compiling, restarting or waking up. */
const RETRY_DELAYS = [2_000, 10_000, 30_000];

/** After an admin change is saved, tells the frontend to refresh its cached public pages. */
@Injectable()
export class RevalidationInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Revalidation');

  /** Counts changes, so retries for an older change stop once a newer one is being sent. */
  private latest = 0;

  constructor(@Inject(ENV) private readonly env: Env) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const { method, path } = context.switchToHttp().getRequest<Request>();
    if (method === 'GET' || !path.startsWith('/api/admin/') || PRIVATE_ROUTES.test(path)) return next.handle();
    return next.handle().pipe(
      mergeMap(async (value) => {
        const change = ++this.latest;
        // Only the first attempt is waited for. Retries never hold up the admin.
        if (!(await this.trigger(4_000))) runInBackground(this.retry(change));
        return value;
      }),
    );
  }

  private async retry(change: number) {
    for (const delay of RETRY_DELAYS) {
      await new Promise((resolve) => setTimeout(resolve, delay).unref());
      if (change !== this.latest || (await this.trigger(30_000))) return;
    }
    this.logger.error('The frontend could not be refreshed. Check the frontend address and REVALIDATE_SECRET.');
  }

  /** The change is already saved, so a failure here is logged and never fails the request. */
  private async trigger(timeout: number): Promise<boolean> {
    try {
      const response = await fetch(this.env.REVALIDATE_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${this.env.REVALIDATE_SECRET}` },
        signal: AbortSignal.timeout(timeout),
      });
      if (!response.ok) this.logger.warn(`Frontend refresh returned ${response.status}`);
      return response.ok;
    } catch (error) {
      this.logger.warn(`Frontend refresh failed: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
  }
}
