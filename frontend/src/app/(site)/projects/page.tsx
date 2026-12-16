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
    <div className="shell py-8 lg:py-10">
      <h1 className="text-3xl font-bold">Projects</h1>
      <div className="mt-5">
        <ProjectBrowser projects={projects} />
      </div>
    </div>
  );
}
