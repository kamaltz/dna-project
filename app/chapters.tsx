import { Icon } from "./ui";

const steps = [
  {
    title: "Tentukan tujuan",
    body: "Apa yang perlu dilakukan pengunjung setelah membuka website? Untuk bisnis jasa, misalnya, pengunjung perlu bisa memilih layanan dan meminta penawaran.",
  },
  {
    title: "Uji alur dengan sketsa",
    body: "Saya susun urutan layar dari daftar jasa sampai formulir. Kita coba alurnya bersama, lalu pangkas langkah yang membuat orang ragu sebelum mengirim permintaan.",
  },
  {
    title: "Bangun dan periksa",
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
    "Apa yang perlu saya siapkan?",
    "Ceritakan siapa yang akan menggunakan hasilnya, masalah yang ingin diselesaikan, dan kapan Anda membutuhkannya. Jika ada, sertakan tautan contoh atau sketsa saat menghubungi saya.",
  ],
  [
    "Kalau belum tahu jasa yang cocok?",
    "Mulai lewat WhatsApp atau email dengan menjelaskan kendala Anda. Misalnya, pengunjung sudah melihat produk tetapi kesulitan memesan. Dari situ kita bisa memilih bagian yang perlu diperbaiki lebih dulu.",
  ],
  [
    "Bagaimana menentukan budget dan jadwal?",
    "Di katalog, geser batas budget atau ketik nominal sendiri, termasuk di atas Rp5 juta. Setelah meninjau brief, kita sepakati cakupan, biaya, dan waktu pengerjaan lewat WhatsApp.",
  ],
  [
    "Apakah mengisi brief langsung membuat pesanan?",
    "Anda bisa meninjau dan mengubah brief sebelum mengirimnya sendiri lewat WhatsApp. Pembayaran dibahas di chat setelah kita menyepakati detail pekerjaan.",
  ],
];

export function ProjectQuestions() {
  return (
    <div className="questions">
      <div>
        <span className="eyebrow">FAQ</span>
        <h3>
          Sebelum mulai<span>.</span>
        </h3>
        <figure className="brief-example">
          <figcaption>
            <Icon name="chat" size={20} />
            Contoh pesan pertama
          </figcaption>
          <blockquote>
            “Saya punya usaha katering. Saya ingin pelanggan bisa melihat menu
            mingguan dan memesan lewat WhatsApp. Foto sudah siap. Bisakah
            websitenya tayang bulan depan?”
          </blockquote>
        </figure>
      </div>
      <div>
        {questions.map(([prompt, answer], i) => (
          <details key={prompt} open={i === 0}>
            <summary>
              {prompt}
              <span>
                <Icon name="down" size={20} />
              </span>
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
