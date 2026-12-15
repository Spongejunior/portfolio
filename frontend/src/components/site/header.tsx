'use client';

import { Menu, MessageCircle, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { ThemeToggle } from '@/components/theme';

const LINKS = [
  ['About', '/#about'],
  ['Skills', '/#skills'],
  ['Projects', '/projects'],
  ['Experience', '/#experience'],
  ['Research', '/#research'],
  ['Education', '/#education'],
] as const;

export function SiteHeader({
  title,
  showThemeToggle,
  contactHref,
}: {
  title: string;
  showThemeToggle: boolean;
  contactHref: string;
}) {
  const external = contactHref.startsWith('http');
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header
      className="sticky top-0 z-40 border-b border-line bg-page/90 backdrop-blur"
      onKeyDown={(event) => event.key === 'Escape' && close()}
    >
      <div className="shell flex h-18 items-center justify-between gap-4">
        <Link href="/" onClick={close} className="text-lg font-bold tracking-tight">
          {title}
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {LINKS.map(([label, href]) => (
            <Link key={href} href={href} className="rounded-lg px-3 py-2 text-[0.9375rem] font-medium text-muted hover:text-ink">
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          {showThemeToggle && <ThemeToggle />}
          <a
            href={contactHref}
            target={external ? '_blank' : undefined}
            rel="noreferrer"
            className="btn btn-primary ml-2 hidden sm:inline-flex"
          >
            {external && <MessageCircle className="size-4" aria-hidden />} Contact me
            {external && <span className="sr-only"> on WhatsApp</span>}
          </a>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-lg lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="border-t border-line bg-page lg:hidden">
          <ul className="shell py-3">
            {LINKS.map(([label, href]) => (
              <li key={href}>
                <Link href={href} onClick={close} className="block py-3 text-lg font-medium">
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={contactHref}
                target={external ? '_blank' : undefined}
                rel="noreferrer"
                onClick={close}
                className="btn btn-primary my-3 w-full"
              >
                {external && <MessageCircle className="size-4" aria-hidden />} Contact me
                {external && ' on WhatsApp'}
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
