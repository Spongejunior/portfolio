import { waitUntil } from '@vercel/functions';

/** Lets work continue after the response is sent. Vercel would otherwise pause the function; elsewhere this has no effect. */
export function runInBackground(work: Promise<unknown>): void {
  waitUntil(work);
}
