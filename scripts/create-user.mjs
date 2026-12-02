// Create a dashboard user, or reset the password of an existing one.
//
//   DATABASE_URL=... node scripts/create-user.mjs <email> "<name>"
//
// The password is read from the terminal (not echoed) or from the NEW_PASSWORD env var.
// The hash format must match lib/auth/password.ts.
import { randomBytes, scrypt } from "node:crypto";
import { createInterface } from "node:readline";
import { neon } from "@neondatabase/serverless";

const [email, name] = process.argv.slice(2);
if (!email || !name) {
  console.error('Usage: node scripts/create-user.mjs <email> "<name>"');
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

async function readPassword() {
  if (process.env.NEW_PASSWORD) return process.env.NEW_PASSWORD;
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  rl._writeToOutput = (s) => rl.output.write(s.includes("Password") ? s : "");
  const pw = await new Promise((resolve) => rl.question("Password: ", resolve));
  rl.close();
  process.stdout.write("\n");
  return pw;
}

const password = await readPassword();
if (password.length < 12) {
  console.error("Password must be at least 12 characters.");
  process.exit(1);
}

const N = 16384, R = 8, P = 1, KEYLEN = 64;
const salt = randomBytes(16);
const key = await new Promise((resolve, reject) =>
  scrypt(password, salt, KEYLEN, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 }, (err, k) =>
    err ? reject(err) : resolve(k),
  ),
);
const hash = `scrypt$${N}$${R}$${P}$${salt.toString("base64")}$${key.toString("base64")}`;

const sql = neon(process.env.DATABASE_URL);
const [row] = await sql`
  INSERT INTO users (name, email, password_hash)
  VALUES (${name}, ${email.toLowerCase()}, ${hash})
  ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash
  RETURNING id, (xmax = 0) AS created
`;
// Changing the password signs out every existing session of that user.
if (!row.created) await sql`DELETE FROM sessions WHERE user_id = ${row.id}`;
console.log(row.created ? `Created user ${email}` : `Updated password for ${email}`);
