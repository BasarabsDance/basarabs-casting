import { parsePhoneNumberFromString } from 'libphonenumber-js/min';
import type { Field, FormConfig, Locale, Step, Values } from '@/forms/types';
import { t } from './i18n';

/* Shared by the browser (per step) and the server (whole form). */

/** sms.md sends only to Moldovan numbers unless international SMS is enabled on the account */
export const SMS_COUNTRY_PREFIX = '+373';

const IG_RE = /^[a-z0-9._]{1,30}$/;
const NAME_RE = /^\p{L}[\p{L}\p{M}'’ -]*$/u;
// eslint-disable-next-line no-control-regex
const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** "https://www.instagram.com/Some.User/?hl=ro" | "@Some.User" -> "some.user" */
export function normalizeInstagram(raw: string): string {
  let v = raw.trim();
  const m = v.match(/instagram\.com\/([^/?#\s]+)/i);
  if (m) v = m[1];
  return v.replace(/^@+/, '').trim().toLowerCase();
}

/** returns E.164 (+37369123456) or null. Numbers without a prefix are read as Moldovan. */
export function normalizePhone(raw: string): string | null {
  const cleaned = raw.trim().replace(/^00/, '+');
  const p = parsePhoneNumberFromString(cleaned, 'MD');
  return p && p.isValid() ? p.number : null;
}

export function formatPhone(e164: string): string {
  return parsePhoneNumberFromString(e164)?.formatInternational() ?? e164;
}

/** removes invisible control characters; single-line fields also lose their line breaks */
function cleanText(raw: string, multiline: boolean): string {
  const s = raw.replace(CONTROL_RE, '');
  return (multiline ? s.replace(/\r\n?/g, '\n') : s.replace(/[\r\n]+/g, ' ')).trim();
}

type FieldResult = { value: Values[string] | undefined; error: string | null };

export function checkField(field: Field, raw: unknown, locale: Locale): FieldResult {
  const str = typeof raw === 'string' ? cleanText(raw, field.type === 'textarea') : '';
  const missing = t('required', locale);

  switch (field.type) {
    case 'text':
    case 'textarea': {
      if (!str) return { value: undefined, error: field.required ? missing : null };
      const max = field.type === 'text' ? field.maxLength ?? 200 : field.maxLength;
      if (str.length > max) return { value: str, error: t('tooLong', locale, { n: max }) };
      if (field.type === 'textarea' && field.minLength && str.length < field.minLength)
        return { value: str, error: t('tooShort', locale, { n: field.minLength }) };
      if (field.type === 'text' && field.personName && !NAME_RE.test(str))
        return { value: str, error: t('nameInvalid', locale) };
      return { value: str, error: null };
    }
    case 'number': {
      if (!str) return { value: undefined, error: field.required ? missing : null };
      const n = Number(str.replace(',', '.'));
      if (!Number.isInteger(n) || n < field.min || n > field.max)
        return { value: str, error: t('numberRange', locale, { min: field.min, max: field.max }) };
      return { value: String(n), error: null };
    }
    case 'phone': {
      if (!str) return { value: undefined, error: field.required ? missing : null };
      const e164 = normalizePhone(str);
      return e164 ? { value: e164, error: null } : { value: str, error: t('phoneInvalid', locale) };
    }
    case 'instagram': {
      if (!str) return { value: undefined, error: field.required ? missing : null };
      const ig = normalizeInstagram(str);
      return IG_RE.test(ig) ? { value: ig, error: null } : { value: str, error: t('igInvalid', locale) };
    }
    case 'chips': {
      const allowed = new Set(field.options.map((o) => o.value));
      const list = Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string' && allowed.has(x)) : [];
      if (!list.length) return { value: undefined, error: field.required ? t('chooseOne', locale) : null };
      return { value: [...new Set(list)], error: null };
    }
    case 'yesno': {
      if (typeof raw !== 'boolean') return { value: undefined, error: field.required ? t('chooseYesNo', locale) : null };
      return { value: raw, error: null };
    }
    case 'consent': {
      if (raw !== true) return { value: false, error: field.required ? t('consentNeeded', locale) : null };
      return { value: true, error: null };
    }
  }
}

export function checkStep(step: Step, values: Values, locale: Locale) {
  const errors: Record<string, string> = {};
  for (const f of step.fields) {
    const { error } = checkField(f, values[f.key], locale);
    if (error) errors[f.key] = error;
  }
  return errors;
}

export function checkForm(form: FormConfig, values: Record<string, unknown>, locale: Locale) {
  const clean: Values = {};
  const errors: Record<string, string> = {};
  for (const step of form.steps) {
    for (const f of step.fields) {
      const { value, error } = checkField(f, values[f.key], locale);
      if (error) errors[f.key] = error;
      else if (value !== undefined) clean[f.key] = value;
    }
  }
  return { clean, errors };
}

/** the first phone field of a form: where the SMS goes */
export function phoneFieldKey(form: FormConfig): string | undefined {
  return form.steps.flatMap((s) => s.fields).find((f) => f.type === 'phone')?.key;
}

/** the answers as {placeholder} values for the SMS and success texts */
export function templateVars(values: Values, maxLength = 40): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(values)) {
    if (typeof v === 'string') out[k] = v.slice(0, maxLength);
  }
  return out;
}
