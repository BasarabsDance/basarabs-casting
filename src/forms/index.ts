import { casting } from './casting';
import type { FormConfig } from './types';

/** every form the app serves, by URL slug. The first one is shown at "/". */
export const FORMS: Record<string, FormConfig> = {
  [casting.slug]: casting,
};

export const DEFAULT_FORM = casting.slug;

export function getForm(slug: string): FormConfig | undefined {
  return Object.prototype.hasOwnProperty.call(FORMS, slug) ? FORMS[slug] : undefined;
}
