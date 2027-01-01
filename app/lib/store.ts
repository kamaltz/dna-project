import "server-only";
import {
  contactRow,
  defaults as sectionDefaults,
  type SectionData,
  type SectionName,
} from "./sections";
import { database } from "./database.mjs";
import { defaults, type Content, type Service, type Work } from "./services";

export async function getSection(id: SectionName): Promise<SectionData> {
  const row = await database()
    .prepare("SELECT data, revision FROM sections WHERE id=?")
    .get(id);
  if (!row) return sectionDefaults[id];
  const data: SectionData = JSON.parse(String(row.data));
  if (id === "about") {
    const defaults = sectionDefaults.about;
    data.github ??= defaults.github;
    data.linkedin ??= defaults.linkedin;
    if (data.title.trim().replace(/\s+/g, " ") === "Halo, saya Dena Kamal.")
      data.title = defaults.title;
    if (
      data.description.trim() ===
        "I'm an independent digital creator exploring the intersection of technology, design, and problem-solving. DNA Projects is where my ideas, expertise, and experiments come together." ||
      data.description.replace(/\r\n/g, "\n") ===
        "Saya lulusan Teknik Informatika yang mempunyai passion di bidang desain interface, web development, dan hal yang terkait dengan komputer.\n\nSaya mulai dengan memahami cara kebutuhan Anda. Dari sana, kita bisa menentukan apa yang perlu dirancang, dibangun, atau diperbaiki."
    )
      data.description = defaults.description;
  }
  if (id === "contact") {
    if (
      data.description.trim() ===
      "Ceritakan apa yang ingin Anda buat, tenggat waktu, dan perkiraan budget Anda. Saya akan membantu semua terwujud dengan desain dan teknologi yang tepat. Jika belum yakin, kita bisa mulai dari konsultasi gratis."
    )
      data.description = sectionDefaults.contact.description;
    data.rows = data.rows.map(contactRow);
  }
  return { ...data, revision: Number(row.revision) };
}

export async function updateSection(id: SectionName, data: SectionData) {
  const { revision, ...content } = data;
  if (id === "contact") content.rows = content.rows.map(contactRow);
  const value = JSON.stringify(content);
  const db = database();
  const change = revision
    ? await db
        .prepare(
          "UPDATE sections SET data=?,revision=revision+1 WHERE id=? AND revision=?",
        )
        .run(value, id, revision)
    : await db
        .prepare(
          "INSERT OR IGNORE INTO sections(id,data,revision) VALUES (?,?,1)",
        )
        .run(id, value);
  return change.changes === 1;
}

const concepts: Work[] = [
  {
    id: "glass",
    name: "Glass Portal",
    category: "Web",
    summary:
      "Konsep beranda DNA Projects dengan tipografi tebal dan bentuk kaca transparan.",
    details:
      "Bagaimana memperkenalkan studio yang menangani desain, web, dan layanan IT dalam satu layar? Glass Portal menempatkan nama studio di titik fokus, diikuti satu kalimat pendek yang merangkum ketiga bidang tersebut.",
    approach:
      "Lengkungan kaca membingkai huruf tanpa menutupi nama studio. Warna biru pada tepi kaca mengarahkan mata ke bawah, menuju navigasi dan pilihan karya. Ruang kosong di tengah menjaga teks tetap terbaca di antara pantulan yang rapat.",
    caption:
      "Studi konsep beranda dan transisi dari identitas studio menuju galeri karya.",
  },
  {
    id: "play",
    name: "Day & Night",
    category: "Desain grafis",
    summary:
      "Dua palet warna untuk satu identitas studio, dari krem hangat hingga ungu gelap.",
    details:
      "Day & Night mengeksplorasi bagaimana suasana sebuah halaman berubah ketika warna latar berganti. Dua rancangan berdampingan memperlihatkan susunan yang sama sehingga efek warna pada judul, ilustrasi, dan tombol bisa dibandingkan secara langsung.",
    approach:
      "Ilustrasi komputer, lampu meja, dan kartu proyek mempertahankan posisi yang sama di kedua versi. Aksen oranye menandai tindakan utama. Warna teks berubah dari ungu tua ke krem agar judul tetap menonjol saat latar menggelap.",
    caption:
      "Perbandingan tema terang dan gelap pada judul, ilustrasi, dan kartu karya.",
  },
  {
    id: "mobile",
    name: "Brief Studio",
    category: "UI/UX",
    summary:
      "Konsep alur pemesanan di ponsel, dari memilih jasa hingga meninjau brief.",
    details:
      "Brief Studio memecah proses pemesanan menjadi dua keputusan. Pengunjung menentukan layanan sesuai budget terlebih dahulu, kemudian menjelaskan kebutuhan dan referensi visual untuk layanan yang dipilih.",
    approach:
      "Nominal budget dan pilihan jasa berada dalam satu kelompok. Pada layar berikutnya, label tetap terlihat di atas setiap kolom. Tombol oranye di bagian bawah memberi petunjuk yang konsisten tentang langkah selanjutnya.",
    caption:
      "Dua layar konsep untuk memilih layanan dan menyusun brief desain. Angka pada ilustrasi hanya contoh.",
  },
].map((concept, index) => ({
  ...concept,
  url: "",
  image: "/" + concept.id + ".png",
  position: index + 1,
  revision: 0,
  published: true,
}));

function byPosition(a: Content, b: Content) {
  return a.position - b.position || a.name.localeCompare(b.name, "id");
}

// Unsaved defaults have revision 0. Edited records override them by stable id.
export async function getServices(): Promise<Service[]> {
  const items = new Map(defaults.map((item) => [item.id, item]));
  for (const row of await database().prepare("SELECT * FROM services").all()) {
    const id = String(row.id);
    if (Number(row.published) === -1) {
      items.delete(id);
      continue;
    }
    const original = items.get(id);
    items.set(id, {
      id,
      name: String(row.name ?? original?.name),
      category: String(row.category ?? original?.category),
      prompt: String(row.prompt ?? original?.prompt),
      position: Number(row.position ?? original?.position),
      summary: String(row.summary),
      min: Number(row.min),
      max: Number(row.max),
      confirmed: Boolean(row.confirmed),
      published: Boolean(row.published),
      revision: Number(row.revision),
    });
  }
  return Array.from(items.values()).sort(byPosition);
}

export async function getWorks(): Promise<Work[]> {
  const items = new Map(concepts.map((item) => [item.id, item]));
  const rows = await database()
    .prepare(
      `
    SELECT id,name,category,summary,details,approach,caption,url,position,published,revision, cover IS NOT NULL AS uploaded
    FROM works
  `,
    )
    .all();
  for (const row of rows) {
    const id = String(row.id);
    if (Number(row.published) === -1) {
      items.delete(id);
      continue;
    }
    items.set(id, {
      id,
      name: String(row.name),
      category: String(row.category),
      summary: String(row.summary),
      details: String(row.details ?? ""),
      approach: String(row.approach ?? ""),
      caption: String(row.caption ?? ""),
      url: String(row.url),
      position: Number(row.position),
      published: Boolean(row.published),
      revision: Number(row.revision),
      image: row.uploaded
        ? `/karya/${id}?v=${row.revision}`
        : "/" + id + ".png",
    });
  }
  return Array.from(items.values()).sort(byPosition);
}

export async function updateService(service: Service) {
  const {
    id,
    name,
    category,
    summary,
    min,
    max,
    confirmed,
    revision,
    prompt,
    published,
    position,
  } = service;
  const db = database();
  const args = [
    name,
    category,
    summary,
    min,
    max,
    Number(confirmed),
    prompt,
    Number(published),
    position,
    id,
  ];
  const result = revision
    ? await db
        .prepare(
          `UPDATE services SET name=?,category=?,summary=?,min=?,max=?,confirmed=?,prompt=?,published=?,position=?,revision=revision+1
        WHERE id=? AND revision=?`,
        )
        .run(...args, revision)
    : await db
        .prepare(
          `INSERT OR IGNORE INTO services (name,category,summary,min,max,confirmed,prompt,published,position,id,revision)
        VALUES (?,?,?,?,?,?,?,?,?,?,1)`,
        )
        .run(...args);
  return result.changes === 1;
}

export async function updateWork(work: Work, cover: Buffer | null) {
  const { id, name, category, summary, url, position, published, revision } =
    work;
  const args = [
    name,
    category,
    summary,
    work.details ?? "",
    work.approach ?? "",
    work.caption ?? "",
    url,
    position,
    Number(published),
    cover,
    id,
  ];
  const db = database();
  const result = revision
    ? await db
        .prepare(
          `UPDATE works SET name=?,category=?,summary=?,details=?,approach=?,caption=?,url=?,position=?,published=?,cover=coalesce(?,cover),revision=revision+1
        WHERE id=? AND revision=?`,
        )
        .run(...args, revision)
    : await db
        .prepare(
          `INSERT OR IGNORE INTO works (name,category,summary,details,approach,caption,url,position,published,cover,id,revision)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,1)`,
        )
        .run(...args);
  return result.changes === 1;
}

// Built-in entries would reappear from defaults after a plain DELETE.
// Keep only a marker for those IDs, erasing all custom values and images.
export async function removeContent(
  type: "work" | "service",
  id: string,
  revision: number,
) {
  const work = type === "work";
  const builtIn = (work ? concepts : defaults).some((item) => item.id === id);
  const table = work ? "works" : "services";
  const db = database();
  if (!builtIn) {
    return (
      (
        await db
          .prepare("DELETE FROM " + table + " WHERE id=? AND revision=?")
          .run(id, revision)
      ).changes === 1
    );
  }
  if (!revision) {
    const sql = work
      ? "INSERT OR IGNORE INTO works(id,name,category,summary,url,position,published,revision) VALUES (?,'','','','',0,-1,1)"
      : "INSERT OR IGNORE INTO services(id,summary,min,max,confirmed,published,revision) VALUES (?,'',0,0,0,-1,1)";
    return (await db.prepare(sql).run(id)).changes === 1;
  }
  const erase = work
    ? "url='',details=NULL,approach=NULL,caption=NULL,cover=NULL"
    : "min=0,max=0,confirmed=0,prompt=NULL";
  return (
    (
      await db
        .prepare(
          "UPDATE " +
            table +
            " SET " +
            erase +
            ",name='',summary='',category='',position=0,published=-1,revision=revision+1 WHERE id=? AND revision=? AND published<>-1",
        )
        .run(id, revision)
    ).changes === 1
  );
}
