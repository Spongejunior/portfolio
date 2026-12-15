import { ArrowLeft, ExternalLink, FileText, Mail, MessageCircle } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GitHubIcon, LinkedInIcon } from '@/components/icons';
import { BulletList, Prose } from '@/components/site/section';
import { getProfile, getProject, getProjects } from '@/lib/api';
import { firstName, formatMonth, whatsappHref } from '@/lib/format';
import { CATEGORY_LABELS, STATUS_LABELS } from '@/lib/types';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return (await getProjects()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await getProject((await params).slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.shortDescription,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: 'article',
      title: project.title,
      description: project.shortDescription,
      // Without a thumbnail, the site-wide preview image is used.
      ...(project.thumbnail ? { images: [project.thumbnail.url] } : {}),
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const [project, profile] = await Promise.all([getProject((await params).slug), getProfile()]);
  if (!project) notFound();

  const facts = [
    ['Role', project.role],
    ['Organization', project.organization],
    ['Period', project.period],
    ['Date', project.projectDate && formatMonth(project.projectDate)],
    ['Category', CATEGORY_LABELS[project.category]],
    ['Status', project.status && STATUS_LABELS[project.status]],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));
  const links = [
    { href: project.demoUrl, label: 'Live demo', Icon: ExternalLink },
    { href: project.githubUrl, label: 'GitHub repository', Icon: GitHubIcon },
    { href: project.docsUrl, label: 'Documentation', Icon: FileText },
  ].filter((link): link is typeof link & { href: string } => Boolean(link.href));

  return (
    <article className="shell py-10 lg:py-14">
      <Link href="/projects" className="link inline-flex items-center gap-1.5">
        <ArrowLeft className="size-4" aria-hidden /> All projects
      </Link>
      <h1 className="mt-6 max-w-4xl text-4xl leading-tight font-extrabold sm:text-5xl">{project.title}</h1>
      <p className="mt-5 max-w-[60ch] text-xl leading-relaxed text-muted">{project.shortDescription}</p>
      {links.length > 0 && (
        <div className="mt-7 flex flex-wrap gap-3">
          {links.map(({ href, label, Icon }, index) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" className={`btn ${index === 0 ? 'btn-primary' : ''}`}>
              <Icon className="size-4" aria-hidden /> {label}
            </a>
          ))}
        </div>
      )}
      {project.thumbnail && (
        <Image
          src={project.thumbnail.url}
          alt={`${project.title} preview`}
          width={project.thumbnail.width ?? 1200}
          height={project.thumbnail.height ?? 675}
          priority
          sizes="(min-width: 1152px) 1088px, 100vw"
          className="mt-10 h-auto w-full rounded-xl border border-line"
        />
      )}

      <div className="mt-12 grid gap-12 border-t border-line pt-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-12">
          <section>
            <h2 className="mb-4 text-2xl font-bold">Overview</h2>
            <Prose text={project.description} />
          </section>
          {project.objectives.length > 0 && (
            <section>
              <h2 className="mb-4 text-2xl font-bold">Objectives</h2>
              <BulletList items={project.objectives} />
            </section>
          )}
          {project.features.length > 0 && (
            <section>
              <h2 className="mb-4 text-2xl font-bold">What it covers</h2>
              <BulletList items={project.features} />
            </section>
          )}
          {project.implementation && (
            <section>
              <h2 className="mb-4 text-2xl font-bold">Implementation</h2>
              <Prose text={project.implementation} />
            </section>
          )}
          {project.images.length > 0 && (
            <section>
              <h2 className="mb-4 text-2xl font-bold">Screenshots</h2>
              <ul className="space-y-8">
                {project.images.map(({ id, caption, asset }, index) => (
                  <li key={id}>
                    <figure>
                      <a href={asset.url} target="_blank" rel="noreferrer">
                        <Image
                          src={asset.url}
                          alt={caption ?? `${project.title}, screenshot ${index + 1}`}
                          width={asset.width ?? 1200}
                          height={asset.height ?? 675}
                          sizes="(min-width: 1024px) 752px, 100vw"
                          className="h-auto w-full rounded-xl border border-line"
                        />
                      </a>
                      {caption && <figcaption className="mt-2 text-muted">{caption}</figcaption>}
                    </figure>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="space-y-8 lg:sticky lg:top-26 lg:self-start">
          <dl className="space-y-4">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
            {project.technologies.length > 0 && (
              <div>
                <dt className="text-sm text-muted">Technologies</dt>
                <dd>
                  <ul className="mt-1.5 flex flex-wrap gap-1.5">
                    {project.technologies.map(({ id, name }) => (
                      <li key={id} className="rounded border border-line bg-panel px-2 py-1 text-sm">
                        {name}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
          <div className="rounded-xl border border-line bg-panel p-5">
            <h2 className="font-bold">Want to know more?</h2>
            <ul className="mt-3 space-y-2.5">
              {profile.linkedinUrl && (
                <li>
                  <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="link inline-flex items-center gap-2">
                    <LinkedInIcon className="size-4" /> See my LinkedIn
                  </a>
                </li>
              )}
              {profile.whatsapp && (
                <li>
                  <a
                    href={whatsappHref(
                      profile.whatsapp,
                      `Hello ${firstName(profile.fullName)}, I have a question about ${project.title}.`,
                    )}
                    target="_blank" rel="noreferrer" className="link inline-flex items-center gap-2">
                    <MessageCircle className="size-4" aria-hidden /> Ask on WhatsApp
                  </a>
                </li>
              )}
              <li>
                <a
                  href={`mailto:${profile.email}?subject=${encodeURIComponent(project.title)}`}
                  className="link inline-flex items-center gap-2"
                >
                  <Mail className="size-4" aria-hidden /> Ask by email
                </a>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </article>
  );
}
