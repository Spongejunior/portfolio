'use client';

import { ArrowDown, ArrowUp } from 'lucide-react';
import { useState } from 'react';
import { adminApi, errorMessage } from '@/lib/admin-api';
import { Modal, useFeedback } from './feedback';

export interface OrderItem {
  id: string;
  label: string;
}

/** Button that opens a list whose order can be changed and saved. */
export function ReorderButton({
  label = 'Change order',
  path,
  load,
  onSaved,
}: {
  label?: string;
  path: string;
  load: () => Promise<OrderItem[]>;
  onSaved: () => void;
}) {
  const feedback = useFeedback();
  const [items, setItems] = useState<OrderItem[] | null>(null);
  const [saving, setSaving] = useState(false);

  const open = async () => {
    try {
      setItems(await load());
    } catch (error) {
      feedback.error(errorMessage(error));
    }
  };
  const move = (from: number, to: number) => {
    const next = [...items!];
    next.splice(to, 0, ...next.splice(from, 1));
    setItems(next);
  };
  const save = async () => {
    setSaving(true);
    try {
      await adminApi.patch(path, { ids: items!.map(({ id }) => id) });
      feedback.success('Order saved.');
      setItems(null);
      onSaved();
    } catch (error) {
      feedback.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <button type="button" className="btn" onClick={open}>
        {label}
      </button>
      <Modal open={items !== null} onClose={() => setItems(null)} title={label}>
        <ol className="divide-y divide-line border-y border-line">
          {items?.map((item, index) => (
            <li key={item.id} className="flex items-center gap-2 py-1">
              <span className="flex-1">{item.label}</span>
              <button type="button" className="p-2.5 disabled:opacity-30" disabled={index === 0} aria-label={`Move ${item.label} up`} onClick={() => move(index, index - 1)}>
                <ArrowUp className="size-4" aria-hidden />
              </button>
              <button type="button" className="p-2.5 disabled:opacity-30" disabled={index === items.length - 1} aria-label={`Move ${item.label} down`} onClick={() => move(index, index + 1)}>
                <ArrowDown className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ol>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" className="btn" onClick={() => setItems(null)}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" disabled={saving} onClick={save}>
            Save order
          </button>
        </div>
      </Modal>
    </>
  );
}
