import { after, NextResponse, type NextRequest } from 'next/server';
import { getForm } from '@/forms';
import type { FormConfig, Locale, Values } from '@/forms/types';
import { countRecords, formulaString, updateRecord, upsertRecord } from '@/lib/airtable';
import { fill, isLocale } from '@/lib/i18n';
import { clientIp, rateLimited } from '@/lib/rate-limit';
import { alertTeam, sendSms, SMS_COUNTRY_PREFIX, smsConfigured, toGsm, type SmsResult } from '@/lib/sms';
import { checkForm, phoneFieldKey, templateVars } from '@/lib/validate';

export const runtime = 'nodejs';
/** Airtable retries stay under ~20s; the SMS runs after the response */
export const maxDuration = 30;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_BODY = 32_000;
const MIN_FILL_MS = 4000;
const SMS_DAILY_LIMIT = Number(process.env.SMS_DAILY_LIMIT) || 200;
const ID_FIELD = 'ID cerere';

const json = (body: unknown, status = 200) => NextResponse.json(body, { status });

/** values as Airtable cells; free text that starts like a formula is neutralised for CSV/Excel exports */
function toAirtable(form: FormConfig, values: Values) {
  const fields: Record<string, unknown> = {};
  for (const f of form.steps.flatMap((s) => s.fields)) {
    const v = values[f.key];
    if (v === undefined) continue;
    if (f.type === 'number') fields[f.airtable] = Number(v);
    else if (f.type === 'yesno') fields[f.airtable] = v ? 'Da' : 'Nu';
    else if ((f.type === 'text' || f.type === 'textarea') && typeof v === 'string')
      fields[f.airtable] = /^[=+\-@\t]/.test(v) ? `'${v}` : v;
    else fields[f.airtable] = v;
  }
  for (const [k, v] of Object.entries(form.derived?.(values) ?? {})) if (v !== undefined) fields[k] = v;
  return fields;
}

/** decides whether this sign-up gets an SMS, sends it, and returns the status for Airtable */
async function deliverSms(form: FormConfig, phone: string, phoneColumn: string, text: string): Promise<SmsResult> {
  if (!smsConfigured()) return 'Neconfigurat';
  if (!phone.startsWith(SMS_COUNTRY_PREFIX)) return 'Număr străin';
  const table = form.airtableTable;
  // one SMS per number: a script can't use the form to text the same person again and again
  const samePhone = await countRecords(table, `{${phoneColumn}}=${formulaString(phone)}`, 2);
  if (samePhone > 1) return 'Dublură';
  // a ceiling far above real traffic bounds what an abuser can spend
  const sentToday = await countRecords(
    table,
    `AND({SMS}='Trimis', IS_AFTER({Data înscrierii}, DATEADD(NOW(), -1, 'days')))`,
    SMS_DAILY_LIMIT,
  );
  if (sentToday >= SMS_DAILY_LIMIT) return 'Limită';
  return sendSms(phone, text);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const form = getForm(slug);
  if (!form) return json({ ok: false, error: 'not_found' }, 404);

  // only our own page may post here (blocks other sites from submitting through visitors' browsers)
  if (!req.headers.get('content-type')?.startsWith('application/json'))
    return json({ ok: false, error: 'unsupported_media_type' }, 415);
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== req.headers.get('host')) return json({ ok: false, error: 'forbidden' }, 403);

  if (rateLimited(`${slug}:${clientIp(req.headers)}`)) return json({ ok: false, error: 'rate_limited' }, 429);

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json({ ok: false, error: 'too_large' }, 413);
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not an object');
    body = parsed as Record<string, unknown>;
  } catch {
    return json({ ok: false, error: 'bad_json' }, 400);
  }

  const locale: Locale = isLocale(body.locale) ? body.locale : 'ro';
  const requestId = typeof body.requestId === 'string' && UUID_RE.test(body.requestId) ? body.requestId : null;
  if (!requestId) return json({ ok: false, error: 'bad_request' }, 400);

  const values = body.values && typeof body.values === 'object' ? (body.values as Record<string, unknown>) : {};
  const { clean, errors } = checkForm(form, values, locale);
  if (Object.keys(errors).length) return json({ ok: false, error: 'invalid', errors }, 422);

  // Bot signals (hidden field filled, impossibly fast). A password manager can trip them too,
  // so the row is still stored, marked "Suspect", and gets no SMS.
  const elapsed = body.elapsedMs;
  const suspect = !!body.website || typeof elapsed !== 'number' || !Number.isFinite(elapsed) || elapsed < MIN_FILL_MS;

  const table = form.airtableTable;
  let record: { id: string; created: boolean };
  try {
    record = await upsertRecord(table, ID_FIELD, {
      ...toAirtable(form, clean),
      [ID_FIELD]: requestId,
      Formular: form.slug,
      Limba: locale.toUpperCase(),
      Status: suspect ? 'Suspect' : form.statuses[0],
      'Data înscrierii': new Date().toISOString(),
    });
  } catch (e) {
    console.error('[submit] airtable failed', requestId, e instanceof Error ? e.message : e);
    after(() => alertTeam(`Formularul ${form.slug} nu poate salva inscrierile in Airtable. Verificati Vercel > Logs.`));
    return json({ ok: false, error: 'storage_failed' }, 502);
  }

  // a resend of something already stored: the SMS went (or was decided) the first time
  if (!record.created || suspect) return json({ ok: true });

  const phoneKey = phoneFieldKey(form);
  const phone = phoneKey ? clean[phoneKey] : undefined;
  if (form.sms && typeof phone === 'string') {
    const phoneColumn = form.steps.flatMap((s) => s.fields).find((f) => f.key === phoneKey)!.airtable; // phoneKey came from this list
    const text = fill(form.sms[locale], templateVars(clean, 30));
    // after the response: the dancer doesn't wait for the SMS gateway
    after(async () => {
      let result: SmsResult;
      try {
        result = await deliverSms(form, phone, phoneColumn, locale === 'ru' ? text : toGsm(text));
      } catch {
        result = 'Eșuat';
      }
      await updateRecord(table, record.id, { SMS: result }).catch((e) =>
        console.error('[submit] could not save SMS status', record.id, e instanceof Error ? e.message : e),
      );
    });
  }

  return json({ ok: true });
}
