import { database } from "../../lib/database.mjs";

let ready: Promise<void> | undefined;

export async function POST(request: Request) {
  const id = request.headers.get("x-visitor-id");
  if (
    !id ||
    !/^[a-f0-9]{32}$/.test(id) ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return new Response(null, { status: 400 });
  try {
    const db = database();
    ready ??= Promise.resolve(
      db.exec(`
      CREATE TABLE IF NOT EXISTS visitors (id TEXT PRIMARY KEY, seen INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS visitor_peaks (slot INTEGER PRIMARY KEY, minute INTEGER NOT NULL, peak INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS visitors_seen ON visitors(seen);
    `),
    ).catch((error) => {
      ready = undefined;
      throw error;
    });
    await ready;
    const now = Date.now();
    const minute = Math.floor(now / 60000);
    // Keep only 15 minute slots, shared across browsers and worker instances.
    await db.batch([
      {
        sql: "INSERT INTO visitors(id, seen) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET seen=excluded.seen WHERE visitors.seen < excluded.seen - 10000",
        args: [id, now],
      },
      {
        sql: "INSERT INTO visitor_peaks(slot,minute,peak) SELECT ?, ?, count(*) FROM visitors WHERE seen > ? ON CONFLICT(slot) DO UPDATE SET minute=excluded.minute, peak=CASE WHEN minute=excluded.minute THEN max(peak,excluded.peak) ELSE excluded.peak END WHERE minute<=excluded.minute",
        args: [minute % 15, minute, now - 60000],
      },
    ]);
    const rows = await db
      .prepare(
        "SELECT minute,peak,(SELECT count(*) FROM visitors) AS total,(SELECT count(*) FROM visitors WHERE seen > ?) AS live FROM visitor_peaks WHERE minute BETWEEN ? AND ? ORDER BY minute",
      )
      .all(now - 60000, minute - 14, minute);
    const peaks = Array<number | null>(15).fill(null);
    for (const row of rows)
      peaks[Number(row.minute) - minute + 14] = Number(row.peak);
    return Response.json(
      {
        total: Number(rows[0].total),
        live: Number(rows[0].live),
        minute,
        peaks,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return new Response(null, { status: 503 });
  }
}
