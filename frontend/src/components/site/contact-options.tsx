import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from '@/components/icons';
import { firstName, telHref, whatsappHref } from '@/lib/format';
import type { Profile } from '@/lib/types';

export function ContactOptions({ profile }: { profile: Profile }) {
  const options = [
    { Icon: Mail, label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
    profile.whatsapp && {
      Icon: MessageCircle,
      label: 'WhatsApp: tap to chat',
      value: profile.whatsapp,
      href: whatsappHref(profile.whatsapp, `Hello ${firstName(profile.fullName)}, `),
    },
    profile.phone && { Icon: Phone, label: 'Call', value: profile.phone, href: telHref(profile.phone) },
    profile.altPhone && {
      Icon: Phone,
      label: 'Call (alternative)',
      value: profile.altPhone,
      href: telHref(profile.altPhone),
    },
    profile.linkedinUrl && { Icon: LinkedInIcon, label: 'LinkedIn', value: 'View profile', href: profile.linkedinUrl },
    profile.githubUrl && { Icon: GitHubIcon, label: 'GitHub', value: 'View repositories', href: profile.githubUrl },
    profile.location && { Icon: MapPin, label: 'Location', value: profile.location, href: null },
  ].filter((option) => option !== null && option !== '' && option !== undefined);

  return (
    <ul className="grid content-start gap-x-6 sm:grid-cols-2 lg:grid-cols-1">
      {options.map(({ Icon, label, value, href }) => {
        const content = (
          <>
            <Icon className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
            <span className="min-w-0">
              <span className="block text-sm text-muted">{label}</span>
              <span className="block font-medium break-words">{value}</span>
            </span>
          </>
        );
        return (
          <li key={label}>
            {href ? (
              <a
                href={href}
                target={href.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                className="-mx-3 flex gap-3 rounded-md px-3 py-2 hover:bg-panel"
              >
                {content}
              </a>
            ) : (
              <div className="flex gap-3 py-2">{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
