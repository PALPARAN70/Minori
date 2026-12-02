const hits = new Map<string, number[]>();

/**
 * Best-effort limit per key (for example an IP address). The counts live in this server instance's memory,
 * so on serverless hosting each instance counts separately. Add a firewall rule for a hard limit.
 */
export function rateLimit(key: string, limit = 20, windowMs = 60_000, now = Date.now()) {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - v[v.length - 1] >= windowMs) hits.delete(k);
  return { ok: true, retryAfter: 0 };
}
