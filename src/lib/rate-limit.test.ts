import { test } from "node:test";
import assert from "node:assert/strict";
import { allow, clientIp, firstToday } from "./rate-limit.ts";

function fakeStore() {
  const data = new Map<string, number>();
  const ttl = new Map<string, number>();
  return {
    data,
    ttl,
    async incr(k: string) { const n = (data.get(k) ?? 0) + 1; data.set(k, n); return n; },
    async expire(k: string, s: number) { ttl.set(k, s); },
    async set(k: string, _v: number, o: { ex: number; nx: true }) {
      if (data.has(k)) return null;
      data.set(k, 1); ttl.set(k, o.ex); return "OK";
    },
  };
}

const HOUR = 3600;

test("allows up to the limit per IP, then blocks until the next window", async () => {
  const s = fakeStore();
  for (let i = 0; i < 5; i++) assert.equal(await allow(s, "waitlist", "1.1.1.1", 5, HOUR, 0), true);
  assert.equal(await allow(s, "waitlist", "1.1.1.1", 5, HOUR, 0), false);
  assert.equal(await allow(s, "waitlist", "2.2.2.2", 5, HOUR, 0), true);
  assert.equal(await allow(s, "report", "1.1.1.1", 5, HOUR, 0), true);
  assert.equal(await allow(s, "waitlist", "1.1.1.1", 5, HOUR, HOUR * 1000), true);
  assert.deepEqual([...new Set(s.ttl.values())], [HOUR]);
});

test("allows when there is no store or the store fails", async () => {
  assert.equal(await allow(null, "report", "ip", 0, HOUR), true);
  const broken = { async incr(): Promise<number> { throw new Error("down"); }, async expire() {} };
  assert.equal(await allow(broken, "report", "ip", 0, HOUR), true);
});

test("firstToday is true once per key per day", async () => {
  const s = fakeStore();
  assert.equal(await firstToday(s, "welcome:a@b.co"), true);
  assert.equal(await firstToday(s, "welcome:a@b.co"), false);
  assert.equal(s.ttl.get("welcome:a@b.co"), 86400);
  assert.equal(await firstToday(null, "welcome:a@b.co"), true);
});

test("clientIp prefers x-real-ip, then the first x-forwarded-for hop", () => {
  const h = (o: Record<string, string>) => ({ get: (n: string) => o[n] ?? null });
  assert.equal(clientIp(h({ "x-real-ip": "9.9.9.9", "x-forwarded-for": "6.6.6.6" })), "9.9.9.9");
  assert.equal(clientIp(h({ "x-forwarded-for": "6.6.6.6, 7.7.7.7" })), "6.6.6.6");
  assert.equal(clientIp(h({})), "unknown");
});
