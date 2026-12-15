import { z } from 'zod';
import type { Asset } from '@/lib/types';

/** A stored file, or one chosen in the form and not uploaded until the form is saved. */
export type FileValue = { asset: Asset } | { file: File; preview: string };
export type GalleryValue = { key: string; caption: string; value: FileValue }[];

interface Base {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  /** Takes half the form width on larger screens. */
  half?: boolean;
}
export type Field = Base &
  (
    | { type: 'text' | 'textarea' | 'url' | 'email' | 'phone' | 'slug'; max: number; rows?: number }
    | { type: 'password'; min: number }
    | { type: 'list'; max: number; maxItems: number }
    | { type: 'number'; min: number; maxValue: number }
    | { type: 'date' | 'switch' | 'color' }
    | { type: 'select'; options: Record<string, string>; empty?: string }
    | { type: 'tags'; suggestions?: string }
    /** `idName` is the API property that receives the uploaded file's id. */
    | { type: 'file'; purpose: string; accept: 'image' | 'pdf' | 'both'; idName: string }
    | { type: 'gallery' }
  );

export interface FieldGroup {
  title?: string;
  fields: Field[];
}

export type FormValues = Record<string, unknown>;
export type SourceRecord = object;

const linesOf = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

function fieldSchema(field: Field): z.ZodType {
  const required = `${field.label} is required.`;
  switch (field.type) {
    case 'text':
    case 'textarea':
    case 'url':
    case 'email':
    case 'phone':
    case 'slug': {
      const tests: Record<string, [RegExp, string]> = {
        url: [/^https?:\/\/[^\s.]+\.\S+$/i, 'Enter the full link, starting with https://'],
        email: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address.'],
        phone: [/^\+[0-9][0-9 ]{6,19}$/, 'Use international format, such as +265 888 000 000.'],
        slug: [/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens only.'],
      };
      const rule = tests[field.type];
      return z
        .string()
        .trim()
        .max(field.max, `Keep this under ${field.max} characters.`)
        .refine((value) => !field.required || value !== '', required)
        .refine((value) => value === '' || !rule || rule[0].test(value), rule?.[1]);
    }
    case 'password':
      // Never trimmed: spaces are allowed in passwords.
      return z
        .string()
        .min(field.min, field.min > 1 ? `Use at least ${field.min} characters.` : required)
        .max(200, 'Keep this under 200 characters.');
    case 'list':
      return z
        .string()
        .refine((value) => !field.required || linesOf(value).length > 0, required)
        .refine((value) => linesOf(value).length <= field.maxItems, `Use at most ${field.maxItems} lines.`)
        .refine(
          (value) => linesOf(value).every((line) => line.length <= field.max),
          `Keep each line under ${field.max} characters.`,
        );
    case 'number':
      return z.string().superRefine((value, context) => {
        const fail = (message: string) => context.addIssue({ code: 'custom', message });
        if (value === '') {
          if (field.required) fail(required);
        } else if (!/^\d+$/.test(value) || Number(value) < field.min || Number(value) > field.maxValue) {
          fail(`Enter a number from ${field.min} to ${field.maxValue}.`);
        }
      });
    case 'date':
    case 'select':
      return z.string().refine((value) => !field.required || value !== '', required);
    case 'color':
      return z.string().regex(/^#[0-9a-f]{6}$/i, 'Use a hex colour, such as #1d4ed8.');
    case 'switch':
      return z.boolean();
    case 'tags':
      return z.array(z.string()).max(30, 'Use at most 30.');
    case 'gallery':
      return z.array(z.any()).max(20, 'Use at most 20 screenshots.');
    case 'file':
      return z.any();
  }
}

export const formSchema = (fields: Field[]) =>
  z.object(Object.fromEntries(fields.map((field) => [field.name, fieldSchema(field)])));

/** Converts an API record to form values. */
export function toFormValues(fields: Field[], record: SourceRecord | null): FormValues {
  const source = (record ?? {}) as Record<string, unknown>;
  return Object.fromEntries(
    fields.map((field) => {
      const value = source[field.name];
      switch (field.type) {
        case 'list':
          return [field.name, ((value as string[] | undefined) ?? []).join('\n')];
        case 'date':
          return [field.name, typeof value === 'string' ? value.slice(0, 10) : ''];
        case 'switch':
          return [field.name, value ?? false];
        case 'tags':
          return [field.name, ((value as { name: string }[] | undefined) ?? []).map(({ name }) => name)];
        case 'file':
          return [field.name, value ? { asset: value } : null];
        case 'gallery':
          return [
            field.name,
            ((value as { id: string; caption: string | null; asset: Asset }[] | undefined) ?? []).map((image) => ({
              key: image.id,
              caption: image.caption ?? '',
              value: { asset: image.asset },
            })),
          ];
        case 'color':
          return [field.name, value ?? '#1d4ed8'];
        default:
          return [field.name, value === null || value === undefined ? '' : String(value)];
      }
    }),
  );
}

/** Converts form values to an API request, uploading newly chosen files on the way. */
export async function toPayload(
  fields: Field[],
  values: FormValues,
  upload: (value: FileValue, purpose: string) => Promise<string>,
): Promise<Record<string, unknown>> {
  const payload: Record<string, unknown> = {};
  for (const field of fields) {
    const value = values[field.name];
    switch (field.type) {
      case 'list':
        payload[field.name] = linesOf(value as string);
        break;
      case 'number':
        payload[field.name] = value === '' ? null : Number(value);
        break;
      case 'select':
        payload[field.name] = value === '' ? null : value;
        break;
      case 'slug':
        // Left empty, the server derives it from the title.
        if (value !== '') payload[field.name] = value;
        break;
      case 'file':
        payload[field.idName] = value ? await upload(value as FileValue, field.purpose) : null;
        break;
      case 'gallery': {
        const images = [];
        for (const item of value as GalleryValue) {
          images.push({ assetId: await upload(item.value, 'PROJECT_SCREENSHOT'), caption: item.caption });
        }
        payload[field.name] = images;
        break;
      }
      default:
        payload[field.name] = value;
    }
  }
  return payload;
}
