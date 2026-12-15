import type { ReactNode } from 'react';

/** Page section with its heading in a side column on wide screens. */
export function Section({
  id,
  title,
  intro,
  aside,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line py-16 lg:py-24">
      <div className="shell grid gap-x-12 gap-y-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-26 lg:self-start">
          <h2 id={`${id}-title`} className="text-3xl font-bold">
            {title}
          </h2>
          {intro && <p className="mt-3 text-muted">{intro}</p>}
          {aside && <div className="mt-5">{aside}</div>}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

/** Plain text from the admin, with blank lines as paragraph breaks. */
export function Prose({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`max-w-[65ch] space-y-4 leading-relaxed ${className}`}>
      {text.split(/\n\s*\n/).map((paragraph, index) => (
        <p key={index} className="whitespace-pre-line">
          {paragraph}
        </p>
      ))}
    </div>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="max-w-[65ch] list-disc space-y-1.5 pl-5 text-muted marker:text-accent">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
