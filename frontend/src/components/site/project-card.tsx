import {
  AppWindow,
  ArrowRight,
  BrainCircuit,
  ChartColumn,
  ChartScatter,
  Database,
  ExternalLink,
  FlaskConical,
  type LucideIcon,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { GitHubIcon } from '@/components/icons';
import { CATEGORY_LABELS, STATUS_LABELS, type Project, type ProjectCategory } from '@/lib/types';

const CATEGORY_ICONS: Record<ProjectCategory, LucideIcon> = {
  DATA_SCIENCE: ChartScatter,
  MACHINE_LEARNING: BrainCircuit,
  WEB_DEVELOPMENT: AppWindow,
  INFORMATION_SYSTEMS: Database,
  RESEARCH: FlaskConical,
  DATA_ANALYTICS: ChartColumn,
};

/** Cover for projects without a thumbnail. Deliberately plain, so it cannot be mistaken for real data. */
function PlainCover({ category }: { category: ProjectCategory }) {
  const Icon = CATEGORY_ICONS[category];
  return (
    <div className="grid size-full place-items-center bg-accent/8 text-accent">
      <Icon className="size-16" strokeWidth={1.25} aria-hidden />
    </div>
  );
}

export function ProjectCard({ project, priority = false }: { project: Project; priority?: boolean }) {
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-panel transition-colors hover:border-accent">
      <div className="relative aspect-video border-b border-line">
        {project.thumbnail ? (
          <Image
            src={project.thumbnail.url}
            alt=""
            fill
            priority={priority}
            sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <PlainCover category={project.category} />
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm text-muted">
          {CATEGORY_LABELS[project.category]}
          {project.status && `, ${STATUS_LABELS[project.status].toLowerCase()}`}
        </p>
        <h3 className="mt-1.5 text-xl leading-snug font-bold">
          {/* The stretched link makes the whole card clickable. */}
          <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 text-muted">{project.shortDescription}</p>
        {project.technologies.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
            {project.technologies.slice(0, 6).map((technology) => (
              <li key={technology.id} className="rounded bg-page px-2 py-1 text-sm">
                {technology.name}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-1 pt-5 text-[0.9375rem]">
          <span className="link inline-flex items-center gap-1.5" aria-hidden>
            View details <ArrowRight className="size-4" />
          </span>
          {project.demoUrl && (
            <a href={project.demoUrl} target="_blank" rel="noreferrer" className="link relative z-10 inline-flex items-center gap-1.5 py-1">
              <ExternalLink className="size-4" aria-hidden /> Live demo
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noreferrer" className="link relative z-10 inline-flex items-center gap-1.5 py-1">
              <GitHubIcon className="size-4" /> GitHub
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
