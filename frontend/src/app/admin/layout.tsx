import type { Metadata } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import type { ReactNode } from 'react';
import '../globals.css';
import { FeedbackProvider } from '@/components/admin/feedback';
import { Providers } from '@/components/theme';

const body = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s | Admin' },
  robots: { index: false, follow: false },
};

// Does not load site content, so the admin still opens if the public settings are broken.
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={body.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="font-sans">
        <Providers mode="LIGHT" locked={false}>
          <FeedbackProvider>{children}</FeedbackProvider>
        </Providers>
      </body>
    </html>
  );
}
