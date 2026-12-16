import type { ReactNode } from 'react';

/** Page section with its heading above the content. `action` sits beside the heading. */
export function Section({
  id,
  title,
  intro,
  action,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line py-8 lg:py-10">
      <div className="shell">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 lg:mb-5">
          <div className="flex flex-wrap items-baseline gap-x-4">
            <h2 id={`${id}-title`} className="text-2xl font-bold">
              {title}
            </h2>
            {intro && <p className="text-muted">{intro}</p>}
          </div>
          {action}
        </div>
        {children}
      </div>
    </section>
  );
}

/**
 * One row of a history list: when, what, and the details. The three columns line up across
 * experience, research and education, and stack on narrow screens.
 */
export function Entry({ when, heading, details }: { when: ReactNode; heading: ReactNode; details?: ReactNode }) {
  return (
    <li className="grid gap-x-8 gap-y-1 border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0 md:grid-cols-[10rem_minmax(0,1fr)] lg:grid-cols-[10rem_minmax(0,5fr)_minmax(0,6fr)]">
      <div className="text-sm text-balance text-muted md:pt-0.5">{when}</div>
      <div className={details ? '' : 'lg:col-span-2'}>{heading}</div>
      {details && <div className="mt-1 space-y-2 md:col-start-2 lg:col-start-3 lg:mt-0">{details}</div>}
    </li>
  );
}

/** Plain text from the admin, with blank lines as paragraph breaks. */
export function Prose({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`max-w-[68ch] space-y-3 leading-relaxed ${className}`}>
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
    <ul className="max-w-[68ch] list-disc space-y-1 pl-5 text-muted marker:text-accent">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
