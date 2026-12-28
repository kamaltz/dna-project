import { database } from "../../lib/database.mjs";
import { isAdmin } from "../../lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const row = await database()
    .prepare("SELECT cover FROM works WHERE id=? AND (published=1 OR ?=1)")
    .get(id, Number(await isAdmin()));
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
