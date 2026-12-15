import Link from 'next/link';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <div className="shell py-28">
      <h1 className="text-4xl font-extrabold">Page not found</h1>
      <p className="mt-3 text-lg text-muted">This page does not exist, or the project is no longer published.</p>
      <div className="mt-7 flex flex-wrap gap-3">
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
