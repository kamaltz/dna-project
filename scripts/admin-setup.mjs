import { createHash, randomBytes } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import {
  database,
  dataFolder,
  passwordHash,
  schema,
} from "../app/lib/database.mjs";

async function setup() {
  const db = database();
  const remote = Boolean(process.env.TURSO_DATABASE_URL);
  if (process.argv.includes("--production") && !remote)
    throw new Error("Turso produksi belum terhubung.");
  if (remote) await db.exec(schema);
  const exists = await db.prepare("SELECT id FROM admin").get();
  if (exists && !process.argv.includes("--reset")) {
    throw new Error(
      "Admin sudah ada. Gunakan npm run admin:setup -- --reset untuk mengganti kata sandi dan mengakhiri semua sesi.",
    );
  }
  if (process.argv.includes("--code")) {
    if (exists) throw new Error("Admin sudah aktif.");
    const code = randomBytes(24).toString("base64url");
    mkdirSync(dataFolder(), { recursive: true, mode: 0o700 });
    const file = join(
      dataFolder(),
      remote ? "kode-aktivasi-turso.txt" : "kode-aktivasi.txt",
    );
    writeFileSync(file, code + "\n", { mode: 0o600 });
    await db
      .prepare("INSERT OR REPLACE INTO activation (id,digest) VALUES (1,?)")
      .run(createHash("sha256").update(code).digest("hex"));
    console.log("Kode aktivasi tersimpan di", file);
    return;
  }
  if (!process.stdin.isTTY) throw new Error("Jalankan di terminal interaktif.");
  const silent = new Writable({
    write(_chunk, _encoding, done) {
      done();
    },
  });
  const input = createInterface({
    input: process.stdin,
    output: silent,
    terminal: true,
  });
  let password;
  try {
    console.log("Kata sandi admin baru (12–128 karakter, input tersembunyi)");
    password = await input.question("");
    if (password.trim().length < 12 || password.length > 128)
      throw new Error("Panjang kata sandi tidak valid.");
    console.log("Ulangi kata sandi");
    if (password !== (await input.question("")))
      throw new Error("Kata sandi tidak cocok.");
  } finally {
    input.close();
  }
  const salt = randomBytes(16).toString("hex");
  const hash = await passwordHash(password, salt);
  const insert = exists ? "INSERT OR REPLACE" : "INSERT";
  const sql = insert + " INTO admin (id,salt,hash) VALUES (1,?,?)";
  const args = [salt, hash.toString("hex")];
  if (remote) {
    await db.batch([
      { sql, args },
      "DELETE FROM activation",
      "DELETE FROM sessions",
    ]);
  } else {
    db.exec("BEGIN IMMEDIATE");
    db.prepare(sql).run(...args);
    db.exec("DELETE FROM activation; DELETE FROM sessions; COMMIT");
  }
  console.log("Admin siap. Buka /login dan masuk dengan kata sandi tadi.");
}

setup().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
