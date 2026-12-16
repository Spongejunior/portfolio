'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { adminApi, errorMessage } from '@/lib/admin-api';
import { useFeedback } from './feedback';
import { formSchema, toFormValues, toPayload, type Field, type FieldGroup, type FileValue, type FormValues, type GalleryValue, type SourceRecord } from './fields';
import { FileInput, GalleryInput } from './file-inputs';
import { useLoad } from './use-load';

function TagsInput({ id, value, suggestionsPath, onChange }: { id: string; value: string[]; suggestionsPath?: string; onChange: (value: string[]) => void }) {
  const [draft, setDraft] = useState('');
  const { data: known } = useLoad<{ name: string }[]>(suggestionsPath ?? null);
  const add = () => {
    const names = draft.split(',').map((name) => name.trim().slice(0, 60)).filter(Boolean);
    const fresh = names.filter((name) => !value.some((other) => other.toLowerCase() === name.toLowerCase()));
    if (fresh.length) onChange([...value, ...new Set(fresh)]);
    setDraft('');
  };
  return (
    <div>
      {value.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2">
          {value.map((name) => (
            <li key={name} className="inline-flex items-center rounded-md border border-line bg-page pl-2.5">
              {name}
              <button type="button" aria-label={`Remove ${name}`} className="p-2 text-muted hover:text-danger" onClick={() => onChange(value.filter((other) => other !== name))}>
                <X className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <input
          id={id}
          list={`${id}-known`}
          className="field"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={add}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            add();
          }}
        />
        <button type="button" className="btn" onClick={add}>
          Add
        </button>
      </div>
      <datalist id={`${id}-known`}>{known?.map(({ name }) => <option key={name} value={name} />)}</datalist>
    </div>
  );
}

/** A form built from field definitions. Chosen files upload when the form is saved. */
export function RecordForm({
  groups,
  record,
  submitLabel = 'Save changes',
  onSave,
  onCancel,
}: {
  groups: FieldGroup[];
  record: SourceRecord | null;
  submitLabel?: string;
  onSave: (payload: Record<string, unknown>) => Promise<SourceRecord | void>;
  onCancel?: () => void;
}) {
  const feedback = useFeedback();
  const fields = useMemo(() => groups.flatMap((group) => group.fields), [groups]);
  // Remembers finished uploads, so retrying a failed save does not upload them twice.
  const uploaded = useRef(new Map<File, string>());
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema(fields)) as never,
    defaultValues: toFormValues(fields, record),
  });

  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  const upload = async (value: FileValue, purpose: string) => {
    if ('asset' in value) return value.asset.id;
    const known = uploaded.current.get(value.file);
    if (known) return known;
    const { id } = await adminApi.upload(value.file, purpose);
    uploaded.current.set(value.file, id);
    return id;
  };

  const submit = handleSubmit(
    async (values) => {
      try {
        const saved = await onSave(await toPayload(fields, values, upload));
        if (saved) reset(toFormValues(fields, saved));
      } catch (error) {
        feedback.error(errorMessage(error));
      }
    },
    () => feedback.error('Some fields need attention.'),
  );

  const renderControl = (field: Field, id: string) => {
    const error = errors[field.name];
    const shared = {
      id,
      'aria-invalid': Boolean(error),
      'aria-describedby': [field.hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined,
    };
    switch (field.type) {
      case 'textarea':
      case 'list':
        return <textarea {...shared} {...register(field.name)} rows={field.type === 'textarea' ? (field.rows ?? 4) : 5} className="field" />;
      case 'select':
        return (
          <select {...shared} {...register(field.name)} className="field">
            {field.empty && <option value="">{field.empty}</option>}
            {Object.entries(field.options).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        );
      case 'switch':
        return <input {...shared} {...register(field.name)} type="checkbox" className="size-5 accent-accent" />;
      case 'color':
        return (
          <Controller
            control={control}
            name={field.name}
            render={({ field: { value, onChange } }) => (
              <div className="flex gap-2">
                <input type="color" aria-label={`${field.label} picker`} value={/^#[0-9a-f]{6}$/i.test(String(value)) ? String(value) : '#000000'} onChange={onChange} className="h-11 w-14 rounded-lg border border-line bg-panel p-1" />
                <input {...shared} value={String(value)} onChange={onChange} className="field" />
              </div>
            )}
          />
        );
      case 'tags':
        return (
          <Controller
            control={control}
            name={field.name}
            render={({ field: { value, onChange } }) => (
              <TagsInput id={id} value={value as string[]} suggestionsPath={field.suggestions} onChange={onChange} />
            )}
          />
        );
      case 'file':
        return (
          <Controller
            control={control}
            name={field.name}
            render={({ field: { value, onChange } }) => (
              <FileInput value={value as FileValue | null} accept={field.accept} label={field.label} onChange={onChange} />
            )}
          />
        );
      case 'gallery':
        return (
          <Controller
            control={control}
            name={field.name}
            render={({ field: { value, onChange } }) => <GalleryInput value={value as GalleryValue} onChange={onChange} />}
          />
        );
      default: {
        const type = { text: 'text', slug: 'text', url: 'url', email: 'email', phone: 'tel', date: 'date', number: 'text', password: 'password' }[field.type];
        return <input {...shared} {...register(field.name)} type={type} autoComplete={field.type === 'password' ? (field.min > 1 ? 'new-password' : 'current-password') : undefined} inputMode={field.type === 'number' ? 'numeric' : undefined} className="field" />;
      }
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {groups.map((group, index) => (
        <fieldset key={group.title ?? index} className="grid min-w-0 gap-x-5 gap-y-5 sm:grid-cols-2">
          {group.title && <legend className="mb-4 text-lg font-bold">{group.title}</legend>}
          {group.fields.map((field) => {
            const id = `field-${field.name}`;
            const error = errors[field.name]?.message;
            const isGroup = field.type === 'file' || field.type === 'gallery';
            const label = (
              <>
                {field.label}
                {!field.required && !['switch', 'color'].includes(field.type) && (
                  <span className="font-normal text-muted"> (optional)</span>
                )}
              </>
            );
            return (
              <div
                key={field.name}
                role={isGroup ? 'group' : undefined}
                aria-labelledby={isGroup ? `${id}-label` : undefined}
                className={`min-w-0 ${field.half ? '' : 'sm:col-span-2'} ${field.type === 'switch' ? 'flex flex-row-reverse flex-wrap items-center justify-end gap-x-3' : ''}`}
              >
                {isGroup ? (
                  <p id={`${id}-label`} className="mb-1.5 font-medium">
                    {label}
                  </p>
                ) : (
                  <label htmlFor={id} className={`font-medium ${field.type === 'switch' ? '' : 'mb-1.5 block'}`}>
                    {label}
                  </label>
                )}
                {renderControl(field, id)}
                {field.hint && (
                  <p id={`${id}-hint`} className={`text-sm text-muted ${field.type === 'switch' ? 'order-first w-full' : 'mt-1.5'}`}>
                    {field.hint}
                  </p>
                )}
                {error && (
                  <p id={`${id}-error`} className="mt-1.5 text-sm text-danger">
                    {String(error)}
                  </p>
                )}
              </div>
            );
          })}
        </fieldset>
      ))}
      <div className="flex flex-wrap gap-3 border-t border-line pt-5">
        <button type="submit" disabled={isSubmitting} className="btn btn-primary">
          {isSubmitting ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
