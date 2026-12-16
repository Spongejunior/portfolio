import { announceContentChange } from './content-channel';
import type { Asset, Page } from './types';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** Changes here are not shown on the public site. */
const PRIVATE_PATHS = /^\/(auth|messages|media)(\/|$)/;
const REFRESH_PATH = '/api/admin/auth/refresh';
let refreshing: Promise<boolean> | null = null;

/** Renews the session. Parallel callers share one request. */
function refreshSession(): Promise<boolean> {
  refreshing ??= fetch(REFRESH_PATH, { method: 'POST' })
    .then(
      (response) => response.ok,
      () => false,
    )
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

async function send<T>(method: string, path: string, body?: unknown, retry = true): Promise<T> {
  const isForm = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(`/api/admin${path}`, {
      method,
      headers: body && !isForm ? { 'Content-Type': 'application/json' } : undefined,
      body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
  }
  if (response.status === 401 && path !== '/auth/login') {
    if (retry && (await refreshSession())) return send(method, path, body, false);
    if (window.location.pathname !== '/admin/login') window.location.assign('/admin/login');
    throw new ApiError('Your session has ended. Please sign in again.', 401);
  }
  if (!response.ok) {
    const details = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
    const message =
      response.status === 429
        ? 'Too many attempts. Please wait a minute and try again.'
        : response.status === 413
          ? 'This file is too large.'
          : [details?.message ?? 'Something went wrong. Please try again.'].flat().join('. ');
    throw new ApiError(message, response.status);
  }
  if (method !== 'GET' && !PRIVATE_PATHS.test(path)) announceContentChange();
  return (response.status === 204 ? undefined : await response.json()) as T;
}

export const adminApi = {
  get: <T>(path: string) => send<T>('GET', path),
  post: <T>(path: string, body?: unknown) => send<T>('POST', path, body),
  patch: <T>(path: string, body: unknown) => send<T>('PATCH', path, body),
  delete: (path: string) => send<void>('DELETE', path),
  upload: (file: File, purpose: string) => {
    const form = new FormData();
    form.append('purpose', purpose);
    form.append('file', file);
    return send<Asset>('POST', '/media', form);
  },
  /** Every record of a paginated list. */
  async all<T>(path: string): Promise<T[]> {
    const items: T[] = [];
    for (let page = 1; ; page++) {
      const result = await send<Page<T>>('GET', `${path}?limit=100&page=${page}`);
      items.push(...result.data);
      if (page >= result.meta.totalPages) return items;
    }
  },
};

export const errorMessage = (error: unknown) =>
  error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
