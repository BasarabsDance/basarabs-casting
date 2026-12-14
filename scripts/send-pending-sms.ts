/*
 * Sends the confirmation SMS to sign-ups that never got one
 * (SMS column = "Neconfigurat", e.g. people who signed up before sms.md was set up).
 *
 *   npm run sms:pending              dry run: shows what would be sent, sends nothing
 *   npm run sms:pending -- --send    sends, and writes the result to the SMS column
 *
 * Same rules as the live form: Moldovan numbers only, one SMS per number,
 * "Suspect" rows skipped, text in the language the dancer used.
 * Needs AIRTABLE_TOKEN, AIRTABLE_BASE_ID, SMS_MD_TOKEN, SMS_MD_SENDER in .env.local.
 */
import type { FormConfig, Locale } from '../src/forms/types.ts';

const slug = process.argv.find((a, i) => i > 1 && !a.startsWith('--')) ?? 'casting';
const send = process.argv.includes('--send');
const { AIRTABLE_TOKEN: token, AIRTABLE_BASE_ID: base, SMS_MD_TOKEN: smsToken, SMS_MD_SENDER: sender } = process.env;
if (!token || !base || (send && (!smsToken || !sender))) {
  console.error('✗ Needs AIRTABLE_TOKEN, AIRTABLE_BASE_ID (and SMS_MD_TOKEN, SMS_MD_SENDER to send) in .env.local');
  process.exit(1);
}

const mod = (await import(`../src/forms/${slug}.ts`)) as Record<string, FormConfig>;
const form = Object.values(mod).find((v) => v && typeof v === 'object' && v.slug === slug);
if (!form?.sms) {
  console.error(`✗ Form "${slug}" not found or has no SMS text`);
  process.exit(1);
}
const fields = form.steps.flatMap((s) => s.fields);
const phoneField = fields.find((f) => f.type === 'phone');
if (!phoneField) process.exit(1);

/* same as src/lib/sms.ts (that file is server-only and can't be loaded here) */
const toGsm = (t: string) =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘]/g, "'").replace(/[“”„]/g, '"').replace(/[–—]/g, '-');
const mask = (p: string) => p.slice(0, 7) + '•••' + p.slice(-2);

type Rec = { id: string; fields: Record<string, unknown> };
const api = `https://api.airtable.com/v0/${base}/${encodeURIComponent(form.airtableTable)}`;
const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

async function all(): Promise<Rec[]> {
  const out: Rec[] = [];
  let offset: string | undefined;
  do {
    const q = new URLSearchParams({ pageSize: '100', 'sort[0][field]': 'Data înscrierii' });
    if (offset) q.set('offset', offset);
    const res = await fetch(`${api}?${q}`, { headers });
    if (!res.ok) throw new Error(`Airtable ${res.status}: ${await res.text()}`);
    const data = (await res.json()) as { records: Rec[]; offset?: string };
    out.push(...data.records);
    offset = data.offset;
  } while (offset);
  return out;
}

const records = await all();
const smsDone = new Set(records.filter((r) => r.fields.SMS === 'Trimis').map((r) => String(r.fields[phoneField.airtable])));
const seen = new Set<string>();
const plan: { rec: Rec; phone: string; text: string; skip?: string }[] = [];

for (const rec of records.filter((r) => r.fields.SMS === 'Neconfigurat')) {
  const phone = String(rec.fields[phoneField.airtable] ?? '');
  const locale = (String(rec.fields.Limba ?? 'RO').toLowerCase() as Locale) || 'ro';
  const vars: Record<string, string> = {};
  for (const f of fields) if (typeof rec.fields[f.airtable] === 'string') vars[f.key] = String(rec.fields[f.airtable]).slice(0, 30);
  const raw = form.sms[locale] ?? form.sms.ro;
  const filled = raw.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '');
  const text = locale === 'ru' ? filled : toGsm(filled);
  let skip: string | undefined;
  if (rec.fields.Status === 'Suspect') skip = 'Suspect';
  else if (!phone.startsWith('+373')) skip = 'Număr străin';
  else if (smsDone.has(phone) || seen.has(phone)) skip = 'Dublură';
  seen.add(phone);
  plan.push({ rec, phone, text, skip });
}

const toSend = plan.filter((p) => !p.skip);
console.log(`${plan.length} sign-ups without SMS · ${toSend.length} to send · ${plan.length - toSend.length} skipped\n`);
for (const p of plan) console.log(`${p.skip ? `SKIP (${p.skip})` : 'SEND'}  ${mask(p.phone)}  ${p.text}`);

if (!send) {
  console.log('\nDry run: nothing was sent. Run with --send to send.');
  process.exit(0);
}

let ok = 0;
for (const p of plan) {
  let status: string = p.skip ?? 'Eșuat';
  if (!p.skip) {
    try {
      const res = await fetch('https://api.sms.md/v3/messages', {
        method: 'POST',
        headers: { 'X-Api-Token': smsToken!, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: sender, to: p.phone, text: p.text }),
      });
      const data = (await res.json().catch(() => null)) as { status?: string } | null;
      status = res.ok && data?.status === 'success' ? 'Trimis' : 'Eșuat';
    } catch {
      status = 'Eșuat';
    }
    if (status === 'Trimis') ok++;
    console.log(`${status.padEnd(8)} ${mask(p.phone)}`);
    await new Promise((r) => setTimeout(r, 250)); // Airtable: max 5 requests/s
  }
  await fetch(api, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ records: [{ id: p.rec.id, fields: { SMS: status } }] }),
  });
}
console.log(`\n✓ Sent ${ok}/${toSend.length}.`);
