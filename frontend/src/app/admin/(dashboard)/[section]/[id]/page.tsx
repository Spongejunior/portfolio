import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RecordEditor } from '@/components/admin/record-editor';
import { SECTIONS } from '@/components/admin/sections';

interface Props {
  params: Promise<{ section: string; id: string }>;
}

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { section, id } = await params;
  return { title: `${id === 'new' ? 'Add' : 'Edit'} ${SECTIONS[section]?.singular ?? ''}` };
};

export default async function RecordPage({ params }: Props) {
  const { section, id } = await params;
  if (!SECTIONS[section]) notFound();
  return <RecordEditor section={section} id={id === 'new' ? null : id} />;
}
