import { Icon } from "./ui";

const steps = [
  {
    title: "Tentukan Tujuan",
    body: "Apa yang perlu dilakukan pengunjung setelah membuka website? Untuk bisnis jasa, misalnya, pengunjung perlu bisa memilih layanan dan meminta penawaran.",
  },
  {
    title: "Uji Alur dengan Sketsa",
    body: "Saya susun urutan layar dari daftar jasa sampai formulir. Kita coba alurnya bersama, lalu pangkas langkah yang membuat orang ragu sebelum mengirim permintaan.",
  },
  {
    title: "Bangun dan Periksa",
    body: "Saya bangun halaman, periksa tampilannya di ponsel dan desktop, lalu uji formulir dengan contoh pesanan. Saat serah terima, kita lihat cara memperbarui kontennya.",
  },
];

export function Process() {
  return (
    <div className="process wrap">
      <div className="process-intro">
        <span className="eyebrow">Process</span>
        <h3>
          Cara saya membuat website<span>.</span>
        </h3>
        <div className="blueprint" aria-hidden="true">
          <div className="draft shadow-plane" />
          <div className="draft wire-plane">
            <i />
            <i />
            <i />
          </div>
          <div className="draft screen-plane">
            <div className="draft-bar">
              <i />
              <i />
              <i />
            </div>
            <div className="draft-body">
              <div>
                <b />
                <b />
                <b />
                <em />
              </div>
              <span />
            </div>
          </div>
          <svg viewBox="0 0 52 62" className="draft-pointer">
            <path
              d="M5 4 47 34 27 36 17 55Z"
              fill="#b6ff70"
              stroke="#fff"
              strokeWidth="3"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
      <ol>
        {steps.map(({ title, body }, i) => (
          <li key={title}>
            <span aria-hidden="true">0{i + 1}</span>
            <div>
              <h4>{title}</h4>
              <p>{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

const questions = [
  [
    "Apa yang perlu disiapkan?",
    "Ceritakan tujuan proyek, siapa penggunanya, dan target selesai. Jika ada, sertakan contoh atau sketsa.",
  ],
  [
    "Belum tahu jasa yang cocok?",
    "Kirim kendala Anda lewat WhatsApp atau email. Saya akan membantu memilih layanan yang sesuai.",
  ],
  [
    "Bagaimana menentukan budget dan jadwal?",
    "Atur budget di katalog, termasuk nominal di atas Rp5 juta. Setelah meninjau brief, kita sepakati biaya dan jadwal lewat WhatsApp.",
  ],
  [
    "Apakah mengisi brief berarti memesan?",
    "Belum. Anda bisa mengubah brief sebelum mengirimnya lewat WhatsApp. Pembayaran dibahas di chat setelah detail pekerjaan disepakati.",
  ],
];

export function ProjectQuestions() {
  return (
    <section className="questions" aria-labelledby="faq-heading">
      <div>
        <span className="eyebrow">FAQ</span>
        <h3 id="faq-heading">
          Sebelum mulai<span>.</span>
        </h3>
      </div>
      <div className="question-list">
        {questions.map(([prompt, answer]) => (
          <details key={prompt} name="project-faq">
            <summary>
              {prompt}
              <span aria-hidden="true" />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
      <figure className="brief-example">
        <figcaption>
          <Icon name="chat" size={16} />
          Contoh pesan pertama
        </figcaption>
        <blockquote>
          “Saya ingin membuat website katering dengan menu mingguan dan tombol
          pesan via WhatsApp. Bisa tayang bulan depan?”
        </blockquote>
      </figure>
    </section>
  );
}
