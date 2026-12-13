import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FormRunner } from '@/components/FormRunner';
import { FORMS, getForm } from '@/forms';

export function generateStaticParams() {
  return Object.keys(FORMS).map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const form = getForm((await params).slug);
  return form ? { title: form.meta.title.ro, description: form.meta.description.ro } : {};
}

export default async function FormPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!getForm(slug)) notFound();
  return <FormRunner slug={slug} />;
}
