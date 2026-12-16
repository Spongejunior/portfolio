'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="shell py-10">
      <h1 className="text-3xl font-bold">This page could not load</h1>
      <p className="mt-2 text-muted">The content service may be starting up. Please try again in a minute.</p>
      <button type="button" className="btn btn-primary mt-5" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
