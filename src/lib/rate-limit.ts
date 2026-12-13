import 'server-only';

/* Best-effort limiter per server instance: stops scripted floods, not a determined attacker. */
const hits = new Map<string, number[]>();

export function rateLimited(key: string, limit = 6, windowMs = 10 * 60_000): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > limit;
}
