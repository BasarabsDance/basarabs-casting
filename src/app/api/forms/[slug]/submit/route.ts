import { after, NextResponse, type NextRequest } from 'next/server';
import { getForm } from '@/forms';
import type { Field, FormConfig, Values } from '@/forms/types';
import { createRecord, findByField, updateRecord } from '@/lib/airtable';
import { fill, isLocale } from '@/lib/i18n';
import { rateLimited } from '@/lib/rate-limit';
import { sendSms, toGsm } from '@/lib/sms';
import { checkForm } from '@/lib/validate';

export const runtime = 'nodejs';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MIN_FILL_MS = 4000;

function toAirtable(form: FormConfig, values: Values) {
  const fields: Record<string, unknown> = {};
  const all: Field[] = form.steps.flatMap((s) => s.fields);
  for (const f of all) {
    const v = values[f.key];
    if (v === undefined) continue;
    if (f.type === 'number') fields[f.airtable] = Number(v);
    else if (f.type === 'yesno') fields[f.airtable] = v ? 'Da' : 'Nu';
    else fields[f.airtable] = v;
  }
  for (const [k, v] of Object.entries(form.derived?.(values) ?? {})) if (v !== undefined) fields[k] = v;
  return fields;
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const form = getForm(slug);
  if (!form) return NextResponse.json({ ok: false, error: 'not_found' }, { status: 404 });

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (rateLimited(`${slug}:${ip}`)) return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429 });

  if (Number(req.headers.get('content-length') ?? 0) > 32_000)
    return NextResponse.json({ ok: false, error: 'too_large' }, { status: 413 });

  let body: { values?: Record<string, unknown>; locale?: string; requestId?: string; website?: string; elapsedMs?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_json' }, { status: 400 });
  }

  // bots: the hidden "website" field is filled, or the form was filled impossibly fast.
  // Answer "ok" so they don't adapt, but store nothing.
  if (body.website || (typeof body.elapsedMs === 'number' && body.elapsedMs < MIN_FILL_MS))
    return NextResponse.json({ ok: true });

  const locale = isLocale(body.locale) ? body.locale : 'ro';
  const requestId = typeof body.requestId === 'string' && UUID_RE.test(body.requestId) ? body.requestId : null;
  if (!requestId) return NextResponse.json({ ok: false, error: 'bad_request' }, { status: 400 });

  const { clean, errors } = checkForm(form, body.values ?? {}, locale);
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, error: 'invalid', errors }, { status: 422 });

  const table = form.airtableTable;
  let recordId: string;
  try {
    // a retried submission (lost response, double tap) must not create a second row
    const existing = await findByField(table, 'ID cerere', requestId);
    if (existing) return NextResponse.json({ ok: true, duplicate: true });

    recordId = await createRecord(table, {
      ...toAirtable(form, clean),
      'ID cerere': requestId,
      Formular: form.slug,
      Limba: locale.toUpperCase(),
      Status: 'Nou',
      'Data înscrierii': new Date().toISOString(),
    });
  } catch (e) {
    console.error('[submit] airtable failed', requestId, e);
    return NextResponse.json({ ok: false, error: 'storage_failed' }, { status: 502 });
  }

  const phone = typeof clean.phone === 'string' ? clean.phone : null;
  if (form.sms && phone) {
    const template = form.sms[locale];
    const text = fill(template, { firstName: String(clean.firstName ?? '') });
    // after the response: the dancer doesn't wait for the SMS gateway
    after(async () => {
      const result = await sendSms(phone, locale === 'ru' ? text : toGsm(text));
      await updateRecord(table, recordId, { SMS: result }).catch((e) =>
        console.error('[submit] could not save SMS status', recordId, e),
      );
    });
  }

  return NextResponse.json({ ok: true });
}
