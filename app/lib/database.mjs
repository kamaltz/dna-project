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

const tagsSchema = `CREATE TABLE IF NOT EXISTS work_tags (
  work_id TEXT NOT NULL, position INTEGER NOT NULL, tag TEXT NOT NULL,
  PRIMARY KEY(work_id, position)
)`;
const gallerySchema = `CREATE TABLE IF NOT EXISTS work_images (
  work_id TEXT NOT NULL, id TEXT NOT NULL, position INTEGER NOT NULL,
  caption TEXT NOT NULL, image BLOB NOT NULL, PRIMARY KEY(work_id,id)
)`;

export const schema = `
    ${gallerySchema};
    ${tagsSchema};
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
`;

// libSQL uses HTTP on serverless hosts. Keep the native SQLite backend for local
// development and keep production credentials out of the client bundle.
function remoteDatabase(url, authToken) {
  if (!authToken || !/^(libsql|https):\/\//.test(url))
    throw new Error("Konfigurasi Turso tidak lengkap.");
  const client = import("@libsql/client/web").then(({ createClient }) =>
    createClient({ url, authToken }),
  );
  return {
    prepare(sql) {
      const execute = async (args) => (await client).execute({ sql, args });
      return {
        async get(...args) {
          return (await execute(args)).rows[0];
        },
        async all(...args) {
          return (await execute(args)).rows;
        },
        async run(...args) {
          return { changes: (await execute(args)).rowsAffected };
        },
      };
    },
    async exec(sql) {
      await (await client).executeMultiple(sql);
    },
    async batch(statements) {
      const results = await (await client).batch(statements, "write");
      return results.map((result) => result.rowsAffected);
    },
  };
}

let db;
let galleryReady;
// Existing Turso installations predate the gallery. Initialize once per worker.
export async function galleryDatabase() {
  const connection = database();
  if (!connection.local) {
    galleryReady ??= connection
      .batch([gallerySchema, tagsSchema])
      .catch((error) => {
        galleryReady = undefined;
        throw error;
      });
    await galleryReady;
  }
  return connection;
}

export function database() {
  if (db) return db;
  const { TURSO_DATABASE_URL: url, TURSO_AUTH_TOKEN: token } = process.env;
  const serverless =
    process.env.DNA_WORKER === "true" ||
    process.env.VERCEL === "1" ||
    process.env.NETLIFY === "true" ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
  if (url || token || serverless) {
    db = remoteDatabase(url, token);
    return db;
  }
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
  const folder = dataFolder();
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const connection = new DatabaseSync(join(folder, "catalog.sqlite"));
  connection.exec(`
    PRAGMA busy_timeout = 3000;
    ${schema}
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
  db = {
    local: true,
    prepare: connection.prepare.bind(connection),
    exec: connection.exec.bind(connection),
    batch(statements) {
      connection.exec("BEGIN IMMEDIATE");
      try {
        const counts = statements.map(
          ({ sql, args }) => connection.prepare(sql).run(...args).changes,
        );
        connection.exec("COMMIT");
        return counts;
      } catch (error) {
        connection.exec("ROLLBACK");
        throw error;
      }
    },
  };
  return db;
}
