'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CATEGORY_LABELS, type Project, type ProjectCategory } from '@/lib/types';
import { ProjectCard } from './project-card';

const CATEGORIES = Object.keys(CATEGORY_LABELS) as ProjectCategory[];

export function ProjectBrowser({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState<ProjectCategory | null>(null);
  const [search, setSearch] = useState('');

  // Filters live in the URL so a filtered list can be shared. They are read after load,
  // which lets the full list be part of the static page that search engines see.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wanted = params.get('category') as ProjectCategory | null;
    if (wanted && CATEGORIES.includes(wanted)) setCategory(wanted);
    setSearch(params.get('q') ?? '');
  }, []);

  const apply = (nextCategory: ProjectCategory | null, nextSearch: string) => {
    setCategory(nextCategory);
    setSearch(nextSearch);
    const params = new URLSearchParams();
    if (nextCategory) params.set('category', nextCategory);
    if (nextSearch) params.set('q', nextSearch);
    window.history.replaceState(null, '', params.size ? `?${params}` : window.location.pathname);
  };

  const covers = projects.some((project) => project.thumbnail);
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = projects.filter((project) => {
    if (category && project.category !== category) return false;
    const text = [
      project.title,
      project.shortDescription,
      project.organization,
      CATEGORY_LABELS[project.category],
      ...project.technologies.map(({ name }) => name),
    ]
      .join(' ')
      .toLowerCase();
    return words.every((word) => text.includes(word));
  });

  return (
    <>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-1.5">
          {[null, ...CATEGORIES].map((value) => (
            <button
              key={value ?? 'all'}
              type="button"
              aria-pressed={category === value}
              onClick={() => apply(value, search)}
              className="min-h-9 rounded-md border border-line bg-panel px-3 text-sm pointer-coarse:min-h-11 font-medium hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent"
            >
              {value ? CATEGORY_LABELS[value] : 'All'}
            </button>
          ))}
        </div>
        <label className="relative block lg:w-64 lg:shrink-0">
          <span className="sr-only">Search projects</span>
          <Search className="pointer-events-none absolute inset-y-0 left-3 my-auto size-4 text-muted" aria-hidden />
          <input
            type="search"
            value={search}
            onChange={(event) => apply(category, event.target.value)}
            placeholder="Search projects"
            className="field pl-9"
          />
        </label>
      </div>
      <p className="mt-4 text-sm text-muted" role="status">
        {shown.length === 1 ? '1 project' : `${shown.length} projects`}
      </p>
      {shown.length > 0 ? (
        <ul className={`mt-3 grid gap-4 sm:grid-cols-2 ${projects.length > 2 ? 'lg:grid-cols-3' : ''}`}>
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((project, index) => (
              <motion.li
                key={project.id}
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <ProjectCard project={project} cover={covers} priority={index < 3} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <div className="mt-3 rounded-lg border border-dashed border-line p-6 text-center">
          <p className="font-semibold">
            {category && !search ? `No ${CATEGORY_LABELS[category]} projects published yet.` : 'No projects match.'}
          </p>
          <button type="button" className="btn mt-3" onClick={() => apply(null, '')}>
            Show all projects
          </button>
        </div>
      )}
    </>
  );
}
