export interface Env {
  NODE_ENV: 'development' | 'production' | 'test';
  PORT: number;
  DATABASE_URL: string;
  FRONTEND_URLS: string[];
  JWT_ACCESS_SECRET: string;
  REVALIDATE_SECRET: string;
  REVALIDATE_URL: string;
  TRUST_PROXY_HOPS: number;
  ENABLE_SWAGGER: boolean;
  CLOUDINARY_CLOUD_NAME?: string;
  CLOUDINARY_API_KEY?: string;
  CLOUDINARY_API_SECRET?: string;
  RESEND_API_KEY?: string;
  SMTP_HOST?: string;
  SMTP_PORT: number;
  SMTP_USER?: string;
  SMTP_PASSWORD?: string;
  MAIL_FROM: string;
}

/** Validates environment variables at startup so misconfiguration fails loudly. */
export function validateEnv(raw: Record<string, unknown>): Env {
  const errors: string[] = [];
  const text = (key: string) => {
    const value = raw[key];
    return typeof value === 'string' && value.trim() ? value.trim() : undefined;
  };
  const required = (key: string, minLength = 1) => {
    const value = text(key);
    if (!value) errors.push(`${key} is required`);
    else if (value.length < minLength) errors.push(`${key} must be at least ${minLength} characters`);
    return value ?? '';
  };
  const integer = (key: string, fallback: number) => {
    const value = text(key);
    if (value === undefined) return fallback;
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < 0) errors.push(`${key} must be a whole number`);
    return parsed;
  };

  const nodeEnv = text('NODE_ENV') ?? 'development';
  if (!['development', 'production', 'test'].includes(nodeEnv)) {
    errors.push('NODE_ENV must be development, production or test');
  }
  const production = nodeEnv === 'production';

  const frontendUrls = required('FRONTEND_URL')
    .split(',')
    .map((url) => url.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  for (const url of frontendUrls) {
    if (!URL.canParse(url) || new URL(url).origin !== url) {
      errors.push(`FRONTEND_URL must contain origins such as https://example.com (got "${url}")`);
    } else if (production && !url.startsWith('https://')) {
      errors.push('FRONTEND_URL must use https in production');
    }
  }

  const cloudinary = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'].map(text);
  if (cloudinary.some(Boolean) && !cloudinary.every(Boolean)) {
    errors.push('Set all three CLOUDINARY_* values, or none of them');
  }

  const env: Env = {
    NODE_ENV: nodeEnv as Env['NODE_ENV'],
    PORT: integer('PORT', 4000),
    DATABASE_URL: required('DATABASE_URL'),
    FRONTEND_URLS: frontendUrls,
    JWT_ACCESS_SECRET: required('JWT_ACCESS_SECRET', 32),
    REVALIDATE_SECRET: required('REVALIDATE_SECRET', 32),
    REVALIDATE_URL: text('REVALIDATE_URL') ?? `${frontendUrls[0] ?? ''}/internal/revalidate`,
    TRUST_PROXY_HOPS: integer('TRUST_PROXY_HOPS', 0),
    ENABLE_SWAGGER: text('ENABLE_SWAGGER') ? text('ENABLE_SWAGGER') === 'true' : !production,
    CLOUDINARY_CLOUD_NAME: cloudinary[0],
    CLOUDINARY_API_KEY: cloudinary[1],
    CLOUDINARY_API_SECRET: cloudinary[2],
    RESEND_API_KEY: text('RESEND_API_KEY'),
    SMTP_HOST: text('SMTP_HOST'),
    SMTP_PORT: integer('SMTP_PORT', 465),
    SMTP_USER: text('SMTP_USER'),
    SMTP_PASSWORD: text('SMTP_PASSWORD'),
    MAIL_FROM: text('MAIL_FROM') ?? 'Portfolio <onboarding@resend.dev>',
  };

  if (errors.length) {
    throw new Error(`Invalid environment configuration:\n - ${errors.join('\n - ')}`);
  }
  return env;
}
