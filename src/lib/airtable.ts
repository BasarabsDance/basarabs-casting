import 'server-only';

const API = 'https://api.airtable.com/v0';

function env() {
  const token = process.env.AIRTABLE_TOKEN;
  const base = process.env.AIRTABLE_BASE_ID;
  if (!token || !base) throw new Error('AIRTABLE_TOKEN / AIRTABLE_BASE_ID are not set');
  return { token, base };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** fetch with retries on rate limits (429), server errors and network failures */
async function call(path: string, init: RequestInit = {}, attempts = 4): Promise<unknown> {
  const { token, base } = env();
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(`${API}/${base}/${path}`, {
        ...init,
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...init.headers },
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) return res.json();
      const body = await res.text();
      lastError = new Error(`Airtable ${res.status}: ${body.slice(0, 300)}`);
      if (res.status !== 429 && res.status < 500) break; // our fault: retrying won't help
    } catch (e) {
      lastError = e;
    }
    await sleep(400 * 2 ** i);
  }
  throw lastError;
}

const tablePath = (table: string) => encodeURIComponent(table);

export async function findByField(table: string, field: string, value: string): Promise<string | null> {
  const formula = `{${field}}='${value.replace(/'/g, "\\'")}'`;
  const q = new URLSearchParams({ filterByFormula: formula, maxRecords: '1', 'fields[]': field });
  const data = (await call(`${tablePath(table)}?${q}`)) as { records: { id: string }[] };
  return data.records[0]?.id ?? null;
}

export async function createRecord(table: string, fields: Record<string, unknown>): Promise<string> {
  const data = (await call(tablePath(table), {
    method: 'POST',
    // typecast: new select options (e.g. a new dance style) are created automatically
    body: JSON.stringify({ fields, typecast: true }),
  })) as { id: string };
  return data.id;
}

export async function updateRecord(table: string, id: string, fields: Record<string, unknown>) {
  await call(`${tablePath(table)}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ fields, typecast: true }),
  });
}
