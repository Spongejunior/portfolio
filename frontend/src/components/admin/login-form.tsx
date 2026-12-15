'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { adminApi, errorMessage } from '@/lib/admin-api';

const schema = z.object({
  email: z.string().trim().pipe(z.email('Enter a valid email address.')),
  password: z.string().min(1, 'Enter your password.'),
});
type Values = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  const submit = handleSubmit(async (values) => {
    try {
      await adminApi.post('/auth/login', values);
      router.replace('/admin');
    } catch (error) {
      setError('root', { message: errorMessage(error) });
    }
  });

  return (
    <form onSubmit={submit} noValidate method="post" className="mt-8 space-y-5">
      {(['email', 'password'] as const).map((name) => (
        <div key={name}>
          <label htmlFor={name} className="mb-1.5 block font-medium">
            {name === 'email' ? 'Email' : 'Password'}
          </label>
          <input
            id={name}
            type={name}
            autoComplete={name === 'email' ? 'username' : 'current-password'}
            aria-invalid={Boolean(errors[name])}
            aria-describedby={errors[name] ? `${name}-error` : undefined}
            className="field"
            {...register(name)}
          />
          {errors[name] && (
            <p id={`${name}-error`} className="mt-1.5 text-sm text-danger">
              {errors[name].message}
            </p>
          )}
        </div>
      ))}
      {errors.root && (
        <p role="alert" className="text-danger">
          {errors.root.message}
        </p>
      )}
      <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full">
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
