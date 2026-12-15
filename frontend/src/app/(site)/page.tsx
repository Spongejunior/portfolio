import { ArrowRight, Download, ExternalLink, FileText, Mail, MessageCircle } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SKILL_ICONS } from '@/components/icons';
import { ContactForm } from '@/components/site/contact-form';
import { ContactOptions } from '@/components/site/contact-options';
import { SocialLinks } from '@/components/site/footer';
import { HeroPlot } from '@/components/site/hero-plot';
import { ProjectCard } from '@/components/site/project-card';
import { BulletList, Prose, Section } from '@/components/site/section';
import {
  getCertifications,
  getEducation,
  getExperience,
  getProfile,
  getProjects,
  getResearch,
  getSettings,
  getSkills,
} from '@/lib/api';
import { contactHref, formatMonth, formatRange } from '@/lib/format';
import { SITE_URL } from '@/lib/site';
import { PROFICIENCY_LABELS } from '@/lib/types';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default async function HomePage() {
  const [profile, settings, projects, skills, experience, research, education, certifications] = await Promise.all([
    getProfile(),
    getSettings(),
    getProjects(),
    getSkills(),
    getExperience(),
    getResearch(),
    getEducation(),
    getCertifications(),
  ]);
  const featured = projects.filter((project) => project.featured);
  const highlighted = (featured.length ? featured : projects).slice(0, 4);
  const filledSkills = skills.filter((category) => category.skills.length > 0);

  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.fullName,
    jobTitle: profile.titles,
    email: profile.email,
    url: SITE_URL,
    address: profile.location ?? undefined,
    sameAs: [profile.githubUrl, profile.linkedinUrl].filter(Boolean),
  };

  return (
    <>
      <script
        type="application/ld+json"
        // Escaping "<" stops stored text from closing the script element.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }}
      />

      <section className="shell grid items-center gap-x-14 gap-y-10 py-14 lg:grid-cols-[minmax(0,1fr)_27rem] lg:py-24">
        <div>
          {settings.heroGreeting && <p className="mb-3 text-lg text-muted">{settings.heroGreeting}</p>}
          <h1 className="text-5xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl">
            {settings.heroHeading ?? profile.fullName}
          </h1>
          <p className="mt-5 max-w-xl text-xl leading-snug font-semibold text-accent">{profile.titles.join(', ')}</p>
          <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted">{settings.heroText ?? profile.summary}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/projects" className="btn btn-primary">
              View projects <ArrowRight className="size-4" aria-hidden />
            </Link>
            {profile.cv && (
              <a href={profile.cv.url} target="_blank" rel="noreferrer" download className="btn">
                <Download className="size-4" aria-hidden /> Download CV
              </a>
            )}
            {profile.whatsapp ? (
              <a href={contactHref(profile)} target="_blank" rel="noreferrer" className="btn">
                <MessageCircle className="size-4" aria-hidden /> Contact me
                <span className="sr-only"> on WhatsApp</span>
              </a>
            ) : (
              <a href="#contact" className="btn">
                <Mail className="size-4" aria-hidden /> Contact me
              </a>
            )}
          </div>
          <div className="mt-5 -ml-3">
            <SocialLinks profile={profile} />
          </div>
        </div>
        <div className="mx-auto w-full max-w-md lg:max-w-none">
          <HeroPlot />
        </div>
      </section>

      <Section id="about" title="About">
        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
          <Prose text={profile.about} className="text-lg" />
          {profile.photo && (
            <Image
              src={profile.photo.url}
              alt={`Portrait of ${profile.fullName}`}
              width={220}
              height={275}
              className="h-auto w-44 rounded-xl border border-line object-cover md:w-55"
            />
          )}
        </div>
        {profile.highlights.length > 0 && (
          <ul className="mt-8 grid gap-x-8 sm:grid-cols-2">
            {profile.highlights.map((item) => (
              <li key={item} className="border-t border-line py-3 font-medium">
                {item}
              </li>
            ))}
          </ul>
        )}
      </Section>

      {filledSkills.length > 0 && (
        <Section id="skills" title="Technical skills">
          <div className="grid gap-5 sm:grid-cols-2">
            {filledSkills.map((category) => {
              const { icon: Icon } = SKILL_ICONS[category.icon ?? ''] ?? SKILL_ICONS.wrench!;
              return (
                <div key={category.id} className="rounded-xl border border-line bg-panel p-5">
                  <h3 className="flex items-center gap-2.5 text-lg font-bold">
                    <Icon className="size-5 shrink-0 text-accent" aria-hidden />
                    {category.name}
                  </h3>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {category.skills.map((skill) => (
                      <li key={skill.id} className="rounded-md bg-page px-2.5 py-1.5 text-[0.9375rem]">
                        {skill.name}
                        {skill.proficiency && (
                          <span className="ml-1.5 text-sm text-muted">{PROFICIENCY_LABELS[skill.proficiency]}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {highlighted.length > 0 && (
        <Section
          id="projects"
          title="Projects"
          intro="Systems and models I have worked on."
          aside={
            <Link href="/projects" className="link inline-flex items-center gap-1.5">
              All projects <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        >
          <ul className="grid gap-6 sm:grid-cols-2">
            {highlighted.map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {experience.length > 0 && (
        <Section id="experience" title="Experience">
          <ol className="space-y-10 border-l-2 border-line pl-6 sm:pl-8">
            {experience.map((item) => (
              <li key={item.id} className="relative">
                <span
                  className="absolute top-1.5 -left-6 size-3.5 -translate-x-[calc(50%+1px)] rounded-full border-2 border-accent bg-page sm:-left-8"
                  aria-hidden
                />
                <p className="text-muted">{formatRange(item.startDate, item.endDate)}</p>
                <h3 className="mt-1 text-xl font-bold">{item.title}</h3>
                <p className="mt-1 font-medium">{item.organization}</p>
                {(item.department || item.location) && (
                  <p className="text-muted">{[item.department, item.location].filter(Boolean).join(', ')}</p>
                )}
                {item.description && <Prose text={item.description} className="mt-3" />}
                {item.responsibilities.length > 0 && (
                  <div className="mt-3">
                    <BulletList items={item.responsibilities} />
                  </div>
                )}
              </li>
            ))}
          </ol>
        </Section>
      )}

      {research.length > 0 && (
        <Section id="research" title="Research">
          <ul className="divide-y divide-line border-y border-line">
            {research.map((item) => (
              <li key={item.id} className="py-6">
                <p className="text-muted">{[item.role, item.level, item.period].filter(Boolean).join(', ')}</p>
                <h3 className="mt-1.5 max-w-[60ch] text-lg leading-snug font-bold">{item.title}</h3>
                {item.description && <Prose text={item.description} className="mt-3" />}
                {item.responsibilities.length > 0 && (
                  <div className="mt-3">
                    <BulletList items={item.responsibilities} />
                  </div>
                )}
                {item.url && (
                  <a href={item.url} target="_blank" rel="noreferrer" className="link mt-3 inline-flex items-center gap-1.5">
                    Read more <ExternalLink className="size-4" aria-hidden />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {(education.length > 0 || certifications.length > 0) && (
        <Section id="education" title="Education and certifications">
          <ul className="space-y-7">
            {education.map((item) => (
              <li key={item.id} className="grid gap-x-8 gap-y-1 sm:grid-cols-[7rem_minmax(0,1fr)]">
                <p className="text-muted">{item.endYear ? `${item.startYear}–${item.endYear}` : `Since ${item.startYear}`}</p>
                <div>
                  <h3 className="text-lg leading-snug font-bold">{item.qualification}</h3>
                  <p className="mt-0.5">{[item.institution, item.location].filter(Boolean).join(', ')}</p>
                  {item.note && <p className="mt-0.5 text-muted">{item.note}</p>}
                  {item.description && <Prose text={item.description} className="mt-2" />}
                </div>
              </li>
            ))}
          </ul>
          {certifications.length > 0 && (
            <>
              <h3 className="mt-12 text-xl font-bold">Certifications</h3>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {certifications.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
                    <div className="max-w-[52ch]">
                      <p className="font-semibold">{item.title}</p>
                      <p className="text-muted">
                        {[item.issuer, item.issueDate && formatMonth(item.issueDate)].filter(Boolean).join(', ')}
                      </p>
                      {item.description && <p className="mt-1 text-muted">{item.description}</p>}
                    </div>
                    <div className="flex gap-4">
                      {item.asset && (
                        <a href={item.asset.url} target="_blank" rel="noreferrer" className="link inline-flex items-center gap-1.5">
                          <FileText className="size-4" aria-hidden /> Certificate
                          <span className="sr-only"> for {item.title}</span>
                        </a>
                      )}
                      {item.credentialUrl && (
                        <a href={item.credentialUrl} target="_blank" rel="noreferrer" className="link inline-flex items-center gap-1.5">
                          <ExternalLink className="size-4" aria-hidden /> Verify
                          <span className="sr-only"> {item.title}</span>
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Section>
      )}

      <Section id="contact" title="Contact" aside={<ContactOptions profile={profile} />}>
        <ContactForm />
      </Section>
    </>
  );
}
