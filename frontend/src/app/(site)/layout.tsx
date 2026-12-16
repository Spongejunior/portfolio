import type { Metadata, Viewport } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import '../globals.css';
import { SiteFooter } from '@/components/site/footer';
import { SiteHeader } from '@/components/site/header';
import { LiveRefresh } from '@/components/site/live-refresh';
import { Providers } from '@/components/theme';
import { accentCss } from '@/lib/accent';
import { getProfile, getSettings } from '@/lib/api';
import { contactHref } from '@/lib/format';
import { SITE_URL } from '@/lib/site';

const body = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-body' });

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f7fa' },
    { media: '(prefers-color-scheme: dark)', color: '#0d1522' },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: settings.seoTitle, template: `%s | ${settings.siteTitle}` },
    description: settings.seoDescription,
    openGraph: {
      type: 'website',
      siteName: settings.siteTitle,
      title: settings.seoTitle,
      description: settings.seoDescription,
    },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, profile] = await Promise.all([getSettings(), getProfile()]);
  return (
    <html lang="en" className={body.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: accentCss(settings.accentColor) }} />
      </head>
      <body className="flex min-h-dvh flex-col font-sans">
        <Providers mode={settings.defaultTheme} locked={!settings.allowThemeToggle}>
          <LiveRefresh />
          <a
            href="#main"
            className="btn btn-primary fixed top-3 left-3 z-50 -translate-y-20 focus:translate-y-0"
          >
            Skip to content
          </a>
          <SiteHeader
            title={settings.siteTitle}
            showThemeToggle={settings.allowThemeToggle}
            whatsapp={profile.whatsapp ? contactHref(profile) : null}
          />
          <main id="main" className="flex-1">{children}</main>
          <SiteFooter profile={profile} />
        </Providers>
      </body>
    </html>
  );
}
