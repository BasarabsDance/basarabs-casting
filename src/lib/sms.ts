import 'server-only';

/* sms.md — https://sms.md/developers */

import type { SmsResult } from './sms-statuses';

export type { SmsResult };

import { SMS_COUNTRY_PREFIX } from './validate';

export { SMS_COUNTRY_PREFIX };

/** sms.md bills Romanian diacritics as Unicode (70 chars / SMS instead of 160) */
export function toGsm(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’‘]/g, "'")
    .replace(/[“”„]/g, '"')
    .replace(/[–—]/g, '-');
}

export function smsConfigured(): boolean {
  return !!process.env.SMS_MD_TOKEN && !!process.env.SMS_MD_SENDER;
}

export async function sendSms(to: string, text: string): Promise<SmsResult> {
  const token = process.env.SMS_MD_TOKEN;
  const sender = process.env.SMS_MD_SENDER;
  if (!token || !sender) return 'Neconfigurat';
  if (!to.startsWith(SMS_COUNTRY_PREFIX)) return 'Număr străin';

  try {
    const res = await fetch(`${process.env.SMS_MD_API_URL || 'https://api.sms.md/v3'}/messages`, {
      method: 'POST',
      headers: { 'X-Api-Token': token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: sender, to, text }),
      signal: AbortSignal.timeout(10000),
    });
    const data = (await res.json().catch(() => null)) as { status?: string } | null;
    if (res.ok && data?.status === 'success') return 'Trimis';
    // status only: provider bodies may echo the number or the text
    console.error('[sms] failed with HTTP', res.status);
    return 'Eșuat';
  } catch (e) {
    console.error('[sms] request error', e instanceof Error ? e.name : 'unknown');
    return 'Eșuat';
  }
}

/* ── alert to the team when submissions cannot be stored ───────────────── */
let lastAlert = 0;

export async function alertTeam(text: string) {
  const to = process.env.ALERT_PHONE;
  if (!to || Date.now() - lastAlert < 30 * 60_000) return;
  lastAlert = Date.now();
  await sendSms(to, toGsm(text));
}
