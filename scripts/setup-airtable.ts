/*
 * Creates (or completes) a form's Airtable table from its config in src/forms/<slug>.ts.
 * Safe to run again: existing columns are left untouched, missing ones are added.
 *
 *   npm run setup:airtable            (the casting form)
 *   npm run setup:airtable workshop   (another form)
 *
 * Needs, in .env.local: AIRTABLE_BASE_ID and AIRTABLE_SETUP_TOKEN, a token with
 * schema.bases:read + schema.bases:write. Keep it local: Vercel only gets the records-only token.
 */
import type { Field, FormConfig } from '../src/forms/types.ts';
import { SMS_STATUSES } from '../src/lib/sms-statuses.ts';

type Column = { name: string; type: string; options?: Record<string, unknown> };

const slug = process.argv[2] ?? 'casting';
const token = process.env.AIRTABLE_SETUP_TOKEN ?? process.env.AIRTABLE_TOKEN;
const base = process.env.AIRTABLE_BASE_ID;
if (!token || !base) {
  console.error('✗ Set AIRTABLE_SETUP_TOKEN and AIRTABLE_BASE_ID in .env.local first.');
  process.exit(1);
}

const mod = (await import(`../src/forms/${slug}.ts`)) as Record<string, FormConfig>;
const form = Object.values(mod).find((v) => v && typeof v === 'object' && v.slug === slug);
if (!form) {
  console.error(`✗ No form with slug "${slug}" in src/forms/${slug}.ts`);
  process.exit(1);
}

const COLORS = ['blueLight2', 'greenLight2', 'yellowLight2', 'purpleLight2', 'redLight2', 'orangeLight2', 'pinkLight2', 'cyanLight2', 'tealLight2', 'grayLight2'];
const choices = (names: readonly string[]) => ({ choices: names.map((name, i) => ({ name, color: COLORS[i % COLORS.length] })) });

function column(f: Field): Column {
  switch (f.type) {
    case 'text':
    case 'instagram':
      return { name: f.airtable, type: 'singleLineText' };
    case 'textarea':
      return { name: f.airtable, type: 'multilineText' };
    case 'number':
      return { name: f.airtable, type: 'number', options: { precision: 0 } };
    case 'phone':
      return { name: f.airtable, type: 'phoneNumber' };
    case 'chips':
      return { name: f.airtable, type: 'multipleSelects', options: choices(f.options.map((o) => o.value)) };
    case 'yesno':
      return { name: f.airtable, type: 'singleSelect', options: choices(['Da', 'Nu']) };
    case 'consent':
      return { name: f.airtable, type: 'checkbox', options: { icon: 'check', color: 'greenBright' } };
  }
}

const derived: Column[] = (form.derivedColumns ?? []).map((c) =>
  c.type === 'number' ? { ...c, options: { precision: 0 } } : { ...c },
);
const columns: Column[] = [
  // the first derived column (e.g. "Nume complet") is the primary one; else the request id
  ...(derived.length ? [derived[0]] : []),
  { name: 'Status', type: 'singleSelect', options: choices([...form.statuses, 'Suspect']) },
  ...form.steps.flatMap((s) => s.fields).map(column),
  ...derived.slice(1),
  { name: 'SMS', type: 'singleSelect', options: choices(SMS_STATUSES) },
  { name: 'Limba', type: 'singleSelect', options: choices(['RO', 'RU', 'EN']) },
  { name: 'Note echipă', type: 'multilineText' },
  {
    name: 'Data înscrierii',
    type: 'dateTime',
    options: { dateFormat: { name: 'european' }, timeFormat: { name: '24hour' }, timeZone: 'Europe/Chisinau' },
  },
  { name: 'Formular', type: 'singleLineText' },
  { name: 'ID cerere', type: 'singleLineText' },
];
if (!derived.length) columns.unshift(columns.splice(columns.findIndex((c) => c.name === 'ID cerere'), 1)[0]);

async function api(path: string, init: RequestInit = {}) {
  const res = await fetch(`https://api.airtable.com/v0/meta/bases/${base}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status} ${JSON.stringify(body)}`);
  return body;
}

try {
  const { tables } = (await api('/tables')) as { tables: { id: string; name: string; fields: { name: string }[] }[] };
  const table = tables.find((t) => t.name === form.airtableTable);

  if (!table) {
    await api('/tables', {
      method: 'POST',
      body: JSON.stringify({ name: form.airtableTable, description: `Înscrieri · formularul ${form.slug}`, fields: columns }),
    });
    console.log(`✓ Created table "${form.airtableTable}" with ${columns.length} columns.`);
  } else {
    const have = new Set(table.fields.map((f) => f.name));
    const missing = columns.filter((c) => !have.has(c.name));
    for (const c of missing) {
      await api(`/tables/${table.id}/fields`, { method: 'POST', body: JSON.stringify(c) });
      console.log(`  + ${c.name}`);
    }
    console.log(missing.length ? `✓ Added ${missing.length} columns.` : `✓ "${form.airtableTable}" already has every column.`);
    console.log('  Note: new choices of existing select columns (e.g. a new SMS status) must be added in Airtable by hand.');
  }
} catch (e) {
  console.error('✗ Airtable said:', e instanceof Error ? e.message : e);
  console.error('  Check that the token has schema.bases:read + schema.bases:write and access to this base.');
  process.exit(1);
}
