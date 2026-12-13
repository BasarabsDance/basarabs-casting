import { FormRunner } from '@/components/FormRunner';
import { DEFAULT_FORM } from '@/forms';

export default function Home() {
  return <FormRunner slug={DEFAULT_FORM} />;
}
