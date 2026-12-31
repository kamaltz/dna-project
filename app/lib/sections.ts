export const icons = {
  design: "Desain",
  code: "Kode",
  support: "Komputer",
  network: "Jaringan",
  book: "Buku",
  spark: "Kreativitas",
  user: "Profil",
  globe: "Website",
  chat: "Pesan",
  whatsapp: "WhatsApp",
  email: "Email",
  phone: "Telepon",
  camera: "Instagram",
  location: "Lokasi",
  clock: "Waktu",
};

export type Row = {
  icon: keyof typeof icons;
  image?: string;
  label: string;
  detail: string;
  link: string;
};
export type SectionName = "about" | "contact";
export type SectionData = {
  title: string;
  description: string;
  linkedin?: string;
  github?: string;
  resume?: string;
  rows: Row[];
  revision: number;
};
export type Sections = Record<SectionName, SectionData>;

const email = "contact@dnaproject.id";

// Repair old email labels without replacing custom text like "Kirim pesan".
export function contactRow(row: Row): Row {
  const link = row.link.trim();
  if (
    /^mailto:/i.test(link) &&
    validLink(link) &&
    validLink("mailto:" + row.detail.trim())
  )
    return { ...row, detail: link.slice(7) };
  return row;
}
export const defaults: Sections = {
  about: {
    title: "Behind the DNA.",
    linkedin: "https://linkedin.com/in/dena-kamal",
    github: "https://github.com/kamaltz",
    description:
      "I'm an independent digital creator exploring the intersection of technology, design, and problem-solving. DNA Projects is where my ideas, expertise, and experiments come together.",
    rows: [
      {
        icon: "design",
        label: "Design",
        detail: "UI/UX, Graphic Design, dan desain produk digital printing",
        link: "/jasa",
      },
      {
        icon: "code",
        label: "Web Development",
        detail: "Website Responsif dan WordPress",
        link: "/jasa",
      },
      {
        icon: "network",
        label: "Solusi IT",
        detail: "Konsultasi, perangkat, dan jaringan",
        link: "/jasa",
      },
    ],
    revision: 0,
  },
  contact: {
    title: "Punya ide proyek?",
    description:
      "Ceritakan apa yang ingin Anda buat, tenggat waktu, dan perkiraan budget Anda. Saya akan membantu semua terwujud dengan desain dan teknologi yang tepat. Jika belum yakin, kita bisa mulai dari konsultasi gratis.",
    rows: [
      ...(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.match(/^62[0-9]{8,13}$/)
        ? [
            {
              icon: "whatsapp" as const,
              label: "WhatsApp",
              detail: "Diskusikan kebutuhan proyek Anda",
              link: "whatsapp",
            },
          ]
        : []),
      { icon: "email", label: "Email", detail: email, link: "mailto:" + email },
    ],
    revision: 0,
  },
};

export function validLink(link: string) {
  if (!link || link === "whatsapp" || link === "/jasa" || link === "/#karya")
    return true;
  if (
    /^mailto:[^\s?@]+@[^\s?@]+\.[^\s?@]+$/i.test(link) ||
    /^tel:\+?\d{6,15}$/.test(link)
  )
    return true;
  if (!/^https:\/\//i.test(link) || !URL.canParse(link)) return false;
  const url = new URL(link);
  return !url.username && !url.password;
}
