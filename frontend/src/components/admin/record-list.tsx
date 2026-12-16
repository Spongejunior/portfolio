'use client';

import { ExternalLink, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { adminApi, errorMessage } from '@/lib/admin-api';
import type { Page } from '@/lib/types';
import { LoadState, PageTitle, useFeedback } from './feedback';
import { Pagination } from './pagination';
import { ReorderButton } from './reorder';
import { SECTIONS } from './sections';
import { useLoad } from './use-load';

export function useDebounced<T>(value: T, delay = 300): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}

export function RecordList({ section }: { section: string }) {
  const config = SECTIONS[section]!;
  const feedback = useFeedback();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const query = new URLSearchParams({ page: String(page), limit: '10', search: useDebounced(search) });
  const { data, error, reload } = useLoad<Page<{ id: string }>>(`/${section}?${query}`);

  const remove = async (record: { id: string }) => {
    const confirmed = await feedback.confirm({
      title: `Delete this ${config.singular}?`,
      text: `"${config.name(record as never)}" and any files attached to it will be permanently deleted.`,
      action: 'Delete',
    });
    if (!confirmed) return;
    try {
      await adminApi.delete(`/${section}/${record.id}`);
      feedback.success('Deleted.');
      // Deleting the last row of a page would leave an empty page behind.
      if (data?.data.length === 1 && page > 1) setPage(page - 1);
      else await reload();
    } catch (reason) {
      feedback.error(errorMessage(reason));
    }
  };

  return (
    <>
      <PageTitle title={config.title}>
        <ReorderButton
          path={`/${section}/reorder`}
          load={async () =>
            (await adminApi.all<{ id: string }>(`/${section}`)).map((record) => ({
              id: record.id,
              label: config.name(record as never),
            }))
          }
          onSaved={reload}
        />
        <Link href={`/admin/${section}/new`} className="btn btn-primary">
          <Plus className="size-4" aria-hidden /> Add {config.singular}
        </Link>
      </PageTitle>
      <label className="relative mb-4 block max-w-sm">
        <span className="sr-only">Search {config.title.toLowerCase()}</span>
        <Search className="pointer-events-none absolute inset-y-0 left-3 my-auto size-4 text-muted" aria-hidden />
        <input
          type="search"
          className="field pl-9"
          placeholder="Search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
        />
      </label>
      {!data || error ? (
        <LoadState error={error} retry={reload} />
      ) : data.data.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line p-6 text-center text-muted">
          {search ? 'Nothing matches your search.' : `No ${config.title.toLowerCase()} yet.`}
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-line bg-panel">
            <table className="w-full text-left">
              <thead className="border-b border-line text-sm text-muted">
                <tr>
                  <th scope="col" className="px-4 py-2 font-medium">
                    Name
                  </th>
                  {config.columns.map(({ label }) => (
                    <th key={label} scope="col" className="hidden px-4 py-2 font-medium md:table-cell">
                      {label}
                    </th>
                  ))}
                  <th scope="col" className="px-4 py-2">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.data.map((record) => {
                  const name = config.name(record as never);
                  const publicUrl = config.publicUrl?.(record as never);
                  return (
                    <tr key={record.id}>
                      <td className="px-4 py-2">
                        <Link href={`/admin/${section}/${record.id}`} className="font-semibold hover:text-accent">
                          {name}
                        </Link>
                        <p className="mt-0.5 text-sm text-muted md:hidden">
                          {config.columns.map(({ label, value }) => `${label}: ${value(record as never) || 'none'}`).join(', ')}
                        </p>
                      </td>
                      {config.columns.map(({ label, value }) => (
                        <td key={label} className="hidden px-4 py-2 text-muted md:table-cell">
                          {value(record as never)}
                        </td>
                      ))}
                      <td className="px-2 py-1">
                        <div className="flex justify-end">
                          {publicUrl && (
                            <a href={publicUrl} target="_blank" aria-label={`View ${name} on the website`} className="p-2.5 text-muted hover:text-accent">
                              <ExternalLink className="size-4.5" aria-hidden />
                            </a>
                          )}
                          <Link href={`/admin/${section}/${record.id}`} aria-label={`Edit ${name}`} className="p-2.5 text-muted hover:text-accent">
                            <Pencil className="size-4.5" aria-hidden />
                          </Link>
                          <button type="button" aria-label={`Delete ${name}`} className="p-2.5 text-muted hover:text-danger" onClick={() => remove(record)}>
                            <Trash2 className="size-4.5" aria-hidden />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination meta={data.meta} onPage={setPage} />
        </>
      )}
    </>
  );
}
