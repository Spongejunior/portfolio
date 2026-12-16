'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const singleLine = (label: string, max: number) =>
  z.string().trim().min(1, `Enter ${label}.`).max(max, `Keep this under ${max} characters.`);

const schema = z.object({
  name: singleLine('your name', 100),
  email: z.string().trim().pipe(z.email('Enter a valid email address, such as name@example.com.')),
  subject: singleLine('a subject', 150),
  message: z
    .string()
    .trim()
    .min(10, 'Write at least 10 characters.')
    .max(5000, 'Keep your message under 5,000 characters.'),
  companyWebsite: z.string(),
});
type Values = z.infer<typeof schema>;

export function ContactForm() {
  const shownAt = useRef(0);
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', subject: '', message: '', companyWebsite: '' },
  });

  useEffect(() => {
    shownAt.current = Date.now();
  }, [sent]);

  const submit = handleSubmit(async (values) => {
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, elapsedMs: Date.now() - shownAt.current }),
      });
      if (response.ok) {
        reset();
        setSent(true);
        return;
      }
      const body = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
      setError('root', {
        message:
          response.status === 429
            ? 'You have sent several messages already. Please try again in an hour, or use email or phone.'
            : response.status < 500 && body?.message
              ? [body.message].flat().join(' ')
              : 'Your message could not be sent. Please try again, or use email or phone.',
      });
    } catch {
      setError('root', { message: 'You appear to be offline. Check your connection and try again.' });
    }
  });

  if (sent) {
    return (
      <div role="status" className="rounded-lg border border-line bg-panel p-5">
        <p className="text-lg font-semibold">Message sent. Thank you.</p>
        <p className="mt-1 text-muted">A reply will go to the email address you gave.</p>
        <button type="button" className="btn mt-4" onClick={() => setSent(false)}>
          Send another message
        </button>
      </div>
    );
  }

  const control = (name: keyof Values, label: string, props: { type?: string; autoComplete?: string; rows?: number }) => {
    const error = errors[name]?.message;
    const shared = {
      id: `contact-${name}`,
      'aria-invalid': Boolean(error),
      'aria-describedby': error ? `contact-${name}-error` : undefined,
      ...register(name),
    };
    return (
      <div>
        <label htmlFor={shared.id} className="mb-1 block text-[0.9375rem] font-medium">
          {label}
        </label>
        {props.rows ? <textarea {...shared} rows={props.rows} className="field" /> : <input {...shared} {...props} className="field" />}
        {error && (
          <p id={`contact-${name}-error`} className="mt-1.5 text-sm text-danger">
            {error}
          </p>
        )}
      </div>
    );
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-lg border border-line bg-panel p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {control('name', 'Name', { autoComplete: 'name' })}
        {control('email', 'Email', { type: 'email', autoComplete: 'email' })}
      </div>
      {control('subject', 'Subject', {})}
      {control('message', 'Message', { rows: 5 })}
      <div className="absolute -left-[9999px]" aria-hidden>
        <label>
          Leave this empty
          <input tabIndex={-1} autoComplete="off" {...register('companyWebsite')} />
        </label>
      </div>
      {errors.root && (
        <p role="alert" className="text-danger">
          {errors.root.message}
        </p>
      )}
      <button type="submit" disabled={isSubmitting} className="btn btn-primary">
        {isSubmitting ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
