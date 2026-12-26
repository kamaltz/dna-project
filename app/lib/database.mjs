import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { scrypt } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);

export function passwordHash(password, salt) {
  return derive(password, salt, 64, {
    N: 65536,
    r: 8,
    p: 2,
    maxmem: 128 * 1024 ** 2,
  });
}

export function dataFolder() {
  return process.env.DNA_DATA_DIR || join(process.cwd(), ".dna");
}

let db;
export function database() {
  if (db) return db;
  const folder = dataFolder();
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const connection = new DatabaseSync(join(folder, "catalog.sqlite"));
  connection.exec(`
    PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS admin (
      id INTEGER PRIMARY KEY CHECK(id=1), salt TEXT NOT NULL, hash TEXT NOT NULL,
      attempts INTEGER DEFAULT 0, window_end INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL, client TEXT NOT NULL, description TEXT NOT NULL,
      price INTEGER NOT NULL CHECK(price > 0),
      paid INTEGER NOT NULL CHECK(paid BETWEEN 0 AND price),
      estimate TEXT NOT NULL, deadline TEXT NOT NULL, status TEXT NOT NULL,
      issued TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS sections (
      id TEXT PRIMARY KEY, data TEXT NOT NULL, revision INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS activation (
      id INTEGER PRIMARY KEY CHECK(id=1), digest TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY, summary TEXT NOT NULL, min INTEGER NOT NULL, max INTEGER NOT NULL,
      confirmed INTEGER NOT NULL, revision INTEGER NOT NULL,
      name TEXT, category TEXT, prompt TEXT, position INTEGER, published INTEGER DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS works (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, summary TEXT NOT NULL,
      url TEXT NOT NULL, position INTEGER NOT NULL, published INTEGER NOT NULL,
      revision INTEGER NOT NULL, cover BLOB, details TEXT, approach TEXT, caption TEXT
    );
  `);
  // Preserve prices and descriptions saved by the original service editor.
  connection.exec("BEGIN IMMEDIATE");
  try {
    const columns = connection.prepare("PRAGMA table_info(services)").all();
    if (!columns.some((column) => column.name === "name")) {
      connection.exec(`
        ALTER TABLE services ADD COLUMN name TEXT;
        ALTER TABLE services ADD COLUMN category TEXT;
        ALTER TABLE services ADD COLUMN prompt TEXT;
        ALTER TABLE services ADD COLUMN position INTEGER;
        ALTER TABLE services ADD COLUMN published INTEGER DEFAULT 1;
      `);
    }
    const workColumns = connection.prepare("PRAGMA table_info(works)").all();
    for (const field of ["details", "approach", "caption"]) {
      if (!workColumns.some((column) => column.name === field)) {
        connection.exec(`ALTER TABLE works ADD COLUMN ${field} TEXT`);
      }
    }
    connection.exec("COMMIT");
  } catch (error) {
    connection.exec("ROLLBACK");
    connection.close();
    throw error;
  }
  db = connection;
  return db;
}
