import Link from 'next/link';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="shell py-10">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-2 text-muted">This page does not exist, or the project is no longer published.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/projects" className="btn btn-primary">
          View projects
        </Link>
        <Link href="/" className="btn">
          Go to the home page
        </Link>
      </div>
    </div>
  );
}
