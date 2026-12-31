import Link from "next/link";
import Image from "next/image";
import { BrandMark } from "../ui";
import { getSection } from "../lib/store";
import { validLink } from "../lib/sections";
import PrintResume from "./print";
import s from "./resume.module.css";

export const metadata = {
  title: "Dena Kamal D. · Full Stack Developer | DNA Projects",
};

export default async function Resume({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const en = (await searchParams).lang === "en";
  const t = (id: string, eng: string) => (en ? eng : id);
  const [about, contact] = await Promise.all([
    getSection("about"),
    getSection("contact"),
  ]);
  const email = contact.rows.find(
    (r) => r.link.startsWith("mailto:") && validLink(r.link),
  )?.link;
  const profiles = [
    ["LinkedIn", about.linkedin],
    ["GitHub", about.github],
    [email?.slice(7), email],
    [
      t("Dokumen", "Document"),
      about.resume?.startsWith("https://") ? about.resume : undefined,
    ],
  ];
  const projects: {
    name: string;
    date: string;
    text: string;
    repo?: string;
  }[] = [
    {
      name: "URBarber",
      date: t("Jun–Agu 2026", "Jun–Aug 2026"),
      text: t(
        "Saya merancang dan mengembangkan aplikasi reservasi barbershop dengan React Native dan Expo. Aplikasi menahan slot sementara dan mengonfirmasi pesanan setelah pembayaran terverifikasi di Midtrans Sandbox. Diuji dengan metode Black-Box testing.",
        "I designed and built a barbershop booking app with React Native and Expo. It temporarily holds a time slot and confirms the booking after payment verification in Midtrans Sandbox. Use Black-Box testing methods.",
      ),
    },
    {
      name: "PPID",
      date: "2025",
      text: t(
        "Bersama tim Diskominfo Garut, saya mengembangkan prototipe portal informasi publik berbasis Node.js. Petugas dapat masuk ke dasbor dan mengelola artikel sesuai hak akses masing-masing. Saya turut menguji dan deploy prototipe di server.",
        "I worked with Diskominfo Garut to build a Node.js prototype for a public information portal. Staff sign in to a dashboard and manage articles according to their permissions. I also helped test and deploy the prototype.",
      ),
    },
    {
      name: "AsupanKita",
      date: "2020–2022",
      text: t(
        "Saya mengembangkan dan merawat portal berita berbasis WordPress. Saya menata halaman berita dengan Elementor agar pembaca dapat menelusuri daftar berita dan membaca artikel lengkap.",
        "I built and maintained a WordPress news portal. I used Elementor to lay out the news feed and individual articles so readers could browse headlines and open full stories.",
      ),
    },
    {
      name: "Keepsmemo",
      date: "2020–2022",
      text: t(
        "Saya membuat undangan pernikahan digital berbasis WordPress. Saya menyusun informasi acara dalam halaman yang bisa dibagikan melalui tautan dan dibaca tamu dari ponsel.",
        "I created digital wedding invitations in WordPress. I arranged the event details on a shareable web page that guests could read on their phones.",
      ),
    },
    {
      name: t("Toko Perlengkapan Tenis", "Tennis Equipment Store"),
      date: "2020–2022",
      text: t(
        "Saya mengembangkan toko daring berbasis WordPress untuk perlengkapan tenis, mulai dari prototipe tampilan hingga halaman katalog produk. Saya menguji fungsi situs dan mengelola hosting melalui cPanel.",
        "I developed an online tennis equipment store in WordPress, from the first layout prototype to the product catalogue. I tested the site and managed its hosting through cPanel.",
      ),
    },
  ];
  const experience = [
    [
      t("Agu–Sep 2025 · Magang", "Aug–Sep 2025 · Internship"),
      "Diskominfo Garut",
      "Full Stack Web Developer",
      t(
        "Di tim PPID, saya mengembangkan alur masuk, dasbor, dan pengelolaan artikel dengan Node.js. Saya menerapkan hak akses berdasarkan peran petugas serta membantu tim menguji, memelihara, dan menerapkan prototipe di server.",
        "On the PPID team, I built the sign-in flow, dashboard and article management features in Node.js. I implemented permissions for different staff roles and helped test, maintain and deploy the prototype.",
      ),
    ],
    [
      t("Sep 2021–Des 2022", "Sep 2021–Dec 2022"),
      "Bagja Design Printing",
      t("Desainer Grafis", "Graphic Designer"),
      t(
        "Saya membuat desain untuk produk cetak digital serta mengelola katalog produk dan konten media sosial. Selain pekerjaan desain, saya mencatat transaksi setiap bulan.",
        "I designed artwork for digital print products and managed the product catalogue and social media content. I also maintained monthly transaction records.",
      ),
    ],
    [
      "2020–2022",
      t("Pengembang Web & WordPress", "Web & WordPress Developer"),
      "Freelance",
      t(
        "Saya menerjemahkan kebutuhan klien menjadi prototipe untuk portal berita, undangan pernikahan, dan toko daring. Saya menyesuaikan halaman dengan Elementor dan PHP, menguji fungsi situs, lalu mengelola hosting dan pemeliharaan melalui cPanel.",
        "I turned client requirements into prototypes for a news site, wedding invitations and an online store. I customised pages with Elementor and PHP, tested site functionality and managed hosting and maintenance through cPanel.",
      ),
    ],
    [
      t("Jul–Des 2020", "Jul–Dec 2020"),
      "Geotama · Cirebon",
      t("Teknisi Komputer", "Computer Technician"),
      t(
        "Saya memeriksa komputer, laptop, dan printer untuk membedakan kerusakan perangkat keras dari masalah perangkat lunak. Berdasarkan hasil diagnosis, saya memperbaiki perangkat atau menangani gangguan pada sistem dan aplikasi.",
        "I diagnosed problems with desktops, laptops and printers, distinguishing hardware faults from software issues. I repaired equipment and resolved operating system and application problems.",
      ),
    ],
    [
      t("2019 · Magang 3 bulan", "2019 · Three-month internship"),
      "PT Pindad · Bandung",
      "IT Support",
      t(
        "Saya membantu memasang dan mengonfigurasi jaringan, menelusuri penyebab gangguan koneksi, serta memasang dan merawat printer yang digunakan di tempat kerja.",
        "I helped install and configure network connections, traced connectivity problems and handled printer installation and maintenance for the workplace.",
      ),
    ],
  ];
  const skills = [
    [
      t("Bahasa & Web Interfaces", "Languages & Web Interfaces"),
      t(
        "Membangun antarmuka responsif dengan HTML, CSS, JavaScript, TypeScript, React.js, Next.js, Bootstrap, dan Tailwind CSS. Bahasa lain yang saya gunakan meliputi PHP, Python, dan SQL.",
        "I build responsive interfaces with HTML, CSS, JavaScript, TypeScript, React.js, Next.js, Bootstrap and Tailwind CSS. I also work with PHP, Python and SQL.",
      ),
    ],
    [
      t("Backend & Integrasi", "Backend & Integrations"),
      t(
        "Node.js, Laravel, dan REST API untuk layanan web. Di PPID saya menerapkan autentikasi dan kontrol akses berbasis peran (RBAC). Di URBarber saya menguji verifikasi pembayaran melalui Midtrans Sandbox.",
        "My web stack includes Node.js, Laravel and REST APIs. I implemented authentication and role-based access control (RBAC) for PPID and tested payment verification with Midtrans Sandbox for URBarber.",
      ),
    ],
    [
      t("Aplikasi Mobile", "Mobile Development"),
      t(
        "Mengembangkan alur reservasi dan penjadwalan URBarber dengan React Native dan Expo. Saya juga menggunakan Android Studio, membuat paket APK, dan mengenal Flutter.",
        "I built URBarber’s booking and scheduling flows with React Native and Expo. I also work with Android Studio, build APKs and have familiarity with Flutter.",
      ),
    ],
    [
      t("Basis data & Hosting", "Databases & Hosting"),
      t(
        "MySQL dan PostgreSQL untuk data relasional, serta Firebase, Cloud Firestore, Supabase, dan Vercel untuk aplikasi. Saya mengelola situs WordPress dan Elementor melalui cPanel.",
        "I work with MySQL and PostgreSQL for relational data and use Firebase, Cloud Firestore, Supabase and Vercel for applications. I manage WordPress and Elementor sites through cPanel.",
      ),
    ],
    [
      t("Dukungan Teknis", "IT Support"),
      t(
        "Diagnosis kerusakan perangkat keras dan gangguan aplikasi, instalasi sistem operasi dan driver, pencadangan data, serta pemeliharaan PC, laptop, dan printer.",
        "Hardware and application troubleshooting, operating system and driver installation, data backup and preventive care for PCs, laptops and printers.",
      ),
    ],
    [
      t("Jaringan & Sistem", "Networks & Systems"),
      t(
        "Konfigurasi dan pemecahan masalah LAN/WAN, TCP/IP, DNS, DHCP, VLAN, routing, dan switching. Lingkungan kerja mencakup MikroTik, Windows, Linux, Debian, virtualisasi, serta dasar keamanan jaringan dan firewall.",
        "LAN/WAN configuration and troubleshooting across TCP/IP, DNS, DHCP, VLANs, routing and switching. My background covers MikroTik, Windows, Linux, Debian, virtualisation and network security and firewall fundamentals.",
      ),
    ],
    [
      t("Analisis & Pengujian", "Analysis & Testing"),
      t(
        "Analisis kebutuhan, prototipe, dan dokumentasi teknis dengan UML, flowchart, serta ERD. Saya menguji fungsi dengan metode black-box dan menilai kemudahan penggunaan melalui System Usability Scale.",
        "Requirements analysis, prototyping and technical documentation using UML, flowcharts and ERDs. I use black-box tests to check functionality and the System Usability Scale to evaluate usability.",
      ),
    ],
    [
      t("Perangkat Kerja", "Working Tools"),
      t(
        "Corel Draw dan Photoshop untuk desain grafis, Figma untuk prototipe, dan Postman untuk pengujian API. Saya menggunakan VS Code, npm, Docker, dan Laragon untuk pengembangan serta Microsoft Office dan Google Workspace untuk dokumentasi.",
        "Corel Draw and Photoshop for graphic design, Figma for prototypes, and Postman for API testing. I use VS Code, npm, Docker, and Laragon for development and Microsoft Office and Google Workspace for documentation.",
      ),
    ],
    [
      "DevOps, CI/CD & Cloud Deployment",
      t(
        "Saya menggunakan Git dan GitHub untuk mengelola versi kode dan mengatur CI/CD agar perubahan pada branch produksi otomatis memicu build dan deployment ke Cloudflare Workers. Saya juga menggunakan Vercel, memahami kontainerisasi dengan Docker, mengatur variabel lingkungan, DNS, dan domain kustom, serta menelusuri kegagalan melalui log build.",
        "I use Git and GitHub for version control and configure CI/CD so pushes to the production branch automatically build and deploy the application to Cloudflare Workers. I also work with Vercel, understand Docker containerization, configure environment variables, DNS and custom domains, and investigate failures using build logs.",
      ),
    ],
  ];
  const credentials = [
    ["IT Specialist – Cybersecurity", "Certiport", "2026"],
    ["Network System Administrator", "BNSP", "2020"],
    ["Web Development", "Progate, Dicoding", "2023"],
  ];
  return (
    <main className={s.cv} lang={t("id", "en")}>
      <header className={s.bar}>
        <Link href="/#profil">
          <BrandMark />
          DNA Projects
        </Link>
        <nav aria-label={t("Bahasa", "Language")}>
          {["id", "en"].map((lang) => (
            <Link
              key={lang}
              href={"/resume?lang=" + lang}
              scroll={false}
              hrefLang={lang}
              aria-label={lang === "id" ? "Bahasa Indonesia" : "English"}
              aria-current={lang === t("id", "en") ? "page" : undefined}
            >
              {lang.toUpperCase()}
            </Link>
          ))}
        </nav>
        <PrintResume label={t("Cetak / PDF", "Print / PDF")} />
      </header>
      <div className={s.hero}>
        <div>
          <div className={s.label}>IT Generalist</div>
          <h1>
            Dena Kamal <span>D.</span>
          </h1>
          <p>
            {t(
              "Lulusan Informatika dengan pengalaman dalam pengembangan web, IT Support, serta desain grafis yang mencakup tanggung jawab pemasaran. Memiliki perpaduan antara landasan teknis, kemampuan bahasa Inggris tingkat lanjut, dan pengalaman kepemimpinan selama masa studi. Berkeinginan untuk berkontribusi dalam demonstrasi produk TI, komunikasi dengan pengguna, serta koordinasi antara tim bisnis dan tim teknis.",
              "Informatics graduate with experience in web development, IT Support, and graphic design with marketing responsibilities. Combines a technical foundation, advanced English, and student leadership experience. Seeking to support IT product demonstrations, user communication, and coordination between business and technical teams.",
            )}
          </p>
          <div className={s.links}>
            {profiles.map(
              ([label, url]) =>
                url &&
                validLink(url) && (
                  <a key={label} href={url}>
                    <span className={s.screenLabel}>{label} ↗</span>
                    <span className={s.printAddress}>
                      {url.replace(/^mailto:/i, "")}
                    </span>
                  </a>
                ),
            )}
          </div>
        </div>
        <Image
          src="/resume/studio.webp"
          width={1448}
          height={1086}
          alt=""
          loading="eager"
          unoptimized
        />
      </div>
      <section>
        <h2>
          <small>01</small>
          {t("Daftar Proyek", "Project History")}
        </h2>
        <ul className={s.projects}>
          {projects.map(({ name, text, repo, date }) => (
            <li key={name}>
              <div>
                <small>{date}</small>
                <h3>{name}</h3>
              </div>
              <div>
                <p>{text}</p>
                {repo && (
                  <a
                    href={"https://github.com/kamaltz/" + repo}
                    aria-label={t("Lihat kode ", "View code ") + name}
                  >
                    {t("Lihat kode", "View code")} ↗
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className={s.experience}>
        <h2>
          <small>02</small>
          {t("Pengalaman Kerja", "Work Experience")}
        </h2>
        <div>
          {experience.map(([date, company, role, description]) => (
            <article key={company}>
              <small>{date}</small>
              <h3>{company}</h3>
              <b>{role}</b>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>
      <section className={s.skills}>
        <h2>
          <small>03</small>
          {t("Keahlian Teknis", "Technical Skills")}
        </h2>
        <div>
          {skills.map(([name, text]) => (
            <article key={name}>
              <h3>{name}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2>
          <small>04</small>
          {t("Pendidikan", "Education")}
        </h2>
        <div className={s.study}>
          <article>
            <small>Sep 2022–Nov 2026</small>
            <h3>Institut Teknologi Garut</h3>
            <p>
              {t(
                "S1 Informatika (S.Kom) · Jaringan Komputer",
                "Bachelor of Informatics (S.Kom) · Computer Networking",
              )}
            </p>
            <b>{t("IPK 3,84 / 4,00", "GPA 3.84 / 4.00")}</b>
          </article>
          <article>
            <small>2017–2020</small>
            <h3>SMKN 3 Garut</h3>
            <p>
              {t(
                "Teknik Komputer dan Jaringan",
                "Computer and Network Engineering",
              )}
            </p>
          </article>
          <article>
            <small>{t("Prestasi · 2019", "Award · 2019")}</small>
            <h3>
              {t(
                "Juara 3 LKS Kabupaten Garut",
                "Third place · Garut Regency LKS",
              )}
            </h3>
            <p>IT Network Systems Administration</p>
          </article>
        </div>
      </section>
      <section className={s.credentials}>
        <h2>
          <small>05</small>
          {t("Sertifikasi & Pelatihan", "Certifications & Training")}
        </h2>
        <div>
          {credentials.map(([name, issuer, date]) => (
            <article key={name}>
              <h3>{name}</h3>
              <p>
                {issuer}
                {date && " · " + date}
              </p>
            </article>
          ))}
        </div>
      </section>
      <footer>
        <div>
          <h3>{t("Bahasa", "Languages")}</h3>
          <p>
            {t(
              "Bahasa Indonesia dan Sunda · Native",
              "Indonesian and Sundanese · Native",
            )}
          </p>
          <p>{t("Inggris", "English")} · EnglishScore 400 (CEFR B2)</p>
        </div>
        <div>
          <Link href="/#profil">
            ← {t("Kembali ke profil", "Back to profile")}
          </Link>
        </div>
      </footer>
    </main>
  );
}
