import { useState } from "react";
import { Icon } from "../ui";
import { rp, type Service } from "../lib/services";
import { whatsappUrl, WhatsAppIcon } from "../whatsapp";

const qris = "/dna-projects-qris.jpg";
export type Step = "brief" | "review" | "payment" | "proof";
export const titles: Record<Step, string> = {
  brief: "Buat brief",
  review: "Tinjau pesanan",
  payment: "Bayar via QRIS",
  proof: "Kirim bukti & brief",
};

export function Payment({
  service,
  back,
  done,
}: {
  service: Service;
  back: () => void;
  done: () => void;
}) {
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(false);
  const fixed = service.confirmed && service.min === service.max;
  return (
    <div className="qris-step">
      <div className="qris-visual">
        {!failed ? (
          <div className={zoom ? "qris-image zoomed" : "qris-image"}>
            <img
              src={qris}
              alt="QRIS DNA Projects, NMID ID1026477708519"
              width={1136}
              height={1600}
              onError={() => setFailed(true)}
            />
          </div>
        ) : (
          <p role="alert">
            Gambar QRIS gagal dimuat. Hubungi DNA Projects untuk melanjutkan.
          </p>
        )}
        {!failed && (
          <div className="qris-tools">
            <button
              type="button"
              aria-pressed={zoom}
              onClick={() => setZoom(!zoom)}
            >
              {zoom ? "Lihat lengkap" : "Perbesar kode"}
            </button>
            <a href={qris} download="QRIS-DNA-Projects.jpg">
              <Icon name="down" size={16} /> Unduh QRIS
            </a>
          </div>
        )}
      </div>
      <div className="qris-guide">
        <span className="eyebrow">Nominal pembayaran</span>
        <strong>{fixed ? rp(service.min) : "Sesuai kesepakatan"}</strong>
        <p>
          Pindai atau unduh QRIS. Periksa nama DNA Projects dan nominal di
          aplikasi pembayaran, lalu simpan buktinya.
        </p>
        <button type="button" className="cta" onClick={done} disabled={failed}>
          Saya sudah bayar <Icon name="right" />
        </button>
        <button type="button" className="text-action" onClick={back}>
          Kembali ke ringkasan
        </button>
      </div>
    </div>
  );
}

function ShareProof({ message, phone }: { message: string; phone: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (
    typeof navigator === "undefined" ||
    !navigator.share ||
    !navigator.canShare
  )
    return null;
  async function share() {
    if (!file || busy) return;
    try {
      setBusy(true);
      setError("");
      const payload = { files: [file], text: message };
      if (!navigator.canShare(payload)) throw Error();
      await navigator.share(payload);
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError"))
        setError(
          "Perangkat tidak dapat membagikan file ini. Buka WhatsApp dan lampirkan bukti di chat.",
        );
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="proof-share">
      <summary>Bagikan file dan brief dari perangkat</summary>
      <p>
        Pilih WhatsApp, lalu kontak DNA Projects (+{phone}). Periksa file dan
        teks sebelum mengirim. Jika teks tidak ikut, gunakan Salin pesan.
      </p>
      <label>
        Pilih bukti pembayaran
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onChange={(e) => {
            const selected = e.currentTarget.files?.[0];
            setFile(null);
            setError("");
            if (!selected) return;
            if (
              ![
                "image/jpeg",
                "image/png",
                "image/webp",
                "application/pdf",
              ].includes(selected.type) ||
              !selected.size ||
              selected.size > 5 * 1024 * 1024
            ) {
              setError("Gunakan JPG, PNG, WebP atau PDF hingga 5 MB.");
              e.currentTarget.value = "";
              return;
            }
            setFile(selected);
          }}
        />
      </label>
      <button
        type="button"
        className="secondary-action"
        disabled={!file || busy}
        onClick={share}
      >
        Bagikan bukti & brief <Icon name="upRight" />
      </button>
      {error && <p role="alert">{error}</p>}
    </details>
  );
}
export function Message({
  text,
  proof = false,
  children,
}: {
  text: string;
  proof?: boolean;
  children?: React.ReactNode;
}) {
  const [copy, setCopy] = useState<"idle" | "done" | "failed">("idle");
  const link = whatsappUrl(text);
  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(text);
      setCopy("done");
    } catch {
      setCopy("failed");
    }
  }
  return (
    <>
      <small>
        {proof ? "Brief untuk WhatsApp" : "Pratinjau pesan WhatsApp"}
      </small>
      <pre>{text}</pre>
      {proof && (
        <div className="proof-note">
          <strong>Lampirkan bukti di WhatsApp</strong>
          <p>
            Tautan membuka chat dengan brief terisi. Ketuk ikon lampiran, pilih
            bukti pembayaran, lalu kirim keduanya. Tutupi informasi pribadi yang
            tidak diperlukan.
          </p>
        </div>
      )}
      <div className="handoff-actions">
        {link ? (
          <a className="cta" href={link} target="_blank" rel="noreferrer">
            <WhatsAppIcon /> Buka WhatsApp
          </a>
        ) : (
          <span className="demo-note">
            Nomor WhatsApp belum diatur. Salin pesan untuk disimpan.
          </span>
        )}
        <button
          className="secondary-action"
          type="button"
          onClick={copyMessage}
        >
          {copy === "done" ? "Tersalin" : "Salin pesan"}
        </button>
        {children}
      </div>
      {copy === "failed" && (
        <p role="status">Pilih dan salin pesan di atas secara manual.</p>
      )}
      {proof && link && (
        <ShareProof message={text} phone={new URL(link).pathname.slice(1)} />
      )}
      <p className="handoff-note">
        {proof
          ? "DNA Projects akan memeriksa pembayaran setelah menerima bukti. Situs ini tidak menyimpan file Anda."
          : "Periksa pesan lalu tekan Kirim di WhatsApp."}
      </p>
    </>
  );
}
