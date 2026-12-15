'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="shell py-28">
      <h1 className="text-4xl font-extrabold">This page could not load</h1>
      <p className="mt-3 text-lg text-muted">The content service may be starting up. Please try again in a minute.</p>
      <button type="button" className="btn btn-primary mt-7" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
