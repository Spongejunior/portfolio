'use client';

import { ArrowLeft, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/admin-api';
import { LoadState, PageTitle, useFeedback } from './feedback';
import { RecordForm } from './record-form';
import { SECTIONS } from './sections';
import { useLoad } from './use-load';

const DRAFT_NOTE = 'Saved as a draft. Publish it to show it on the website.';
const isDraft = (record: object) => 'publishState' in record && record.publishState === 'DRAFT';

export function RecordEditor({ section, id }: { section: string; id: string | null }) {
  const config = SECTIONS[section]!;
  const router = useRouter();
  const feedback = useFeedback();
  const { data, error, reload } = useLoad<{ id: string }>(id ? `/${section}/${id}` : null);

  const save = async (payload: Record<string, unknown>) => {
    if (id) {
      const saved = await adminApi.patch<{ id: string }>(`/${section}/${id}`, payload);
      await reload();
      feedback.success(isDraft(saved) ? DRAFT_NOTE : 'Saved.');
      return saved;
    }
    const created = await adminApi.post<{ id: string }>(`/${section}`, payload);
    feedback.success(isDraft(created) ? DRAFT_NOTE : 'Added.');
    router.replace(`/admin/${section}`);
    return created;
  };

  return (
    <>
      <Link href={`/admin/${section}`} className="link mb-2 inline-flex items-center gap-1.5">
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
        <div className="rounded-lg border border-line bg-panel p-4 sm:p-5">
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
