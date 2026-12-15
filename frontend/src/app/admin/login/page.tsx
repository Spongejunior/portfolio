import type { Metadata } from 'next';
import Link from 'next/link';
import { LoginForm } from '@/components/admin/login-form';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-12">
      <h1 className="text-3xl font-bold">Sign in</h1>
      <p className="mt-2 text-muted">This area is for the site owner.</p>
      <LoginForm />
      <Link href="/" className="link mt-6 self-start">
        Back to the portfolio
      </Link>
    </main>
  );
}
