// Fixed-window limits on the Upstash client from kv.ts. The client is passed in so
// this stays testable. No KV, or a KV error, means "allow".

interface CounterStore {
  incr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<unknown>;
}

interface OnceStore {
  set(key: string, value: number, opts: { ex: number; nx: true }): Promise<unknown>;
}

export async function allow(
  store: CounterStore | null,
  route: string,
  ip: string,
  limit: number,
  windowSec: number,
  now = Date.now(),
): Promise<boolean> {
  if (!store) return true;
  // The window number is part of the key, so a failed EXPIRE can't lock anyone out for good.
  const key = `rl:${route}:${ip}:${Math.floor(now / (windowSec * 1000))}`;
  try {
    const count = await store.incr(key);
    if (count === 1) await store.expire(key, windowSec);
    return count <= limit;
  } catch (err) {
    console.warn("[rate-limit] KV failed, allowing:", err);
    return true;
  }
}

/** True the first time a key is seen in 24 hours. */
export async function firstToday(store: OnceStore | null, key: string): Promise<boolean> {
  if (!store) return true;
  try {
    return (await store.set(key, 1, { ex: 86400, nx: true })) === "OK";
  } catch (err) {
    console.warn("[rate-limit] KV failed, allowing:", err);
    return true;
  }
}

export function clientIp(headers: { get(name: string): string | null }): string {
  return (
    headers.get("x-real-ip") ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
