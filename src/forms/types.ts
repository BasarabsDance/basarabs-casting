export const LOCALES = ['ro', 'ru', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export type L10n = Record<Locale, string>;

export type OrnamentName = 'rooster' | 'vine' | 'wheat' | 'flower' | 'blossom' | 'star';

interface FieldBase {
  /** key in the submitted values */
  key: string;
  /** column name in Airtable */
  airtable: string;
  label: L10n;
  hint?: L10n;
  placeholder?: L10n;
  required?: boolean;
}

export type Field =
  | (FieldBase & { type: 'text'; maxLength?: number; autoComplete?: string })
  | (FieldBase & { type: 'textarea'; minLength?: number; maxLength: number })
  | (FieldBase & { type: 'number'; min: number; max: number; suffix?: L10n })
  | (FieldBase & { type: 'phone' })
  | (FieldBase & { type: 'instagram' })
  | (FieldBase & { type: 'chips'; options: { value: string; label: L10n }[] })
  | (FieldBase & { type: 'yesno' })
  | (FieldBase & { type: 'consent'; linkText: L10n; href: string });

export interface Step {
  id: string;
  ornament: OrnamentName;
  accent: string;
  title: L10n;
  lead?: L10n;
  fields: Field[];
}

export type Values = Record<string, string | string[] | boolean>;

export interface FormConfig {
  slug: string;
  /** Airtable table that receives the submissions */
  airtableTable: string;
  meta: { title: L10n; description: L10n };
  intro: { eyebrow: L10n; title: L10n; titleAccent: L10n; text: L10n; cta: L10n; note: L10n; details?: L10n };
  steps: Step[];
  success: { title: L10n; text: L10n };
  /** SMS sent after a successful submission; {firstName} is replaced */
  sms?: L10n;
  /** extra Airtable columns computed from the (normalized) values */
  derived?: (values: Values) => Record<string, unknown>;
}
