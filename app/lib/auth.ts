import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { database, passwordHash } from "./database.mjs";

const cookieName = "dna-admin";
const lifetime = 8 * 60 * 60;
const digest = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export async function configured() {
  return Boolean(await database().prepare("SELECT id FROM admin").get());
}

export async function hasActivationCode() {
  return Boolean(await database().prepare("SELECT id FROM activation").get());
}

export async function activateAdmin(code: string, password: string) {
  const db = database();
  const fingerprint = digest(code);
  const valid = await db
    .prepare("SELECT 1 FROM activation WHERE digest=?")
    .get(fingerprint);
  if (!valid || (await configured())) return false;
  const salt = randomBytes(16).toString("hex");
  const hash = await passwordHash(password, salt);
  // Recheck the invitation atomically in case another request claimed it.
  const created = await db
    .prepare(
      `
    INSERT OR IGNORE INTO admin (id,salt,hash)
    SELECT 1,?,? FROM activation WHERE digest=?
  `,
    )
    .run(salt, hash.toString("hex"), fingerprint);
  if (!created.changes) return false;
  await db.exec("DELETE FROM activation");
  return true;
}

export async function isAdmin() {
  const token = (await cookies()).get(cookieName)?.value;
  return Boolean(
    token &&
    (await database()
      .prepare("SELECT 1 FROM sessions WHERE digest=? AND expires>?")
      .get(digest(token), Date.now())),
  );
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/login");
}

export async function signIn(password: string) {
  const db = database();
  const now = Date.now();
  // Reserve an attempt before doing expensive password verification.
  const admin = await db
    .prepare(
      `
    UPDATE admin SET attempts=CASE WHEN window_end<=? THEN 1 ELSE attempts+1 END,
      window_end=CASE WHEN window_end<=? THEN ? ELSE window_end END
    WHERE id=1 AND (window_end<=? OR attempts<8) RETURNING salt,hash
  `,
    )
    .get(now, now, now + 600000, now);
  if (!admin)
    return "Login belum tersedia. Coba lagi dalam 10 menit atau hubungi pemilik situs.";
  const hash = await passwordHash(password, String(admin.salt));
  if (!timingSafeEqual(hash, Buffer.from(String(admin.hash), "hex")))
    return "Kata sandi salah. Coba lagi.";

  const token = randomBytes(32).toString("hex");
  await db.prepare("DELETE FROM sessions WHERE expires<=?").run(now);
  const created = await db
    .prepare("INSERT INTO sessions SELECT ?,? FROM admin WHERE salt=?")
    .run(digest(token), now + lifetime * 1000, admin.salt);
  if (!created.changes) return "Akun berubah. Silakan masuk kembali.";
  await db
    .prepare("UPDATE admin SET attempts=0, window_end=0 WHERE salt=?")
    .run(admin.salt);
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: lifetime,
  });
  return "";
}

export async function clearSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token)
    await database()
      .prepare("DELETE FROM sessions WHERE digest=?")
      .run(digest(token));
  jar.delete(cookieName);
}
