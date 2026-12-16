'use client';

import { Menu, MessageCircle, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type MouseEvent } from 'react';
import { ThemeToggle } from '@/components/theme';

const LINKS = [
  ['home', 'Home', '/'],
  ['about', 'About', '/#about'],
  ['skills', 'Skills', '/#skills'],
  ['projects', 'Projects', '/#projects'],
  ['experience', 'Experience', '/#experience'],
  ['contact', 'Contact', '/#contact'],
] as const;

/** The navigation item for what is on screen. Research and education count as part of Experience. */
function useActiveLink(pathname: string): string | null {
  const [section, setSection] = useState('home');
  useEffect(() => {
    if (pathname !== '/') return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const passed = LINKS.filter(([id]) => {
        const element = document.getElementById(id);
        return element && (atEnd || element.getBoundingClientRect().top <= line);
      });
      setSection(window.scrollY < 8 ? 'home' : (passed.at(-1)?.[0] ?? 'home'));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [pathname]);
  if (pathname === '/') return section;
  return pathname.startsWith('/projects') ? 'projects' : null;
}

export function SiteHeader({
  title,
  showThemeToggle,
  whatsapp,
}: {
  title: string;
  showThemeToggle: boolean;
  whatsapp: string | null;
}) {
  const pathname = usePathname();
  const active = useActiveLink(pathname);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  /**
   * Scrolls within the home page. The router is bypassed here because it cuts the smooth scroll
   * short when the link is already the current address. On other pages the link works as usual.
   */
  const goTo = (id: string, href: string) => (event: MouseEvent) => {
    close();
    if (pathname !== '/' || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const target = id === 'home' ? document.documentElement : document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    if (window.location.pathname + window.location.hash !== href) window.history.pushState(null, '', href);
    target.scrollIntoView();
  };

  const links = (className: string) =>
    LINKS.map(([id, label, href]) => (
      <li key={id}>
        <Link
          href={href}
          onClick={goTo(id, href)}
          aria-current={active === id ? (pathname === href ? 'page' : 'location') : undefined}
          className={`font-medium text-muted hover:text-ink underline-offset-8 aria-[current]:text-accent aria-[current]:underline aria-[current]:decoration-2 ${className}`}
        >
          {label}
        </Link>
      </li>
    ));

  return (
    <header
      className="sticky top-0 z-40 border-b border-line bg-page"
      onKeyDown={(event) => event.key === 'Escape' && close()}
    >
      <div className="shell flex h-14 items-center justify-between gap-4">
        <Link href="/" onClick={goTo('home', '/')} className="min-w-0 truncate text-lg font-bold tracking-tight">
          {title}
        </Link>
        <div className="flex shrink-0 items-center gap-1">
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center">{links('block px-2.5 py-2 text-[0.9375rem] lg:px-3')}</ul>
          </nav>
          {showThemeToggle && <ThemeToggle />}
          {whatsapp && (
            <a href={whatsapp} target="_blank" rel="noreferrer" className="btn btn-primary ml-1 hidden sm:inline-flex md:hidden lg:inline-flex">
              <MessageCircle className="size-4" aria-hidden /> WhatsApp
            </a>
          )}
          <button
            type="button"
            className="-mr-2.5 grid size-11 place-items-center rounded-md md:hidden"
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
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-y border-line bg-page shadow-lg md:hidden"
        >
          <ul className="shell grid grid-cols-2 gap-x-4 py-2">{links('block py-2.5')}</ul>
          {whatsapp && (
            <div className="shell pb-3 sm:hidden">
              <a href={whatsapp} target="_blank" rel="noreferrer" onClick={close} className="btn btn-primary w-full">
                <MessageCircle className="size-4" aria-hidden /> Contact me on WhatsApp
              </a>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
