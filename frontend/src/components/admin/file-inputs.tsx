'use client';

import { ArrowDown, ArrowUp, FileText, Trash2, Upload } from 'lucide-react';
import { useId, useState } from 'react';
import type { FileValue, GalleryValue } from './fields';

const MB = 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const ACCEPT = {
  image: { types: IMAGE_TYPES, label: 'JPG, PNG, WebP or AVIF, up to 5 MB' },
  pdf: { types: ['application/pdf'], label: 'PDF, up to 10 MB' },
  both: { types: [...IMAGE_TYPES, 'application/pdf'], label: 'Image up to 5 MB, or PDF up to 10 MB' },
};

function check(file: File, accept: keyof typeof ACCEPT): string | null {
  if (!ACCEPT[accept].types.includes(file.type)) return `${file.name}: choose a ${ACCEPT[accept].label}.`;
  const limit = file.type === 'application/pdf' ? 10 : 5;
  return file.size > limit * MB ? `${file.name} is larger than ${limit} MB.` : null;
}

const choose = (file: File): FileValue => ({ file, preview: URL.createObjectURL(file) });

function Preview({ value }: { value: FileValue }) {
  const [url, name, type] =
    'file' in value
      ? [value.preview, value.file.name, value.file.type]
      : [value.asset.url, value.asset.originalName, value.asset.mimeType];
  return (
    <div className="flex min-w-0 items-center gap-3">
      {type.startsWith('image/') ? (
        // eslint-disable-next-line @next/next/no-img-element -- local previews cannot be optimised
        <img src={url} alt="" className="h-20 w-28 shrink-0 rounded border border-line bg-page object-contain" />
      ) : (
        <FileText className="size-9 shrink-0 text-accent" aria-hidden />
      )}
      <div className="min-w-0">
        <a href={url} target="_blank" rel="noreferrer" className="link block truncate">
          {name}
        </a>
        {'file' in value && <p className="text-sm text-muted">Uploads when you save</p>}
      </div>
    </div>
  );
}

function Picker({
  id,
  accept,
  label,
  multiple = false,
  onFiles,
}: {
  id: string;
  accept: keyof typeof ACCEPT;
  label: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
}) {
  const [problem, setProblem] = useState<string | null>(null);
  return (
    <div>
      <label
        htmlFor={id}
        className="btn cursor-pointer focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-accent"
      >
        <Upload className="size-4" aria-hidden /> {label}
        <input
          id={id}
          type="file"
          multiple={multiple}
          accept={ACCEPT[accept].types.join(',')}
          className="sr-only"
          onChange={(event) => {
            const files = [...(event.target.files ?? [])];
            event.target.value = '';
            const problems = files.map((file) => check(file, accept)).filter(Boolean);
            setProblem(problems.join(' ') || null);
            const good = files.filter((file) => !check(file, accept));
            if (good.length) onFiles(good);
          }}
        />
      </label>
      <p className="mt-1.5 text-sm text-muted">{ACCEPT[accept].label}</p>
      {problem && (
        <p role="alert" className="mt-1 text-sm text-danger">
          {problem}
        </p>
      )}
    </div>
  );
}

export function FileInput({
  value,
  accept,
  label,
  onChange,
}: {
  value: FileValue | null;
  accept: keyof typeof ACCEPT;
  label: string;
  onChange: (value: FileValue | null) => void;
}) {
  const id = useId();
  return (
    <div className="space-y-3">
      {value && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-line p-3">
          <Preview value={value} />
          <button type="button" className="p-2 text-muted hover:text-danger" aria-label={`Remove ${label}`} onClick={() => onChange(null)}>
            <Trash2 className="size-5" aria-hidden />
          </button>
        </div>
      )}
      <Picker
        id={id}
        accept={accept}
        label={value ? 'Choose a different file' : 'Choose a file'}
        onFiles={([file]) => file && onChange(choose(file))}
      />
    </div>
  );
}

export function GalleryInput({ value, onChange }: { value: GalleryValue; onChange: (value: GalleryValue) => void }) {
  const id = useId();
  const move = (from: number, to: number) => {
    const next = [...value];
    next.splice(to, 0, ...next.splice(from, 1));
    onChange(next);
  };
  return (
    <div className="space-y-3">
      <ul className="space-y-3">
        {value.map((item, index) => (
          <li key={item.key} className="rounded-lg border border-line p-3">
            <div className="flex items-center justify-between gap-2">
              <Preview value={item.value} />
              <div className="flex shrink-0">
                <button type="button" className="p-2 disabled:opacity-30" aria-label={`Move screenshot ${index + 1} up`} disabled={index === 0} onClick={() => move(index, index - 1)}>
                  <ArrowUp className="size-4" aria-hidden />
                </button>
                <button type="button" className="p-2 disabled:opacity-30" aria-label={`Move screenshot ${index + 1} down`} disabled={index === value.length - 1} onClick={() => move(index, index + 1)}>
                  <ArrowDown className="size-4" aria-hidden />
                </button>
                <button type="button" className="p-2 hover:text-danger" aria-label={`Remove screenshot ${index + 1}`} onClick={() => onChange(value.filter((other) => other !== item))}>
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
            </div>
            <input
              className="field mt-3"
              aria-label={`Caption for screenshot ${index + 1}`}
              placeholder="Caption (optional)"
              maxLength={200}
              value={item.caption}
              onChange={(event) =>
                onChange(value.map((other) => (other === item ? { ...item, caption: event.target.value } : other)))
              }
            />
          </li>
        ))}
      </ul>
      <Picker
        id={id}
        accept="image"
        label="Add screenshots"
        multiple
        onFiles={(files) =>
          onChange([...value, ...files.map((file) => ({ key: crypto.randomUUID(), caption: '', value: choose(file) }))])
        }
      />
    </div>
  );
}
