import { galleryDatabase } from "../../lib/database.mjs";
import { isAdmin } from "../../lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const detail = new URL(_request.url).searchParams.get("detail");
  const db = await galleryDatabase();
  const admin = Number(await isAdmin());
  const row =
    detail === null
      ? await db
          .prepare(
            "SELECT cover FROM works WHERE id=? AND (published=1 OR ?=1)",
          )
          .get(id, admin)
      : await db
          .prepare(
            `SELECT g.image AS cover FROM work_images g JOIN works w ON w.id=g.work_id
        WHERE w.id=? AND g.id=? AND (w.published=1 OR (w.published=0 AND ?=1))`,
          )
          .get(id, detail, admin);
  if (row?.cover instanceof ArrayBuffer) row.cover = new Uint8Array(row.cover);
  if (!(row?.cover instanceof Uint8Array))
    return new Response(null, { status: 404 });
  return new Response(new Uint8Array(row.cover), {
    headers: {
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
