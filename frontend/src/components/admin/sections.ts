import { formatRange } from '@/lib/format';
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  type Certification,
  type Education,
  type Experience,
  type Project,
  type Research,
} from '@/lib/types';
import type { Field, FieldGroup } from './fields';

interface Column<T> {
  label: string;
  value: (record: T) => string;
}
export interface Section<T = never> {
  title: string;
  singular: string;
  groups: FieldGroup[];
  name: (record: T) => string;
  columns: Column<T>[];
  publicUrl?: (record: T) => string | null;
}

const define = <T,>(section: Section<T>) => section as unknown as Section<{ id: string }>;
const text = (name: string, label: string, max: number, extra: Partial<Field> = {}) =>
  ({ type: 'text', name, label, max, ...extra }) as Field;

const responsibilities: Field = {
  type: 'list',
  name: 'responsibilities',
  label: 'Responsibilities',
  hint: 'One per line.',
  max: 400,
  maxItems: 20,
};

/** Sections that share the same list and edit screens. Keys are both the URL and the API path. */
export const SECTIONS: Record<string, Section<{ id: string }>> = {
  projects: define<Project>({
    title: 'Projects',
    singular: 'project',
    name: (project) => project.title,
    publicUrl: (project) => (project.publishState === 'PUBLISHED' ? `/projects/${project.slug}` : null),
    columns: [
      { label: 'Category', value: (project) => CATEGORY_LABELS[project.category] },
      { label: 'Visibility', value: (project) => (project.publishState === 'PUBLISHED' ? 'Published' : 'Draft') },
      { label: 'Featured', value: (project) => (project.featured ? 'Yes' : 'No') },
    ],
    groups: [
      {
        title: 'Basics',
        fields: [
          text('title', 'Title', 160, { required: true }),
          { type: 'textarea', name: 'shortDescription', label: 'Short description', hint: 'Shown on the project cards (home page and Projects page) and at the top of the project page.', max: 300, rows: 2, required: true },
          { type: 'textarea', name: 'description', label: 'Full description', hint: 'Shown under Overview on the project page only. Leave a blank line between paragraphs.', max: 10_000, rows: 7, required: true },
          { type: 'select', name: 'category', label: 'Category', options: CATEGORY_LABELS, empty: 'Choose a category', required: true, half: true },
          { type: 'select', name: 'status', label: 'Project status', options: STATUS_LABELS, empty: 'Not shown', half: true },
        ],
      },
      {
        title: 'Links',
        fields: [
          { type: 'url', name: 'demoUrl', label: 'Live demo link', hint: 'The address of the running system. The button is hidden when empty.', max: 500 },
          { type: 'url', name: 'githubUrl', label: 'GitHub repository link', max: 500, half: true },
          { type: 'url', name: 'docsUrl', label: 'Documentation link', max: 500, half: true },
        ],
      },
      {
        title: 'Images',
        fields: [
          { type: 'file', name: 'thumbnail', idName: 'thumbnailId', label: 'Thumbnail', purpose: 'PROJECT_THUMBNAIL', accept: 'image' },
          { type: 'gallery', name: 'images', label: 'Screenshots' },
        ],
      },
      {
        title: 'Details',
        fields: [
          { type: 'tags', name: 'technologies', label: 'Technologies', hint: 'Press Enter after each one.', suggestions: '/technologies' },
          text('role', 'Your role', 120, { half: true, hint: 'Role, organization, period and date appear on the project page.' }),
          text('organization', 'Organization', 160, { half: true }),
          text('period', 'Period', 60, { half: true, hint: 'For example 2025–2026.' }),
          { type: 'date', name: 'projectDate', label: 'Project date', half: true, hint: 'For example, the completion date.' },
          { type: 'list', name: 'objectives', label: 'Objectives', hint: 'One per line.', max: 400, maxItems: 30 },
          { type: 'list', name: 'features', label: 'Key features', hint: 'One per line.', max: 400, maxItems: 30 },
          { type: 'textarea', name: 'implementation', label: 'Implementation details', max: 10_000, rows: 5 },
        ],
      },
      {
        title: 'Publishing',
        fields: [
          { type: 'select', name: 'publishState', label: 'Visibility', options: { DRAFT: 'Draft (only you can see it)', PUBLISHED: 'Published' }, required: true, half: true },
          { type: 'slug', name: 'slug', label: 'Web address name', hint: 'Created from the title when empty. Changing it breaks old links.', max: 100, half: true },
          { type: 'switch', name: 'featured', label: 'Feature on the home page' },
        ],
      },
    ],
  }),
  experience: define<Experience>({
    title: 'Experience',
    singular: 'experience record',
    name: (item) => item.title,
    columns: [
      { label: 'Organization', value: (item) => item.organization },
      { label: 'Period', value: (item) => formatRange(item.startDate, item.endDate) },
    ],
    groups: [
      {
        fields: [
          text('title', 'Job title', 160, { required: true }),
          text('organization', 'Organization', 160, { required: true, half: true }),
          text('department', 'Department', 160, { half: true }),
          { type: 'date', name: 'startDate', label: 'Start date', required: true, half: true },
          { type: 'date', name: 'endDate', label: 'End date', hint: 'Leave empty for a current role.', half: true },
          text('location', 'Location', 120),
          { type: 'textarea', name: 'description', label: 'Description', max: 3000 },
          responsibilities,
        ],
      },
    ],
  }),
  research: define<Research>({
    title: 'Research',
    singular: 'research record',
    name: (item) => item.title,
    columns: [
      { label: 'Role', value: (item) => item.role },
      { label: 'Level', value: (item) => item.level ?? '' },
    ],
    groups: [
      {
        fields: [
          { type: 'textarea', name: 'title', label: 'Research title', max: 400, rows: 2, required: true },
          text('role', 'Your role', 120, { required: true, half: true }),
          text('level', 'Level', 80, { half: true, hint: 'For example PhD Research.' }),
          text('period', 'Period', 60),
          { type: 'textarea', name: 'description', label: 'Description', max: 5000 },
          responsibilities,
          { type: 'url', name: 'url', label: 'Link to the publication', max: 500 },
        ],
      },
    ],
  }),
  education: define<Education>({
    title: 'Education',
    singular: 'qualification',
    name: (item) => item.qualification,
    columns: [
      { label: 'Institution', value: (item) => item.institution },
      { label: 'Years', value: (item) => `${item.startYear}–${item.endYear ?? ''}` },
    ],
    groups: [
      {
        fields: [
          text('qualification', 'Qualification', 200, { required: true }),
          text('institution', 'Institution', 200, { required: true, half: true }),
          text('location', 'Location', 120, { half: true }),
          { type: 'number', name: 'startYear', label: 'Start year', min: 1950, maxValue: 2100, required: true, half: true },
          { type: 'number', name: 'endYear', label: 'End year', min: 1950, maxValue: 2100, half: true },
          text('note', 'Note', 200, { hint: 'For example "Pending graduation, 21 January 2027". Update this once you graduate.' }),
          { type: 'textarea', name: 'description', label: 'Description', max: 3000 },
        ],
      },
    ],
  }),
  certifications: define<Certification>({
    title: 'Certifications',
    singular: 'certification',
    name: (item) => item.title,
    columns: [
      { label: 'Issuer', value: (item) => item.issuer ?? '' },
      { label: 'File', value: (item) => (item.asset ? 'Uploaded' : 'None') },
    ],
    groups: [
      {
        fields: [
          text('title', 'Title', 200, { required: true }),
          text('issuer', 'Issuer', 160, { half: true }),
          { type: 'date', name: 'issueDate', label: 'Issue date', half: true },
          { type: 'file', name: 'asset', idName: 'assetId', label: 'Certificate', purpose: 'CERTIFICATE', accept: 'both' },
          { type: 'url', name: 'credentialUrl', label: 'Verification link', max: 500 },
          { type: 'textarea', name: 'description', label: 'Description', max: 2000 },
        ],
      },
    ],
  }),
};
