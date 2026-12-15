export const ACCESS_COOKIE = 'portfolio_access';
export const REFRESH_COOKIE = 'portfolio_refresh';
export const ACCESS_TTL_SECONDS = 15 * 60;
export const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;
/** Two tabs may refresh at the same moment; a just-rotated token is still honoured this long. */
export const REFRESH_GRACE_MS = 10_000;
