import 'server-only';

/*
 * Best-effort limiter per server instance. Generous on purpose: dancers often share one IP
 * (mobile carrier NAT, a studio's Wi-Fi). The real protection against SMS abuse is the
 * per-number and daily SMS limits in the submit route.
 */
const MAX_KEYS = 5000;
const hits = new Map<string, number[]>();

export function rateLimited(key: string, limit = 20, windowMs = 10 * 60_000): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.delete(key); // re-insert so the Map stays ordered oldest -> newest
  hits.set(key, recent);
  while (hits.size > MAX_KEYS) hits.delete(hits.keys().next().value as string);
  return recent.length > limit;
}

/** client IP as set by Vercel's edge (x-real-ip / x-vercel-forwarded-for can't be spoofed there) */
export function clientIp(headers: Headers): string {
  return (
    headers.get('x-real-ip') ??
    headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ??
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  );
}
