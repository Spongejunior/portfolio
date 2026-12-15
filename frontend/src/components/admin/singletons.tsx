'use client';

import Link from 'next/link';
import { useState } from 'react';
import { adminApi } from '@/lib/admin-api';
import { LoadState, PageTitle, useFeedback } from './feedback';
import type { FieldGroup } from './fields';
import { RecordForm } from './record-form';
import { useLoad } from './use-load';

const PROFILE: FieldGroup[] = [
  {
    title: 'Links',
    fields: [
      { type: 'url', name: 'linkedinUrl', label: 'LinkedIn profile', hint: 'Shown in the hero, contact section and every project page.', max: 500, half: true },
      { type: 'url', name: 'githubUrl', label: 'GitHub profile', max: 500, half: true },
    ],
  },
  {
    title: 'Contact details',
    fields: [
      { type: 'email', name: 'email', label: 'Email', max: 254, required: true, half: true },
      { type: 'phone', name: 'whatsapp', label: 'WhatsApp number', hint: 'The Contact me buttons open a WhatsApp chat with this number. When empty, they go to the contact form.', max: 21, half: true },
      { type: 'phone', name: 'phone', label: 'Phone', max: 21, half: true },
      { type: 'phone', name: 'altPhone', label: 'Alternative phone', max: 21, half: true },
      { type: 'text', name: 'location', label: 'Location', max: 120 },
    ],
  },
  {
    title: 'About you',
    fields: [
      { type: 'text', name: 'fullName', label: 'Name', max: 100, required: true },
      { type: 'list', name: 'titles', label: 'Professional titles', hint: 'One per line.', max: 80, maxItems: 8, required: true },
      { type: 'textarea', name: 'summary', label: 'Introduction', hint: 'Shown at the top of the home page.', max: 1000, rows: 5, required: true },
      { type: 'textarea', name: 'about', label: 'About me', hint: 'Leave a blank line between paragraphs.', max: 6000, rows: 8, required: true },
      { type: 'list', name: 'highlights', label: 'Areas of work', hint: 'One per line.', max: 200, maxItems: 12 },
    ],
  },
  {
    title: 'Files',
    fields: [
      { type: 'file', name: 'photo', idName: 'photoId', label: 'Profile picture', purpose: 'PROFILE_PICTURE', accept: 'image', half: true },
      { type: 'file', name: 'cv', idName: 'cvId', label: 'CV', hint: 'The Download CV button appears once this is uploaded.', purpose: 'CV', accept: 'pdf', half: true },
    ],
  },
];

const SETTINGS: FieldGroup[] = [
  {
    title: 'Website',
    fields: [
      { type: 'text', name: 'siteTitle', label: 'Website title', max: 80, required: true, half: true },
      { type: 'color', name: 'accentColor', label: 'Accent colour', hint: 'Adjusted slightly if needed to keep text readable.', half: true },
      { type: 'select', name: 'defaultTheme', label: 'Default theme', options: { LIGHT: 'Light', DARK: 'Dark', SYSTEM: "Follow the visitor's device" }, required: true, half: true },
      { type: 'switch', name: 'allowThemeToggle', label: 'Let visitors switch theme' },
    ],
  },
  {
    title: 'Hero section',
    fields: [
      { type: 'text', name: 'heroGreeting', label: 'Line above the heading', max: 80, half: true },
      { type: 'text', name: 'heroHeading', label: 'Heading', hint: 'Your name is used when empty.', max: 120, half: true },
      { type: 'textarea', name: 'heroText', label: 'Text', hint: 'Your profile introduction is used when empty.', max: 1000 },
    ],
  },
  {
    title: 'Search engines',
    fields: [
      { type: 'text', name: 'seoTitle', label: 'SEO title', max: 120, required: true },
      { type: 'textarea', name: 'seoDescription', label: 'SEO description', max: 320, rows: 3, required: true },
    ],
  },
  {
    title: 'Contact form',
    fields: [
      { type: 'email', name: 'notificationEmail', label: 'Send messages to', hint: 'Never shown publicly. Your profile email is used when empty.', max: 254 },
    ],
  },
];

function Singleton({ title, path, groups }: { title: string; path: string; groups: FieldGroup[] }) {
  const feedback = useFeedback();
  const { data, error, reload } = useLoad<object>(path);
  return (
    <>
      <PageTitle title={title} />
      {data ? (
        <div className="rounded-xl border border-line bg-panel p-5 sm:p-7">
          <RecordForm
            groups={groups}
            record={data}
            onSave={async (payload) => {
              const saved = await adminApi.patch<object>(path, payload);
              feedback.success('Saved. The website is up to date.');
              return saved;
            }}
          />
        </div>
      ) : (
        <LoadState error={error} retry={reload} />
      )}
    </>
  );
}

export const ProfileEditor = () => <Singleton title="Profile and links" path="/profile" groups={PROFILE} />;

export function SettingsEditor() {
  return (
    <>
      <Singleton title="Site settings" path="/settings" groups={SETTINGS} />
      <p className="mt-4 text-muted">
        Contact details and social links are in{' '}
        <Link href="/admin/profile" className="link">
          Profile and links
        </Link>
        .
      </p>
      <PasswordForm />
    </>
  );
}

const PASSWORD: FieldGroup[] = [
  {
    fields: [
      { type: 'password', name: 'currentPassword', label: 'Current password', min: 1, required: true, half: true },
      { type: 'password', name: 'newPassword', label: 'New password', hint: 'At least 12 characters. Signs out your other devices.', min: 12, required: true, half: true },
    ],
  },
];

function PasswordForm() {
  const feedback = useFeedback();
  const [version, setVersion] = useState(0);
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-bold">Change password</h2>
      <div className="rounded-xl border border-line bg-panel p-5 sm:p-7">
        <RecordForm
          key={version}
          groups={PASSWORD}
          record={null}
          submitLabel="Change password"
          onSave={async (payload) => {
            await adminApi.post('/auth/change-password', payload);
            feedback.success('Password changed.');
            setVersion(version + 1);
          }}
        />
      </div>
    </section>
  );
}
