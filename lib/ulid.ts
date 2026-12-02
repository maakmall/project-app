import { randomBytes } from "node:crypto";

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** 26-char ULID: 48-bit timestamp + 80 random bits, Crockford base32 (sortable by creation time). */
export function ulid(now = Date.now()): string {
  let time = "";
  let t = now;
  for (let i = 0; i < 10; i++) {
    time = ALPHABET[t % 32] + time;
    t = Math.floor(t / 32);
  }
  const bytes = randomBytes(16);
  let rand = "";
  for (let i = 0; i < 16; i++) rand += ALPHABET[bytes[i] % 32];
  return time + rand;
}

export const isUlid = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9A-HJKMNP-TV-Z]{26}$/.test(v);
