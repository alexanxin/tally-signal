import { createHash, timingSafeEqual } from "node:crypto";

/** Constant-time check of an `Authorization: Bearer <key>` header. */
export function bearerMatches(header: string | null, expected: string): boolean {
  const provided = header?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!provided) return false;
  // Hash first: timingSafeEqual throws on unequal lengths.
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(provided), digest(expected));
}
