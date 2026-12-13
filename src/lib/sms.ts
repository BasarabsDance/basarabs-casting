import 'server-only';

/* sms.md — https://sms.md/developers */

export type SmsResult = 'Trimis' | 'Eșuat' | 'Număr străin' | 'Neconfigurat';

/** sms.md bills Romanian diacritics as Unicode (70 chars / SMS instead of 160) */
export function toGsm(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’‘]/g, "'")
    .replace(/[“”„]/g, '"');
}

export async function sendSms(to: string, text: string): Promise<SmsResult> {
  const token = process.env.SMS_MD_TOKEN;
  const sender = process.env.SMS_MD_SENDER;
  if (!token || !sender) return 'Neconfigurat';
  // international SMS are disabled by default on sms.md accounts
  if (!to.startsWith('+373')) return 'Număr străin';

  try {
    const res = await fetch('https://api.sms.md/v3/messages', {
      method: 'POST',
      headers: { 'X-Api-Token': token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: sender, to, text }),
      signal: AbortSignal.timeout(10000),
    });
    const data = (await res.json().catch(() => null)) as { status?: string } | null;
    if (res.ok && data?.status === 'success') return 'Trimis';
    console.error('[sms] failed', res.status, JSON.stringify(data)?.slice(0, 300));
    return 'Eșuat';
  } catch (e) {
    console.error('[sms] error', e);
    return 'Eșuat';
  }
}
