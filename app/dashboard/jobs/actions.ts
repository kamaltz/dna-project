"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "../../lib/auth";
import { database } from "../../lib/database.mjs";
import { stages, payments, maxPrice } from "./model";

function validDate(date: string) {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date);
  return !isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

export async function saveJob(form: FormData) {
  await requireAdmin();
  const read = (name: string) => String(form.get(name) ?? "").trim();
  const integer = (name: string) =>
    /^\d+$/.test(read(name)) ? Number(read(name)) : NaN;
  const id = integer("id"),
    revision = integer("revision");
  const title = read("title"),
    client = read("client"),
    description = read("description");
  const status = read("status"),
    estimate = read("estimate"),
    deadline = read("deadline"),
    issued = read("issued");
  const price = integer("price"),
    payment = read("payment");
  const paid =
    payment === "Lunas"
      ? price
      : payment === "Belum dibayar"
        ? 0
        : integer("paid");

  if (
    !Number.isSafeInteger(id) ||
    !Number.isSafeInteger(revision) ||
    !stages.includes(status) ||
    !payments.includes(payment)
  )
    return "Data job tidak valid. Muat ulang halaman.";
  if (
    !title ||
    title.length > 100 ||
    !client ||
    client.length > 100 ||
    !description ||
    description.length > 3000 ||
    !estimate ||
    estimate.length > 60
  )
    return "Isi judul, klien, deskripsi, dan estimasi sesuai batas karakter.";
  if (!validDate(issued) || !validDate(deadline))
    return "Periksa tanggal invoice dan deadline.";
  if (!Number.isSafeInteger(price) || price < 1 || price > maxPrice)
    return "Harga harus dalam rupiah penuh dan lebih dari nol.";
  if (payment === "Sebagian" && !(paid > 0 && paid < price))
    return "Pembayaran sebagian harus lebih dari nol dan kurang dari harga job.";

  const values = [
    title,
    client,
    description,
    price,
    paid,
    estimate,
    deadline,
    status,
    issued,
  ];
  const db = database();
  if (id) {
    const result = await db
      .prepare(
        `UPDATE jobs SET title=?,client=?,description=?,price=?,paid=?,estimate=?,deadline=?,status=?,issued=?,revision=revision+1
      WHERE id=? AND revision=?`,
      )
      .run(...values, id, revision);
    if (!result.changes)
      return "Job telah diubah di tab lain. Muat ulang sebelum menyimpan.";
  } else {
    await db
      .prepare(
        `INSERT INTO jobs (title,client,description,price,paid,estimate,deadline,status,issued)
      VALUES (?,?,?,?,?,?,?,?,?)`,
      )
      .run(...values);
  }
  revalidatePath("/dashboard/jobs");
  return "";
}
