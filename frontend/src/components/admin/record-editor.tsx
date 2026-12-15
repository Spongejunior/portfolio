'use client';

import { ArrowLeft, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/admin-api';
import { LoadState, PageTitle, useFeedback } from './feedback';
import { RecordForm } from './record-form';
import { SECTIONS } from './sections';
import { useLoad } from './use-load';

export function RecordEditor({ section, id }: { section: string; id: string | null }) {
  const config = SECTIONS[section]!;
  const router = useRouter();
  const feedback = useFeedback();
  const { data, error, reload } = useLoad<{ id: string }>(id ? `/${section}/${id}` : null);

  const save = async (payload: Record<string, unknown>) => {
    if (id) {
      const saved = await adminApi.patch<{ id: string }>(`/${section}/${id}`, payload);
      await reload();
      feedback.success('Saved. The website is up to date.');
      return saved;
    }
    const created = await adminApi.post<{ id: string }>(`/${section}`, payload);
    feedback.success('Added.');
    router.replace(`/admin/${section}`);
    return created;
  };

  return (
    <>
      <Link href={`/admin/${section}`} className="link mb-4 inline-flex items-center gap-1.5">
        <ArrowLeft className="size-4" aria-hidden /> {config.title}
      </Link>
      <PageTitle title={`${id ? 'Edit' : 'Add'} ${config.singular}`}>
        {data && config.publicUrl?.(data as never) && (
          <a href={config.publicUrl(data as never)!} target="_blank" className="btn">
            <ExternalLink className="size-4" aria-hidden /> View on website
          </a>
        )}
      </PageTitle>
      {id && !data ? (
        <LoadState error={error} retry={reload} />
      ) : (
        <div className="rounded-xl border border-line bg-panel p-5 sm:p-7">
          <RecordForm
            groups={config.groups}
            record={data ?? (section === 'projects' ? { publishState: 'DRAFT' } : null)}
            submitLabel={id ? 'Save changes' : `Add ${config.singular}`}
            onSave={save}
          />
        </div>
      )}
    </>
  );
}
