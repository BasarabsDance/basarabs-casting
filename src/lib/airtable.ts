import 'server-only';

/** overridable for local end-to-end tests against a mock */
const API = process.env.AIRTABLE_API_URL || 'https://api.airtable.com/v0';
const ATTEMPTS = 3;
const TIMEOUT_MS = 6000;

function env() {
  const token = process.env.AIRTABLE_TOKEN;
  const base = process.env.AIRTABLE_BASE_ID;
  if (!token || !base) throw new Error('AIRTABLE_TOKEN / AIRTABLE_BASE_ID are not set');
  return { token, base };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Retries rate limits (429), server errors and network failures; stays under ~20s in total
 * because a dancer is waiting on the other end. Only call it with idempotent requests.
 */
async function call(path: string, init: RequestInit = {}): Promise<unknown> {
  const { token, base } = env();
  let lastError: unknown;
  for (let i = 0; i < ATTEMPTS; i++) {
    if (i > 0) await sleep(500 * 2 ** i);
    try {
      const res = await fetch(`${API}/${base}/${path}`, {
        ...init,
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...init.headers },
        cache: 'no-store',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (res.ok) return res.json();
      const body = await res.text();
      lastError = new Error(`Airtable ${res.status}: ${body.slice(0, 300)}`);
      if (res.status !== 429 && res.status < 500) break; // our fault: retrying won't help
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError;
}

const tablePath = (table: string) => encodeURIComponent(table);

/** a string literal for filterByFormula */
export function formulaString(value: string): string {
  return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

/**
 * Creates the record, or updates the one with the same value in `mergeOn`.
 * Idempotent, so a retried or repeated submission never makes a second row.
 */
export async function upsertRecord(
  table: string,
  mergeOn: string,
  fields: Record<string, unknown>,
): Promise<{ id: string; created: boolean }> {
  const data = (await call(tablePath(table), {
    method: 'PATCH',
    body: JSON.stringify({ performUpsert: { fieldsToMergeOn: [mergeOn] }, records: [{ fields }] }),
  })) as { records: { id: string }[]; createdRecords?: string[] };
  const id = data.records[0].id;
  return { id, created: !!data.createdRecords?.includes(id) };
}

/** number of records matching a formula, counting up to `max` */
export async function countRecords(table: string, formula: string, max: number): Promise<number> {
  const q = new URLSearchParams({ filterByFormula: formula, maxRecords: String(max), pageSize: '100' });
  q.append('fields[]', 'ID cerere');
  let count = 0;
  let offset: string | undefined;
  do {
    if (offset) q.set('offset', offset);
    const data = (await call(`${tablePath(table)}?${q}`)) as { records: unknown[]; offset?: string };
    count += data.records.length;
    offset = data.offset;
  } while (offset && count < max);
  return count;
}

export async function updateRecord(table: string, id: string, fields: Record<string, unknown>) {
  await call(`${tablePath(table)}/${id}`, { method: 'PATCH', body: JSON.stringify({ fields }) });
}
