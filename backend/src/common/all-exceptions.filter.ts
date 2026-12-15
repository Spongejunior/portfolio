import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Prisma } from '../generated/prisma/client.js';

/** Returns consistent JSON errors. Unexpected details go to the log, never to the client. */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exceptions');

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<Request>();
    const { status, message } = this.describe(exception);

    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.path}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }
    if (response.headersSent) return;
    response.status(status).json({ statusCode: status, message });
  }

  private describe(exception: unknown): { status: number; message: string | string[] } {
    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      const message =
        typeof body === 'string' ? body : ((body as { message?: string | string[] }).message ?? exception.message);
      return { status: exception.getStatus(), message };
    }
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === 'P2002') return { status: 409, message: 'A record with the same unique value already exists.' };
      if (exception.code === 'P2025') return { status: 404, message: 'Record not found.' };
      if (exception.code === 'P2003') return { status: 400, message: 'A related record does not exist.' };
    }
    if (exception instanceof Prisma.PrismaClientValidationError) {
      this.logger.warn(exception.message);
      return { status: 400, message: 'One or more values are invalid.' };
    }
    // Errors raised by Express middleware, e.g. malformed JSON or an oversized body.
    const status = (exception as { status?: unknown } | null)?.status;
    if (typeof status === 'number' && status >= 400 && status < 500) {
      return { status, message: status === 413 ? 'Request is too large.' : 'Invalid request.' };
    }
    return { status: 500, message: 'Something went wrong. Please try again.' };
  }
}
