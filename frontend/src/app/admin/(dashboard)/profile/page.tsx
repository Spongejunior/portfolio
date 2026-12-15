import type { Metadata } from 'next';
import { ProfileEditor } from '@/components/admin/singletons';

export const metadata: Metadata = { title: 'Profile and links' };

export default function ProfilePage() {
  return <ProfileEditor />;
}
