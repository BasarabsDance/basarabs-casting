import type { Metadata } from 'next';
import { FormRunner } from '@/components/FormRunner';
import { DEFAULT_FORM, getForm } from '@/forms';

const form = getForm(DEFAULT_FORM);

export const metadata: Metadata = form ? { title: form.meta.title.ro, description: form.meta.description.ro } : {};

export default function Home() {
  return <FormRunner slug={DEFAULT_FORM} />;
}
