export const LOCALES = ['ro', 'ru', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export type L10n = Record<Locale, string>;

export type OrnamentName = 'rooster' | 'vine' | 'wheat' | 'flower' | 'blossom' | 'star';

interface FieldBase {
  /** key in the submitted values; also usable as {key} in the SMS and success texts */
  key: string;
  /** column name in Airtable */
  airtable: string;
  label: L10n;
  hint?: L10n;
  placeholder?: L10n;
  required?: boolean;
}

export type Field =
  | (FieldBase & {
      type: 'text';
      maxLength?: number;
      autoComplete?: string;
      /** letters, spaces, apostrophes and hyphens only (names: they end up in the SMS) */
      personName?: boolean;
    })
  | (FieldBase & { type: 'textarea'; minLength?: number; maxLength: number })
  | (FieldBase & { type: 'number'; min: number; max: number; suffix?: L10n })
  | (FieldBase & { type: 'phone' })
  | (FieldBase & { type: 'instagram' })
  | (FieldBase & { type: 'chips'; options: { value: string; label: L10n }[] })
  | (FieldBase & { type: 'yesno' })
  | (FieldBase & { type: 'consent'; linkText: L10n });

export interface Step {
  id: string;
  ornament: OrnamentName;
  accent: string;
  title: L10n;
  lead?: L10n;
  fields: Field[];
}

export type Values = Record<string, string | string[] | boolean>;

/** an Airtable column filled by `derived` (the setup script creates it) */
export interface DerivedColumn {
  name: string;
  type: 'singleLineText' | 'multilineText' | 'url' | 'number';
}

export interface FormConfig {
  slug: string;
  /** Airtable table that receives the submissions */
  airtableTable: string;
  meta: { title: L10n; description: L10n };
  intro: { eyebrow: L10n; title: L10n; titleAccent: L10n; text: L10n; cta: L10n; note: L10n; details?: L10n };
  steps: Step[];
  /**
   * Shown after sending. {fieldKey} placeholders are filled from the answers;
   * the first placeholder of the title is set in gold italics.
   * `textNoSms` replaces `text` when no SMS can be sent to the number (foreign numbers).
   */
  success: { title: L10n; text: L10n; textNoSms?: L10n };
  /** SMS sent to the first phone field after a successful submission; {fieldKey} placeholders */
  sms?: L10n;
  /** extra Airtable columns computed from the (normalized) values */
  derived?: (values: Values) => Record<string, unknown>;
  /** the columns `derived` fills; the first one becomes the table's primary column */
  derivedColumns?: DerivedColumn[];
  /** choices of the team's Status column; the first is set on new records */
  statuses: string[];
  /** what this form's privacy page says (purpose and data are specific to each form) */
  privacy: { purpose: L10n; data: L10n; retentionMonths: number };
}
