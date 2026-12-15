'use client';

import Link from 'next/link';
import { LoadState, PageTitle } from './feedback';
import { useLoad } from './use-load';

interface Dashboard {
  counts: Record<
    | 'projects'
    | 'featuredProjects'
    | 'draftProjects'
    | 'skills'
    | 'experience'
    | 'research'
    | 'education'
    | 'certifications'
    | 'messages'
    | 'unreadMessages',
    number
  >;
  recentUpdates: { id: string; title: string; type: string; updatedAt: string }[];
}

const SECTION_OF: Record<string, string> = {
  project: 'projects',
  experience: 'experience',
  research: 'research',
  education: 'education',
  certification: 'certifications',
};

export function Overview() {
  const { data, error, reload } = useLoad<Dashboard>('/dashboard');
  if (!data) return <LoadState error={error} retry={reload} />;
  const { counts } = data;
  const tiles: [label: string, value: number, href: string, note?: string][] = [
    ['Projects', counts.projects, '/admin/projects', `${counts.draftProjects} in draft`],
    ['Featured projects', counts.featuredProjects, '/admin/projects'],
    ['Skills', counts.skills, '/admin/skills'],
    ['Experience', counts.experience, '/admin/experience'],
    ['Research', counts.research, '/admin/research'],
    ['Education', counts.education, '/admin/education'],
    ['Certifications', counts.certifications, '/admin/certifications'],
    ['Messages', counts.messages, '/admin/messages', `${counts.unreadMessages} unread`],
  ];
  return (
    <>
      <PageTitle title="Overview">
        <Link href="/admin/projects/new" className="btn btn-primary">
          Add a project
        </Link>
      </PageTitle>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {tiles.map(([label, value, href, note]) => (
          <li key={label}>
            <Link href={href} className="block h-full rounded-xl border border-line bg-panel p-4 hover:border-accent">
              <span className="block text-muted">{label}</span>
              <span className="mt-1 block text-3xl font-bold">{value}</span>
              {note && <span className="mt-1 block text-sm text-muted">{note}</span>}
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 mb-3 text-xl font-bold">Recent updates</h2>
      {data.recentUpdates.length ? (
        <ul className="divide-y divide-line rounded-xl border border-line bg-panel">
          {data.recentUpdates.map((item) => (
            <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3">
              <Link href={SECTION_OF[item.type] ? `/admin/${SECTION_OF[item.type]}/${item.id}` : '/admin/skills'} className="link min-w-0">
                {item.title}
              </Link>
              <span className="text-sm text-muted">
                {item.type}, {new Date(item.updatedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted">Nothing has been added yet.</p>
      )}
    </>
  );
}
