"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { activateAdmin, clearSession, requireAdmin, signIn } from "./lib/auth";
import {
  removeContent,
  getSection,
  updateSection,
  getServices,
  getWorks,
  updateService,
  updateWork,
} from "./lib/store";
import { icons, validLink, type Row } from "./lib/sections";
import { randomUUID } from "node:crypto";
import { parseTags, tagError } from "./lib/services";
import { galleryLimit, type WorkImage, type Work } from "./lib/services";

export async function activate(_: string, form: FormData) {
  const code = form.get("code");
  const password = form.get("password");
  if (
    typeof password !== "string" ||
    password.trim().length < 12 ||
    password.length > 128
  )
    return "Gunakan 12–128 karakter untuk kata sandi.";
  if (password !== form.get("confirm"))
    return "Konfirmasi kata sandi tidak cocok.";
  if (typeof code !== "string" || !(await activateAdmin(code.trim(), password)))
    return "Kode tidak valid atau sudah digunakan. Periksa kode dan muat ulang halaman.";
  const error = await signIn(password);
  if (error) redirect("/login");
  redirect("/dashboard");
}

export async function login(_: string, form: FormData) {
  const password = form.get("password");
  if (typeof password !== "string" || !password || password.length > 128)
    return "Periksa kembali kata sandi.";
  const error = await signIn(password);
  if (error) return error;
  redirect("/dashboard");
}

export async function logout() {
  await clearSession();
  redirect("/login");
}

function field(form: FormData, name: string) {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

async function prepareImage(file: File, edge = 1920) {
  if (file.size > 5 * 1024 * 1024) throw new Error("oversize");
  const bytes = Buffer.from(await file.arrayBuffer());
  const allowed =
    bytes.subarray(0, 3).toString("hex") === "ffd8ff" ||
    bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" ||
    (bytes.subarray(0, 4).toString() === "RIFF" &&
      bytes.subarray(8, 12).toString() === "WEBP");
  if (!allowed) throw new Error("format");
  if (process.env.DNA_WORKER === "true") {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { IMAGES } = getCloudflareContext().env as unknown as {
      IMAGES: {
        info(input: ReadableStream): Promise<{ width: number; height: number }>;
        input(input: ReadableStream): {
          transform(options: {
            width: number;
            height: number;
            fit: "scale-down";
          }): {
            output(options: {
              format: "image/webp";
              quality: number;
            }): Promise<{ response(): Response }>;
          };
        };
      };
    };
    const { width, height } = await IMAGES.info(file.stream());
    if (!(width * height <= 25000000)) throw new Error("oversize");
    const result = await IMAGES.input(file.stream())
      .transform({ width: edge, height: edge, fit: "scale-down" })
      .output({ format: "image/webp", quality: 88 });
    return Buffer.from(await result.response().arrayBuffer());
  }
  const { default: sharp } = await import("sharp");
  return sharp(bytes, { limitInputPixels: 25000000 })
    .rotate()
    .resize(edge, edge, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 88 })
    .toBuffer();
}

export async function saveSection(form: FormData) {
  await requireAdmin();
  const section = field(form, "type");
  if (section !== "about" && section !== "contact")
    return { error: "Bagian tidak valid." };
  const current = await getSection(section);
  const conflict = {
    error: "Konten sudah berubah. Muat ulang sebelum menyimpan.",
  };
  if (String(current.revision) !== field(form, "revision")) return conflict;
  const title = field(form, "title"),
    description = field(form, "description");
  const count = Number(field(form, "count"));
  if (!title || title.length > 90 || !description || description.length > 900)
    return { error: "Isi judul dan deskripsi sesuai batas karakter." };
  if (!Number.isInteger(count) || count < 1 || count > 6)
    return { error: "Tambahkan 1–6 item." };
  const profile =
    section === "about"
      ? {
          linkedin: field(form, "linkedin"),
          github: field(form, "github"),
          resume: field(form, "resume"),
        }
      : {};
  for (const url of Object.values(profile)) {
    if (
      url &&
      (url.length > 1024 || !url.startsWith("https://") || !validLink(url))
    )
      return { error: "Gunakan URL HTTPS untuk tautan profil dan resume." };
  }
  const rows: Row[] = [];
  for (let i = 0; i < count; i++) {
    const label = field(form, "label" + i),
      detail = field(form, "detail" + i),
      link = field(form, "link" + i);
    const icon = field(form, "icon" + i) as Row["icon"];
    if (
      !label ||
      label.length > 60 ||
      !detail ||
      detail.length > 160 ||
      !Object.hasOwn(icons, icon)
    )
      return {
        error: `Periksa nama, keterangan, dan ikon pada item ${i + 1}.`,
      };
    if (link.length > 1024 || !validLink(link))
      return {
        error: `Periksa tautan pada item ${i + 1}. Gunakan HTTPS, mailto:, tel:, whatsapp, /jasa atau /#karya.`,
      };
    const row: Row = { label, detail, link, icon };
    const image = field(form, "image" + i);
    if (image) {
      if (current.rows.some((saved) => saved.image === image))
        row.image = image;
      else {
        if (
          image.length > 700000 ||
          !/^data:image\/(jpeg|png|webp);base64,/.test(image)
        )
          return {
            error: "Ikon harus berupa JPG, PNG, atau WebP hingga 512 KB.",
          };
        try {
          const bytes = Buffer.from(image.split(",")[1], "base64");
          if (bytes.length > 524288)
            return { error: "Ukuran ikon maksimal 512 KB." };
          const encoded = await prepareImage(
            new File([new Uint8Array(bytes)], "icon"),
            160,
          );
          row.image = "data:image/webp;base64," + encoded.toString("base64");
        } catch {
          return { error: `Gambar item ${i + 1} tidak dapat dibaca.` };
        }
      }
    }
    rows.push(row);
  }
  if (
    !(await updateSection(section, {
      ...profile,
      title,
      description,
      rows,
      revision: current.revision,
    }))
  )
    return conflict;
  revalidatePath("/");
  revalidatePath("/dashboard");
  return { error: "" };
}

export async function saveContent(
  form: FormData,
): Promise<{ error: string; id?: string }> {
  await requireAdmin();
  const type = field(form, "type");
  if (type !== "work" && type !== "service")
    return { error: "Jenis konten tidak valid." };
  const items = type === "work" ? await getWorks() : await getServices();
  const id = field(form, "id");
  const previous = items.find((item) => item.id === id);
  const revision = Number(field(form, "revision"));
  const conflict = {
    error:
      "Konten sudah berubah. Muat ulang halaman untuk melihat versi terbaru.",
  };
  if (
    !form.has("id") ||
    !form.has("revision") ||
    (id ? previous?.revision !== revision : revision !== 0)
  )
    return conflict;

  if (field(form, "operation") === "delete") {
    if (!previous || !(await removeContent(type, id, revision)))
      return conflict;
    revalidatePath(type === "work" ? "/" : "/jasa");
    if (type === "work") revalidatePath("/portfolio/" + id);
    revalidatePath("/dashboard");
    return { id, error: "" };
  }
  const name = field(form, "name"),
    category = field(form, "category"),
    summary = field(form, "summary");
  const position = Number(field(form, "position"));
  if (
    !name ||
    name.length > 80 ||
    !category ||
    category.length > 32 ||
    category.toLowerCase() === "semua"
  )
    return {
      error:
        "Isi nama dan kategori. Nama kategori “Semua” khusus untuk filter.",
    };
  if (!summary || summary.length > 300)
    return { error: "Isi deskripsi antara 1 dan 300 karakter." };
  if (!Number.isInteger(position) || position < 1 || position > 9999)
    return { error: "Nomor urut harus antara 1 dan 9999." };
  const content = {
    id: id || randomUUID(),
    name,
    category,
    summary,
    position,
    revision,
    published: form.get("published") === "on",
  };
  try {
    if (type === "service") {
      const kind = field(form, "kind"),
        prompt = field(form, "prompt");
      const min = Number(field(form, "min"));
      const max =
        kind === "range"
          ? Number(field(form, "max"))
          : kind === "fixed"
            ? min
            : 0;
      if (!prompt || prompt.length > 100)
        return { error: "Isi pertanyaan untuk brief, maksimal 100 karakter." };
      if (
        !["range", "fixed", "from"].includes(kind) ||
        !Number.isSafeInteger(min) ||
        min < 1 ||
        min > 999999999 ||
        !Number.isSafeInteger(max) ||
        max > 999999999 ||
        (kind === "range" && max <= min)
      )
        return {
          error:
            "Gunakan rupiah bulat antara 1 dan 999.999.999. Harga akhir harus lebih tinggi dari harga awal.",
        };
      if (
        !(await updateService({
          ...content,
          prompt,
          min,
          max,
          confirmed: form.get("confirmed") === "on",
        }))
      )
        return conflict;
    } else {
      const url = field(form, "url");
      const tags = form.has("tags")
        ? parseTags(field(form, "tags"))
        : ((previous as Work | undefined)?.tags ?? []);
      const invalidTags = tagError(tags);
      if (invalidTags) return { error: invalidTags };
      const details = field(form, "details"),
        approach = field(form, "approach"),
        caption = field(form, "caption");
      if (
        details.length > 2400 ||
        approach.length > 2400 ||
        caption.length > 300
      )
        return {
          error:
            "Detail dan pendekatan maksimal 2.400 karakter per kolom. Keterangan gambar maksimal 300 karakter.",
        };
      if (
        url &&
        (url.length > 1024 ||
          !URL.canParse(url) ||
          new URL(url).protocol !== "https:" ||
          new URL(url).username ||
          new URL(url).password)
      )
        return {
          error: "Masukkan tautan proyek HTTPS yang valid atau kosongkan.",
        };
      const file = form.get("cover");
      const existing = (previous as Work | undefined)?.gallery ?? [];
      const gallery: (WorkImage & { bytes?: Buffer })[] = [];
      const ids = form.getAll("galleryId");
      const captions = form.getAll("galleryCaption");
      if (ids.length > galleryLimit || ids.length !== captions.length)
        return { error: "Periksa jumlah gambar dan keterangannya." };
      if (!form.has("galleryEditor")) gallery.push(...existing);
      else {
        let total = file instanceof File ? file.size : 0;
        for (const [index, key] of ids.entries()) {
          const caption = String(captions[index]).trim();
          if (caption.length > 300)
            return { error: "Keterangan gambar maksimal 300 karakter." };
          if (key !== "") {
            if (
              typeof key !== "string" ||
              !existing.some((g) => g.id === key) ||
              gallery.some((g) => g.id === key)
            )
              return conflict;
            gallery.push({ id: key, caption });
            continue;
          }
          const upload = form.get("detail-" + index);
          if (!(upload instanceof File) || !upload.size)
            return { error: "Pilih file gambar detail." };
          total += upload.size;
          if (total > 5 * 1024 * 1024)
            return {
              error: "Total unggahan baru maksimal 5 MB per penyimpanan.",
            };
          try {
            gallery.push({
              id: randomUUID(),
              caption,
              bytes: await prepareImage(upload),
            });
          } catch {
            return {
              error: `Gambar detail ${index + 1} gagal dibaca. Gunakan JPG, PNG, atau WebP hingga 25 megapiksel.`,
            };
          }
        }
      }
      let cover: Buffer | null = null;
      if (file instanceof File && file.size) {
        try {
          cover = await prepareImage(file);
        } catch {
          return {
            error:
              "Gambar gagal dibaca. Gunakan JPG, PNG, atau WebP maksimal 5 MB dan 25 megapiksel.",
          };
        }
      }
      if (!previous && !cover)
        return { error: "Unggah gambar untuk karya baru." };
      if (
        !(await updateWork(
          { ...content, details, approach, caption, tags, url, image: "" },
          cover,
          gallery,
        ))
      )
        return conflict;
    }
  } catch {
    return { error: "Perubahan belum tersimpan. Coba lagi." };
  }
  revalidatePath(type === "work" ? "/" : "/jasa");
  if (type === "work") revalidatePath("/portfolio/" + content.id);
  revalidatePath("/dashboard");
  return { error: "", id: content.id };
}
