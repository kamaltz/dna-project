import { Icon } from "./ui";

const steps = [
  {
    title: "Memahami Kebutuhan",
    body: "Saya mulai dengan mendengar kendala Anda. Siapa yang akan memakai hasilnya, apa yang perlu mereka lakukan, dan bagian mana yang paling penting?",
  },
  {
    title: "Menyepakati Rencana",
    body: "Saya tunjukkan sketsa, contoh tampilan, atau rencana penanganan teknis. Kita sepakati hasil yang akan diterima, biaya, dan jadwal sebelum pekerjaan dimulai.",
  },
  {
    title: "Menguji dan Menyerahkan Hasil",
    body: "Saya mengerjakan dan memeriksa hasilnya sesuai kebutuhan awal. Saat serah terima, kita meninjau hasil bersama dan membahas cara menggunakan atau merawatnya.",
  },
];

export function Process() {
  return (
    <div className="process wrap">
      <div className="process-intro">
        <span className="eyebrow">Process</span>
        <h3>
          Cara saya bekerja<span>.</span>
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
    "Ceritakan tujuan proyek, siapa penggunanya, dan tenggat waktu. Jika ada, sertakan contoh atau sketsa.",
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
