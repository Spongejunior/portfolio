import 'server-only';
import { connection } from 'next/server';
import type {
  Certification,
  Education,
  Experience,
  Page,
  Profile,
  Project,
  Research,
  Settings,
  SkillCategory,
} from './types';

/** Every public response shares this tag, so one call refreshes the whole site after an admin edit. */
export const CONTENT_TAG = 'content';
const ATTEMPTS = 3;
/** In development every page view reads the database. In production, a minute is the longest a missed refresh can last. */
const CACHING: RequestInit =
  process.env.NODE_ENV === 'development' ? { cache: 'no-store' } : { next: { tags: [CONTENT_TAG], revalidate: 60 } };

/**
 * Address of the API. On Vercel this is a service binding, which exists at runtime but not during the build.
 * `connection()` then stops prerendering, so the page is rendered when it is requested.
 */
async function apiUrl(path: string): Promise<string> {
  const base = process.env.BACKEND_URL?.replace(/\/+$/, '');
  if (base) return `${base}/api${path}`;
  await connection();
  throw new Error('BACKEND_URL is not set. See .env.example.');
}

/** Reads public content. Responses are cached until an admin edit, or for a minute at most. */
async function get<T>(path: string): Promise<T | null> {
  const url = await apiUrl(path);
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, {
        ...CACHING,
        // Free hosting can take a while to wake up.
        signal: AbortSignal.timeout(30_000),
      });
      if (response.status === 404) return null;
      if (!response.ok) throw new Error(`The API returned ${response.status} for ${path}`);
      return (await response.json()) as T;
    } catch (error) {
      if (attempt >= ATTEMPTS) throw error;
      await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
    }
  }
}

async function need<T>(path: string): Promise<T> {
  const value = await get<T>(path);
  if (value === null) throw new Error(`The API has no content at ${path}. Has the database been seeded?`);
  return value;
}

export const getProfile = () => need<Profile>('/profile');
export const getSettings = () => need<Settings>('/settings');
export const getSkills = () => need<SkillCategory[]>('/skills');
export const getExperience = () => need<Experience[]>('/experience');
export const getResearch = () => need<Research[]>('/research');
export const getEducation = () => need<Education[]>('/education');
export const getCertifications = () => need<Certification[]>('/certifications');
export const getProject = (slug: string) => get<Project>(`/projects/${encodeURIComponent(slug)}`);

export async function getProjects(): Promise<Project[]> {
  const first = await need<Page<Project>>('/projects?limit=100');
  const rest = await Promise.all(
    Array.from({ length: first.meta.totalPages - 1 }, (_, index) =>
      need<Page<Project>>(`/projects?limit=100&page=${index + 2}`),
    ),
  );
  return [first, ...rest].flatMap((page) => page.data);
}
