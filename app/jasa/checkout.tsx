import { useState } from "react";
import { whatsappUrl, WhatsAppIcon } from "../whatsapp";

export function Message({
  text,
  children,
}: {
  text: string;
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
      <small>Pratinjau pesan WhatsApp</small>
      <pre>{text}</pre>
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
      <p className="handoff-note">
        Periksa pesan lalu tekan Kirim di WhatsApp.
      </p>
    </>
  );
}
