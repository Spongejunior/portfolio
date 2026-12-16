const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Public address of the site. On Vercel it defaults to the project's production domain. */
export const SITE_URL = (process.env.SITE_URL || (vercelHost ? `https://${vercelHost}` : 'http://localhost:3000')).replace(/\/+$/, '');
