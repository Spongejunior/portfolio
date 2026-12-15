import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RecordList } from '@/components/admin/record-list';
import { SECTIONS } from '@/components/admin/sections';

interface Props {
  params: Promise<{ section: string }>;
}

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(SECTIONS).map((section) => ({ section }));
export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({
  title: SECTIONS[(await params).section]?.title,
});

export default async function SectionPage({ params }: Props) {
  const { section } = await params;
  if (!SECTIONS[section]) notFound();
  return <RecordList section={section} />;
}
