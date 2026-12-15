import type { Metadata } from 'next';
import { ProjectBrowser } from '@/components/site/project-browser';
import { getProjects } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Data science, machine learning, web development and information systems projects.',
  alternates: { canonical: '/projects' },
};

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <div className="shell py-14 lg:py-20">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Projects</h1>
      <div className="mt-8">
        <ProjectBrowser projects={projects} />
      </div>
    </div>
  );
}
