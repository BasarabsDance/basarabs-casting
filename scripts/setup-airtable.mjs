/*
 * Creates (or completes) the "Casting" table in Airtable with every column the form writes.
 * Safe to run again: existing columns are left untouched, missing ones are added.
 *
 *   npm run setup:airtable
 *
 * Needs AIRTABLE_TOKEN (scopes: schema.bases:read, schema.bases:write) and AIRTABLE_BASE_ID in .env.local
 */

const TABLE = 'Casting';
const { AIRTABLE_TOKEN: token, AIRTABLE_BASE_ID: base } = process.env;
if (!token || !base) {
  console.error('✗ Set AIRTABLE_TOKEN and AIRTABLE_BASE_ID in .env.local first.');
  process.exit(1);
}

const choices = (names, colors) => ({ choices: names.map((name, i) => ({ name, color: colors[i % colors.length] })) });

const FIELDS = [
  { name: 'Nume complet', type: 'singleLineText' }, // primary column
  { name: 'Status', type: 'singleSelect', options: choices(['Nou', 'Contactat', 'Invitat la casting', 'Acceptat', 'Respins'], ['blueLight2', 'yellowLight2', 'purpleLight2', 'greenLight2', 'grayLight2']) },
  { name: 'Prenume', type: 'singleLineText' },
  { name: 'Nume', type: 'singleLineText' },
  { name: 'Vârstă', type: 'number', options: { precision: 0 } },
  { name: 'Telefon', type: 'phoneNumber' },
  { name: 'Instagram', type: 'singleLineText' },
  { name: 'Link Instagram', type: 'url' },
  { name: 'Ani experiență', type: 'number', options: { precision: 0 } },
  {
    name: 'Stiluri',
    type: 'multipleSelects',
    options: choices(
      ['Dans popular', 'Contemporan', 'Modern / Jazz', 'Balet clasic', 'Dans sportiv', 'Latino', 'Hip-hop', 'Breaking', 'Afro', 'Fără experiență'],
      ['redLight2', 'orangeLight2', 'yellowLight2', 'pinkLight2', 'purpleLight2', 'blueLight2', 'cyanLight2', 'tealLight2', 'greenLight2', 'grayLight2'],
    ),
  },
  { name: 'Alte stiluri', type: 'singleLineText' },
  { name: 'Unde a dansat', type: 'multilineText' },
  { name: 'Regiune', type: 'singleLineText' },
  { name: 'Transport personal', type: 'singleSelect', options: choices(['Da', 'Nu'], ['greenLight2', 'grayLight2']) },
  { name: 'Descriere', type: 'multilineText' },
  { name: 'SMS', type: 'singleSelect', options: choices(['Trimis', 'Eșuat', 'Număr străin', 'Neconfigurat'], ['greenLight2', 'redLight2', 'orangeLight2', 'grayLight2']) },
  { name: 'Limba', type: 'singleSelect', options: choices(['RO', 'RU', 'EN'], ['blueLight2', 'redLight2', 'grayLight2']) },
  { name: 'Note echipă', type: 'multilineText' },
  {
    name: 'Data înscrierii',
    type: 'dateTime',
    options: { dateFormat: { name: 'european' }, timeFormat: { name: '24hour' }, timeZone: 'Europe/Chisinau' },
  },
  { name: 'Acord date', type: 'checkbox', options: { icon: 'check', color: 'greenBright' } },
  { name: 'Formular', type: 'singleLineText' },
  { name: 'ID cerere', type: 'singleLineText' },
];

async function api(path, init = {}) {
  const res = await fetch(`https://api.airtable.com/v0/meta/bases/${base}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status} ${JSON.stringify(body)}`);
  return body;
}

try {
  const { tables } = await api('/tables');
  const table = tables.find((t) => t.name === TABLE);

  if (!table) {
    await api('/tables', {
      method: 'POST',
      body: JSON.stringify({ name: TABLE, description: "Înscrieri la casting · Basarab's Dance", fields: FIELDS }),
    });
    console.log(`✓ Created table "${TABLE}" with ${FIELDS.length} columns.`);
  } else {
    const have = new Set(table.fields.map((f) => f.name));
    const missing = FIELDS.filter((f) => !have.has(f.name));
    for (const f of missing) {
      await api(`/tables/${table.id}/fields`, { method: 'POST', body: JSON.stringify(f) });
      console.log(`  + ${f.name}`);
    }
    console.log(missing.length ? `✓ Added ${missing.length} columns to "${TABLE}".` : `✓ "${TABLE}" already has every column.`);
  }
} catch (e) {
  console.error('✗ Airtable said:', e.message);
  console.error('  Check that the token has schema.bases:read + schema.bases:write and access to this base.');
  process.exit(1);
}
