import { parsePhoneNumberFromString } from 'libphonenumber-js/min';
import type { Field, FormConfig, Locale, Step, Values } from '@/forms/types';
import { t } from './i18n';

/* Shared by the browser (per step) and the server (whole form). */

const IG_RE = /^[a-z0-9._]{1,30}$/;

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

type FieldResult = { value: Values[string] | undefined; error: string | null };

export function checkField(field: Field, raw: unknown, locale: Locale): FieldResult {
  const str = typeof raw === 'string' ? raw.trim() : '';
  const missing = t('required', locale);

  switch (field.type) {
    case 'text':
    case 'textarea': {
      if (!str) return { value: undefined, error: field.required ? missing : null };
      const max = field.type === 'text' ? field.maxLength ?? 200 : field.maxLength;
      if (str.length > max) return { value: str, error: t('tooLong', locale, { n: max }) };
      if (field.type === 'textarea' && field.minLength && str.length < field.minLength)
        return { value: str, error: t('tooShort', locale, { n: field.minLength }) };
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
      return { value: list, error: null };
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
