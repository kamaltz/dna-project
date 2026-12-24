"use client";
import { useState } from "react";
import Link from "next/link";
const items: [string, number, number, string][] = [
  ["Desain UI/UX", 350, 900, "Jumlah layar dan platform"],
  ["Desain grafis", 150, 150, "Ukuran dan format desain"],
  ["Website", 500, 0, "Halaman dan fitur utama"],
  ["WordPress", 400, 0, "Domain, hosting, dan fitur"],
  ["Konsultasi IT", 75, 75, "Topik konsultasi"],
  ["Bantuan jarak jauh", 100, 0, "Perangkat dan gejala"],
  ["Diagnosis software & hardware", 100, 300, "Jenis perangkat dan kendala"],
  ["Konfigurasi & perawatan jaringan", 200, 0, "Perangkat dan jumlah pengguna"],
  ["Desain produk cetak", 125, 350, "Produk dan ukuran cetak"],
  ["Mentoring kode", 100, 100, "Bahasa dan materi belajar"],
];
const rp = (n: number) => "Rp" + new Intl.NumberFormat("id-ID").format(n);
const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
export default function Services() {
  const [step, S] = useState(1),
    [budget, B] = useState(500000),
    [id, I] = useState(-1),
    [name, N] = useState(""),
    [desc, D] = useState(""),
    [extra, E] = useState(""),
    [copied, C] = useState(false);
  const choice = items[id];
  const msg =
    "Halo DNA Projects! Saya " +
    name.trim() +
    ". Saya tertarik dengan jasa " +
    choice?.[0] +
    ". Bujet maksimal " +
    rp(budget) +
    ".\n" +
    desc.trim() +
    (extra.trim() ? "\n" + choice?.[3] + ": " + extra.trim() : "") +
    "\nBisa kita diskusikan?";
  function change(n: number) {
    B(n);
    if (choice && choice[1] * 1000 > n) I(-1);
  }
  function go(s: number) {
    S(s);
    C(false);
    window.scrollTo(0, 0);
  }
  return (
    <main className="portal">
      <Link href="/" className="brand">
        ← DNA Projects
      </Link>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (choice && step < 3) go(step + 1);
        }}
      >
        <small>LANGKAH {step} / 3</small>
        <h2>{["Pilih satu jasa", "Isi brief", "Tinjau pesan"][step - 1]}</h2>
        {step === 1 ? (
          <>
            <label>
              Bujet maksimal (Rp)
              <input
                type="number"
                min="1"
                max="999999999"
                required
                value={budget || ""}
                onChange={(e) => change(Number(e.target.value))}
              />
            </label>
            <input
              aria-label="Geser bujet"
              type="range"
              min="0"
              max="5000000"
              step="25000"
              value={budget}
              onChange={(e) => change(+e.target.value)}
            />
            <p aria-live="polite">
              {rp(budget)} · Harga contoh, konfirmasi lewat WhatsApp.
            </p>
            {budget < 75000 && <p>Belum ada pilihan. Coba mulai Rp75.000.</p>}
            {items.map(
              ([title, min, max], i) =>
                min * 1000 <= budget && (
                  <label key={title} className="row">
                    <input
                      type="radio"
                      name="service"
                      checked={id === i}
                      onChange={() => {
                        I(i);
                        E("");
                      }}
                    />
                    {title}
                    <span>
                      {!max ? "Mulai " : ""}
                      {rp(min * 1000)}
                      {max > min ? " – " + rp(max * 1000) : ""}
                    </span>
                  </label>
                ),
            )}
            <button className="cta" disabled={!choice}>
              Isi brief →
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => go(step - 1)}>
              ← Kembali
            </button>
            {step === 2 ? (
              <>
                <h3>
                  {choice[0]} · Bujet {rp(budget)}
                </h3>
                <label>
                  Nama
                  <input
                    required
                    pattern=".*\S.*"
                    maxLength={60}
                    value={name}
                    onChange={(e) => N(e.target.value)}
                  />
                </label>
                <label>
                  Kebutuhan
                  <textarea
                    required
                    maxLength={600}
                    value={desc}
                    onChange={(e) => D(e.target.value)}
                  />
                </label>
                <label>
                  {choice[3]} (opsional)
                  <input
                    maxLength={150}
                    value={extra}
                    onChange={(e) => E(e.target.value)}
                  />
                </label>
                <p>Jangan tulis kata sandi, PIN, atau OTP.</p>
                <button disabled={!desc.trim() || !name.trim()} className="cta">
                  Tinjau pesan →
                </button>
              </>
            ) : (
              <>
                <p className="whitespace-pre-wrap wrap-anywhere">{msg}</p>
                {phone && /^62[0-9]{8,13}$/.test(phone) ? (
                  <a
                    className="cta"
                    href={
                      "https://wa.me/" +
                      phone +
                      "?text=" +
                      encodeURIComponent(msg)
                    }
                  >
                    Buka WhatsApp
                  </a>
                ) : (
                  <p>Mode demo · Nomor WhatsApp belum diatur.</p>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(msg);
                    C(true);
                  }}
                >
                  {copied ? "Tersalin" : "Salin pesan"}
                </button>
              </>
            )}
          </>
        )}
      </form>
    </main>
  );
}
