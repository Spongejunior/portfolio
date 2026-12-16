'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { onContentChange } from '@/lib/content-channel';

/** Reloads the content of an open public page when the admin saves a change in another tab. */
export function LiveRefresh() {
  const router = useRouter();
  useEffect(() => onContentChange(() => router.refresh()), [router]);
  return null;
}
