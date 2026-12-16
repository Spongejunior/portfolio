'use client';

import {
  Award,
  BriefcaseBusiness,
  ExternalLink,
  FlaskConical,
  FolderKanban,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { ThemeToggle } from '@/components/theme';
import { adminApi, errorMessage } from '@/lib/admin-api';
import { LoadState, useFeedback } from './feedback';
import { useLoad } from './use-load';

const NAV = [
  ['/admin', 'Overview', LayoutDashboard],
  ['/admin/projects', 'Projects', FolderKanban],
  ['/admin/skills', 'Skills', Sparkles],
  ['/admin/experience', 'Experience', BriefcaseBusiness],
  ['/admin/research', 'Research', FlaskConical],
  ['/admin/education', 'Education', GraduationCap],
  ['/admin/certifications', 'Certifications', Award],
  ['/admin/messages', 'Messages', Inbox],
  ['/admin/profile', 'Profile and links', UserRound],
  ['/admin/settings', 'Site settings', Settings],
] as const;

/** Checks the session, then shows the sidebar and page. The API itself enforces access. */
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const feedback = useFeedback();
  const [open, setOpen] = useState(false);
  const { data: user, error, reload } = useLoad<{ name: string; email: string }>('/auth/me');

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-5 py-10">
        <LoadState error={error} retry={reload} />
      </div>
    );
  }

  const signOut = async () => {
    try {
      await adminApi.post('/auth/logout');
      window.location.assign('/admin/login');
    } catch (reason) {
      feedback.error(errorMessage(reason));
    }
  };

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-panel px-4 lg:hidden">
        <span className="font-bold">Portfolio admin</span>
        <button type="button" className="grid size-11 place-items-center" aria-expanded={open} aria-controls="admin-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </header>
      <aside
        id="admin-nav"
        className={`${open ? 'flex' : 'hidden'} fixed inset-x-0 top-14 bottom-0 z-20 flex-col overflow-y-auto border-r border-line bg-panel p-4 lg:sticky lg:top-0 lg:flex lg:h-dvh`}
      >
        <p className="mb-3 hidden px-3 pt-2 text-lg font-bold lg:block">Portfolio admin</p>
        <nav aria-label="Admin">
          <ul className="space-y-0.5">
            {NAV.map(([href, label, Icon]) => {
              const current = href === '/admin' ? pathname === href : pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={current ? 'page' : undefined}
                    className="flex items-center gap-3 rounded-md px-3 py-2 pointer-coarse:py-2.5 font-medium text-muted hover:bg-page hover:text-ink aria-[current]:bg-page aria-[current]:text-accent"
                  >
                    <Icon className="size-5" aria-hidden /> {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-auto space-y-0.5 border-t border-line pt-4">
          <div className="flex items-center justify-between pl-3">
            <span className="min-w-0 truncate text-sm text-muted">{user.email}</span>
            <ThemeToggle />
          </div>
          <a href="/" target="_blank" className="flex items-center gap-3 rounded-md px-3 py-2 pointer-coarse:py-2.5 font-medium text-muted hover:bg-page hover:text-ink">
            <ExternalLink className="size-5" aria-hidden /> View website
          </a>
          <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-md px-3 py-2 pointer-coarse:py-2.5 font-medium text-muted hover:bg-page hover:text-ink">
            <LogOut className="size-5" aria-hidden /> Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
