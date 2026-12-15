'use client';

import { MotionConfig } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { ThemeProvider, useTheme } from 'next-themes';
import type { ReactNode } from 'react';
import type { ThemeMode } from '@/lib/types';

export function Providers({ children, mode, locked }: { children: ReactNode; mode: ThemeMode; locked: boolean }) {
  const theme = mode.toLowerCase();
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme={theme}
      forcedTheme={locked && mode !== 'SYSTEM' ? theme : undefined}
      enableSystem={mode === 'SYSTEM'}
      disableTransitionOnChange
    >
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeProvider>
  );
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      className="grid size-11 place-items-center rounded-lg text-muted hover:text-ink"
      aria-label="Switch between light and dark theme"
    >
      {/* CSS picks the icon, so the server and browser render the same markup. */}
      <Moon className="size-5 dark:hidden" aria-hidden />
      <Sun className="hidden size-5 dark:block" aria-hidden />
    </button>
  );
}
