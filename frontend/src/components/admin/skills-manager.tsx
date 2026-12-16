'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { SKILL_ICONS } from '@/components/icons';
import { adminApi, errorMessage } from '@/lib/admin-api';
import { PROFICIENCY_LABELS, type SkillCategory } from '@/lib/types';
import { LoadState, Modal, PageTitle, useFeedback } from './feedback';
import type { FieldGroup } from './fields';
import { RecordForm } from './record-form';
import { ReorderButton } from './reorder';
import { useLoad } from './use-load';

const ICONS = Object.fromEntries(Object.entries(SKILL_ICONS).map(([key, { label }]) => [key, label]));

const CATEGORY_FIELDS: FieldGroup[] = [
  {
    fields: [
      { type: 'text', name: 'name', label: 'Category name', max: 80, required: true },
      { type: 'select', name: 'icon', label: 'Icon', options: ICONS, required: true },
    ],
  },
];

interface Editing {
  kind: 'skill' | 'category';
  id?: string;
  record: object;
}

export function SkillsManager() {
  const feedback = useFeedback();
  const { data, error, reload } = useLoad<SkillCategory[]>('/skills');
  const [editing, setEditing] = useState<Editing | null>(null);
  if (!data) return <LoadState error={error} retry={reload} />;

  const skillFields: FieldGroup[] = [
    {
      fields: [
        { type: 'text', name: 'name', label: 'Skill', max: 80, required: true },
        { type: 'select', name: 'categoryId', label: 'Category', options: Object.fromEntries(data.map(({ id, name }) => [id, name])), required: true },
        { type: 'select', name: 'proficiency', label: 'Proficiency', options: PROFICIENCY_LABELS, empty: 'Not shown' },
      ],
    },
  ];
  const pathFor = (kind: Editing['kind']) => (kind === 'skill' ? '/skills' : '/skill-categories');

  const save = async (payload: Record<string, unknown>) => {
    const { kind, id } = editing!;
    if (id) await adminApi.patch(`${pathFor(kind)}/${id}`, payload);
    else await adminApi.post(pathFor(kind), payload);
    feedback.success('Saved.');
    setEditing(null);
    await reload();
  };

  const remove = async (kind: Editing['kind'], id: string, name: string, text: string) => {
    if (!(await feedback.confirm({ title: `Delete ${name}?`, text, action: 'Delete' }))) return;
    try {
      await adminApi.delete(`${pathFor(kind)}/${id}`);
      feedback.success('Deleted.');
      await reload();
    } catch (reason) {
      feedback.error(errorMessage(reason));
    }
  };

  return (
    <>
      <PageTitle title="Skills">
        <ReorderButton
          label="Order categories"
          path="/skill-categories/reorder"
          load={async () => data.map(({ id, name }) => ({ id, label: name }))}
          onSaved={reload}
        />
        <button type="button" className="btn btn-primary" onClick={() => setEditing({ kind: 'category', record: { icon: 'wrench' } })}>
          <Plus className="size-4" aria-hidden /> Add category
        </button>
      </PageTitle>
      {data.length === 0 && <p className="text-muted">Add a category first, then add skills to it.</p>}
      <div className="space-y-5">
        {data.map((category) => (
          <section key={category.id} aria-label={category.name} className="rounded-lg border border-line bg-panel">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
              <h2 className="text-lg font-bold">{category.name}</h2>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" className="btn" onClick={() => setEditing({ kind: 'skill', record: { categoryId: category.id } })}>
                  <Plus className="size-4" aria-hidden /> Add skill
                </button>
                {category.skills.length > 1 && (
                  <ReorderButton
                    label="Order skills"
                    path="/skills/reorder"
                    load={async () => category.skills.map(({ id, name }) => ({ id, label: name }))}
                    onSaved={reload}
                  />
                )}
                <button type="button" aria-label={`Edit category ${category.name}`} className="p-2.5 text-muted hover:text-accent" onClick={() => setEditing({ kind: 'category', id: category.id, record: category })}>
                  <Pencil className="size-4.5" aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label={`Delete category ${category.name}`}
                  className="p-2.5 text-muted hover:text-danger"
                  onClick={() =>
                    remove('category', category.id, category.name, `The category and its ${category.skills.length} skills will be permanently deleted.`)
                  }
                >
                  <Trash2 className="size-4.5" aria-hidden />
                </button>
              </div>
            </div>
            <ul className="grid gap-x-6 px-4 py-2 sm:grid-cols-2">
              {category.skills.map((skill) => (
                <li key={skill.id} className="flex items-center gap-1 py-0.5">
                  <span className="min-w-0 flex-1">
                    {skill.name}
                    {skill.proficiency && <span className="ml-2 text-sm text-muted">{PROFICIENCY_LABELS[skill.proficiency]}</span>}
                  </span>
                  <button type="button" aria-label={`Edit ${skill.name}`} className="p-2 text-muted hover:text-accent" onClick={() => setEditing({ kind: 'skill', id: skill.id, record: skill })}>
                    <Pencil className="size-4" aria-hidden />
                  </button>
                  <button type="button" aria-label={`Delete ${skill.name}`} className="p-2 text-muted hover:text-danger" onClick={() => remove('skill', skill.id, skill.name, 'This skill will be permanently deleted.')}>
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </li>
              ))}
              {category.skills.length === 0 && <li className="py-2 text-muted">No skills here yet.</li>}
            </ul>
          </section>
        ))}
      </div>
      <Modal open={editing !== null} onClose={() => setEditing(null)} title={`${editing?.id ? 'Edit' : 'Add'} ${editing?.kind ?? ''}`}>
        {editing && (
          <RecordForm
            groups={editing.kind === 'skill' ? skillFields : CATEGORY_FIELDS}
            record={editing.record}
            submitLabel="Save"
            onSave={save}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
    </>
  );
}
