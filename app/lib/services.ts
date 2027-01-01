export type Content = {
  id: string;
  name: string;
  category: string;
  summary: string;
  published: boolean;
  position: number;
  revision: number;
};

export const galleryLimit = 8;
export function parseTags(value: string) {
  const seen = new Set<string>();
  return value
    .split(",")
    .map((tag) => tag.trim().replace(/\s+/g, " "))
    .filter((tag) => {
      const key = tag.toLowerCase();
      if (!tag || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

export function tagError(tags: string[]) {
  if (tags.length > 12) return "Maksimal 12 tag per karya.";
  if (tags.some((tag) => tag.length > 40))
    return "Setiap tag maksimal 40 karakter.";
  return "";
}
export type WorkImage = { id: string; caption: string };
export function detailImage(workId: string, id: string) {
  return `/karya/${workId}?detail=${id}`;
}
export type Work = Content & {
  tags?: string[];
  gallery?: WorkImage[];
  image: string;
  url: string;
  details?: string;
  approach?: string;
  caption?: string;
};

export type Service = Content & {
  min: number;
  max: number;
  prompt: string;
  confirmed: boolean;
};

export const defaults = [
  {
    id: "uiux",
    name: "Desain UI/UX",
    category: "Design",
    min: 350000,
    max: 900000,
    summary:
      "Rancang alur dan antarmuka digital yang jelas dan mudah digunakan.",
    prompt: "Jumlah layar dan platform",
  },
  {
    id: "graphic",
    name: "Desain grafis",
    category: "Design",
    min: 150000,
    max: 150000,
    summary: "Materi visual untuk kebutuhan digital, promosi, atau identitas.",
    prompt: "Ukuran dan format desain",
  },
  {
    id: "website",
    name: "Website",
    category: "Web",
    min: 500000,
    max: 0,
    summary: "Website responsif yang disusun sesuai tujuan dan konten utama.",
    prompt: "Halaman dan fitur utama",
  },
  {
    id: "wordpress",
    name: "WordPress",
    category: "Web",
    min: 400000,
    max: 0,
    summary:
      "Setup dan penyesuaian situs WordPress untuk mulai mengelola konten.",
    prompt: "Domain, hosting, dan fitur",
  },
  {
    id: "consultation",
    name: "Konsultasi IT",
    category: "IT Support",
    min: 75000,
    max: 75000,
    summary:
      "Diskusikan kendala atau pilihan teknologi bersama secara terarah.",
    prompt: "Topik konsultasi",
  },
  {
    id: "remote-support",
    name: "Bantuan jarak jauh",
    category: "IT Support",
    min: 100000,
    max: 0,
    summary:
      "Bantuan awal untuk kendala software dan perangkat melalui sesi jarak jauh.",
    prompt: "Perangkat dan gejala",
  },
  {
    id: "diagnosis",
    name: "Diagnosis software & hardware",
    category: "IT Support",
    min: 100000,
    max: 300000,
    summary:
      "Pemeriksaan awal untuk membantu memperjelas sumber kendala perangkat.",
    prompt: "Jenis perangkat dan kendala",
  },
  {
    id: "network",
    name: "Konfigurasi & perawatan jaringan",
    category: "IT Support",
    min: 200000,
    max: 0,
    summary:
      "Konfigurasi atau pengecekan jaringan untuk kebutuhan rumah maupun kerja.",
    prompt: "Perangkat dan jumlah pengguna",
  },
  {
    id: "print",
    name: "Desain produk cetak",
    category: "Design",
    min: 125000,
    max: 350000,
    summary:
      "Persiapkan desain untuk materi cetak dengan ukuran dan format yang sesuai.",
    prompt: "Produk dan ukuran cetak",
  },
  {
    id: "mentoring",
    name: "Mentoring kode",
    category: "Learning",
    min: 100000,
    max: 100000,
    summary:
      "Belajar konsep atau praktik pemrograman dengan topik yang disepakati.",
    prompt: "Bahasa dan materi belajar",
  },
].map((service, index): Service => ({
  ...service,
  confirmed: false,
  revision: 0,
  position: index + 1,
  published: true,
}));

export const rp = (n: number) =>
  "Rp" + new Intl.NumberFormat("id-ID").format(n);

export function priceLabel(service: Service) {
  const start = rp(service.min);
  if (!service.max) return `Mulai ${start}`;
  if (service.max === service.min) return start;
  return `${start} – ${rp(service.max)}`;
}
