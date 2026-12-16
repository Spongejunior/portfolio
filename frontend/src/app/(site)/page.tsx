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
import { BulletList, Entry, Prose, Section } from '@/components/site/section';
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
  const covers = highlighted.some((project) => project.thumbnail);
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

      <section className="shell grid items-center gap-x-12 py-8 md:grid-cols-[minmax(0,1fr)_16rem] lg:grid-cols-[minmax(0,1fr)_21rem] lg:py-10">
        <div>
          {settings.heroGreeting && <p className="mb-1 text-muted">{settings.heroGreeting}</p>}
          <h1 className="text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl sm:leading-tight">
            {settings.heroHeading ?? profile.fullName}
          </h1>
          <p className="mt-1 text-lg leading-snug font-semibold text-accent">{profile.titles.join(', ')}</p>
          <p className="mt-3 max-w-[68ch] leading-relaxed text-muted">{settings.heroText ?? profile.summary}</p>
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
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
                <MessageCircle className="size-4" aria-hidden /> Contact me on WhatsApp
              </a>
            ) : (
              <a href="#contact" className="btn">
                <Mail className="size-4" aria-hidden /> Contact me
              </a>
            )}
            <SocialLinks profile={profile} />
          </div>
        </div>
        <div className="hidden md:block">
          <HeroPlot />
        </div>
      </section>

      <Section id="about" title="About">
        <div className="grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="flex flex-col gap-5 sm:flex-row">
            {profile.photo && (
              <Image
                src={profile.photo.url}
                alt={`Portrait of ${profile.fullName}`}
                width={160}
                height={200}
                className="h-50 w-40 shrink-0 rounded-lg border border-line object-cover"
              />
            )}
            <Prose text={profile.about} />
          </div>
          {profile.highlights.length > 0 && (
            <ul className="grid content-start gap-x-8 gap-y-1.5 border-line sm:grid-cols-2 lg:grid-cols-1 lg:border-l lg:pl-6">
              {profile.highlights.map((item) => (
                <li key={item} className="font-medium">
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Section>

      {filledSkills.length > 0 && (
        <Section id="skills" title="Technical skills">
          <ul className="divide-y divide-line">
            {filledSkills.map((category) => {
              const { icon: Icon } = SKILL_ICONS[category.icon ?? ''] ?? SKILL_ICONS.wrench!;
              return (
                <li key={category.id} className="grid gap-x-8 gap-y-2 py-3 first:pt-0 last:pb-0 md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[17rem_minmax(0,1fr)]">
                  <h3 className="flex items-center gap-2.5 self-start font-semibold">
                    <Icon className="size-4.5 shrink-0 text-accent" aria-hidden />
                    {category.name}
                  </h3>
                  <ul className="flex flex-wrap gap-1.5">
                    {category.skills.map((skill) => (
                      <li key={skill.id} className="tag">
                        {skill.name}
                        {skill.proficiency && <span className="text-muted"> · {PROFICIENCY_LABELS[skill.proficiency]}</span>}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      {highlighted.length > 0 && (
        <Section
          id="projects"
          title="Projects"
          intro="Systems and models I have worked on."
          action={
            <Link href="/projects" className="link inline-flex items-center gap-1.5">
              All projects <ArrowRight className="size-4" aria-hidden />
            </Link>
          }
        >
          <ul className="grid gap-4 sm:grid-cols-2">
            {highlighted.map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} cover={covers} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {experience.length > 0 && (
        <Section id="experience" title="Experience">
          <ol>
            {experience.map((item) => (
              <Entry
                key={item.id}
                when={formatRange(item.startDate, item.endDate)}
                heading={
                  <>
                    <h3 className="text-lg leading-snug font-bold">{item.title}</h3>
                    <p className="font-medium">{item.organization}</p>
                    {(item.department || item.location) && (
                      <p className="text-[0.9375rem] text-muted">{[item.department, item.location].filter(Boolean).join(', ')}</p>
                    )}
                  </>
                }
                details={
                  (item.description || item.responsibilities.length > 0) && (
                    <>
                      {item.description && <Prose text={item.description} />}
                      {item.responsibilities.length > 0 && <BulletList items={item.responsibilities} />}
                    </>
                  )
                }
              />
            ))}
          </ol>
        </Section>
      )}

      {research.length > 0 && (
        <Section id="research" title="Research">
          <ul>
            {research.map((item) => (
              <Entry
                key={item.id}
                when={item.period}
                heading={
                  <>
                    <h3 className="leading-snug font-bold">{item.title}</h3>
                    <p className="mt-0.5 text-[0.9375rem] text-muted">{[item.role, item.level].filter(Boolean).join(', ')}</p>
                    {item.url && (
                      <a href={item.url} target="_blank" rel="noreferrer" className="link mt-1 inline-flex items-center gap-1.5">
                        Read more <ExternalLink className="size-4" aria-hidden />
                        <span className="sr-only"> about {item.title}</span>
                      </a>
                    )}
                  </>
                }
                details={
                  (item.description || item.responsibilities.length > 0) && (
                    <>
                      {item.description && <Prose text={item.description} />}
                      {item.responsibilities.length > 0 && <BulletList items={item.responsibilities} />}
                    </>
                  )
                }
              />
            ))}
          </ul>
        </Section>
      )}

      {(education.length > 0 || certifications.length > 0) && (
        <Section id="education" title={education.length > 0 ? 'Education' : 'Certifications'}>
          <ul>
            {education.map((item) => (
              <Entry
                key={item.id}
                when={item.endYear ? `${item.startYear}–${item.endYear}` : `Since ${item.startYear}`}
                heading={
                  <>
                    <h3 className="leading-snug font-bold">{item.qualification}</h3>
                    <p className="text-[0.9375rem]">{[item.institution, item.location].filter(Boolean).join(', ')}</p>
                  </>
                }
                details={
                  (item.note || item.description) && (
                    <>
                      {item.note && <p className="text-muted">{item.note}</p>}
                      {item.description && <Prose text={item.description} />}
                    </>
                  )
                }
              />
            ))}
          </ul>
          {certifications.length > 0 && (
            <>
              {education.length > 0 && <h3 className="mt-7 mb-2 text-lg font-bold">Certifications</h3>}
              <ul className="grid gap-x-12 md:grid-cols-2">
                {certifications.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-4 border-t border-line py-2.5">
                    <div className="min-w-0">
                      <p className="leading-snug font-semibold">{item.title}</p>
                      <p className="text-sm text-muted">
                        {[item.issuer, item.issueDate && formatMonth(item.issueDate)].filter(Boolean).join(', ')}
                      </p>
                      {item.description && <p className="text-sm text-muted">{item.description}</p>}
                    </div>
                    <div className="flex shrink-0 flex-wrap justify-end gap-x-4 text-[0.9375rem]">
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

      <Section id="contact" title="Contact">
        <div className="grid gap-x-8 gap-y-4 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <ContactOptions profile={profile} />
          <ContactForm />
        </div>
      </Section>
    </>
  );
}
