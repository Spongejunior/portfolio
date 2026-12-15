import { Mail } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from '@/components/icons';
import type { Profile } from '@/lib/types';

export function SocialLinks({ profile }: { profile: Profile }) {
  const links = [
    { href: profile.githubUrl, label: 'GitHub', Icon: GitHubIcon },
    { href: profile.linkedinUrl, label: 'LinkedIn', Icon: LinkedInIcon },
    { href: `mailto:${profile.email}`, label: 'Email', Icon: Mail },
  ];
  return (
    <ul className="flex gap-1">
      {links.map(
        ({ href, label, Icon }) =>
          href && (
            <li key={label}>
              <a
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                aria-label={label}
                className="grid size-11 place-items-center rounded-lg text-muted hover:text-accent"
              >
                <Icon className="size-5" />
              </a>
            </li>
          ),
      )}
    </ul>
  );
}

export function SiteFooter({ profile }: { profile: Profile }) {
  return (
    <footer className="border-t border-line">
      <div className="shell flex flex-wrap items-center justify-between gap-4 py-8 text-sm text-muted">
        <p>
          {profile.fullName}
          {profile.location && `, ${profile.location}`}
        </p>
        <SocialLinks profile={profile} />
      </div>
    </footer>
  );
}
