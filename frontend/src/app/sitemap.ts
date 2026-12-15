import type { MetadataRoute } from 'next';
import { getProjects } from '@/lib/api';
import { SITE_URL } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  return [
    { url: `${SITE_URL}/` },
    { url: `${SITE_URL}/projects` },
    ...projects.map(({ slug, updatedAt }) => ({ url: `${SITE_URL}/projects/${slug}`, lastModified: updatedAt })),
  ];
}
