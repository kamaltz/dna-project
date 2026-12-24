"use client";

import { useEffect, useRef, useState } from "react";
import { Header, Icon, ServiceIcon } from "../ui";
import { priceLabel, rp, type Service } from "../lib/services";
import { WhatsAppBubble, WhatsAppIcon, whatsappUrl } from "../whatsapp";

export default function Catalog({ services }: { services: Service[] }) {
  const ceiling = Math.max(
    5000000,
    ...services.map((s) => Math.ceil(s.min / 25000) * 25000),
  );
  const [budget, setBudget] = useState(() =>
    Math.max(500000, ...services.map((s) => Math.ceil(s.min / 25000) * 25000)),
  );
  const [category, setCategory] = useState("Semua");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<"order" | "chat" | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [extra, setExtra] = useState("");
  const [reviewed, setReviewed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const panelRef = useRef<HTMLDialogElement>(null);
  const selected = services.find((service) => service.id === selectedId);
  const candidates = services.filter(
    (s) => category === "Semua" || s.category === category,
  );
  const visibleServices = candidates.filter((s) => s.min <= budget);
  useEffect(() => {
    if (selectedId) panelRef.current?.showModal();
  }, [selectedId]);

  const chatMessage = selected
    ? [
        `Halo DNA Projects! Saya tertarik dengan layanan ${selected.name}.`,
        `Bujet maksimal saya ${rp(budget)}. Boleh minta informasi tentang cakupan layanan, estimasi biaya, dan jadwal yang tersedia?`,
        extra.trim(),
        "Terima kasih!",
      ]
        .filter(Boolean)
        .join("\n\n")
    : "";
  const orderMessage = selected
    ? `Halo DNA Projects! Saya ${name.trim()}. Saya ingin order jasa ${selected.name}. Bujet maksimal ${rp(budget)}.\n${description.trim()}${extra.trim() ? `\n${selected.prompt}: ${extra.trim()}` : ""}\nMohon diskusikan ruang lingkup dan estimasinya dengan saya.`
    : "";
  const message = mode === "chat" ? chatMessage : orderMessage;
  const whatsappLink = whatsappUrl(message);

  function selectService(service: Service, nextMode: "order" | "chat") {
    setSelectedId(service.id);
    setMode(nextMode);
    setName("");
    setDescription("");
    setExtra("");
    setReviewed(nextMode === "chat");
    setCopied(false);
    setCopyError(false);
  }

  function updateBudget(value: number) {
    setBudget(Math.max(0, Math.min(ceiling, Math.floor(value) || 0)));
  }
  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  }

  return (
    <>
      <Header section="services" />
      <main className="wrap portal service-catalog" id="catalog">
        <section className="catalog-intro">
          <div>
            <span className="eyebrow">Services</span>
            <h1>
              Katalog jasa<span aria-hidden="true">.</span>
            </h1>
            <p>Pilih satu jasa untuk membuat brief atau mulai chat.</p>
          </div>
          <div className="budget-panel sheet">
            <label className="budget-number">
              Bujet maksimal
              <span className="budget-input-wrap">
                <span>Rp</span>
                <input
                  aria-label="Bujet maksimal dalam rupiah"
                  type="number"
                  min="0"
                  max={ceiling}
                  value={budget || ""}
                  placeholder="0"
                  onChange={(e) => updateBudget(Number(e.target.value))}
                />
              </span>
            </label>
            <input
              aria-label="Geser bujet"
              aria-valuetext={rp(budget)}
              className="budget-slider"
              type="range"
              min="0"
              max={ceiling}
              step="25000"
              value={budget}
              onChange={(e) => updateBudget(Number(e.target.value))}
            />
            <div className="budget-scale">
              <span>Rp0</span>
              <span>{rp(ceiling)}</span>
            </div>
          </div>
        </section>
        <div className="filter-row">
          <div className="filters">
            {["Semua", ...new Set(services.map((s) => s.category))].map(
              (name) => (
                <button
                  key={name}
                  aria-pressed={category === name}
                  onClick={() => setCategory(name)}
                >
                  {name}
                </button>
              ),
            )}
          </div>
          <p aria-live="polite">
            {visibleServices.length} jasa · Bujet {rp(budget)}
          </p>
        </div>
        {visibleServices.length ? (
          <section className="service-grid" aria-label="Katalog jasa">
            {visibleServices.map((service) => {
              const isSelected = selectedId === service.id;
              return (
                <article
                  className={`service-card${isSelected ? " is-selected" : ""}`}
                  key={service.id}
                >
                  <div className="service-card-meta">
                    <ServiceIcon category={service.category} />
                    <span>{service.category}</span>
                    {isSelected && (
                      <span className="selected-badge">Dipilih</span>
                    )}
                  </div>
                  <h2>{service.name}</h2>
                  <p>{service.summary}</p>
                  <div className="service-card-price">
                    <small>
                      {service.confirmed ? "Tarif" : "Harga contoh"}
                    </small>
                    <strong>{priceLabel(service)}</strong>
                  </div>
                  <div className="service-actions">
                    <button
                      className="cta"
                      type="button"
                      aria-pressed={isSelected && mode === "order"}
                      onClick={() => selectService(service, "order")}
                    >
                      Order <Icon name="upRight" size={16} />
                    </button>
                    <button
                      className="secondary-action"
                      type="button"
                      aria-pressed={isSelected && mode === "chat"}
                      onClick={() => selectService(service, "chat")}
                    >
                      <Icon name="chat" size={16} /> Chat
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        ) : (
          <p className="empty-catalog">
            {candidates.length
              ? `Belum ada jasa di rentang ini. Geser bujet ke ${rp(Math.min(...candidates.map((s) => s.min)))} atau lebih.`
              : "Belum ada jasa yang ditampilkan."}
          </p>
        )}

        {selected && mode && (
          <dialog
            onClose={() => {
              setSelectedId(null);
              setMode(null);
            }}
            className="order-panel"
            id="order-panel"
            ref={panelRef}
            aria-labelledby="order-title"
          >
            <div className="order-panel-heading">
              <div>
                <small>{mode === "order" ? "ORDER / BRIEF" : "CHAT"}</small>
                <h2 id="order-title">
                  {mode === "order" ? "Lanjutkan order" : "Mulai chat"}
                </h2>
                <p>
                  {selected.name}
                  {mode === "order" && ` · Bujet maksimal ${rp(budget)}`}
                </p>
              </div>
              <button
                type="button"
                className="close-panel"
                onClick={() => panelRef.current?.close()}
                aria-label="Tutup panel"
              >
                Tutup
              </button>
            </div>

            {mode === "order" && !reviewed ? (
              <form
                className="order-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  setReviewed(true);
                  setCopied(false);
                }}
              >
                <label>
                  Nama
                  <input
                    required
                    pattern=".*\S.*"
                    maxLength={60}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </label>
                <label>
                  Kebutuhan
                  <textarea
                    required
                    maxLength={600}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Ceritakan hasil yang ingin dibuat atau kendala yang perlu dibahas."
                  />
                </label>
                <label>
                  {selected.prompt} (opsional)
                  <input
                    maxLength={150}
                    value={extra}
                    onChange={(event) => setExtra(event.target.value)}
                  />
                </label>
                <p>
                  Jangan tulis kata sandi, PIN, atau OTP. Tidak ada pembayaran
                  di halaman ini.
                </p>
                <button
                  className="cta"
                  disabled={!name.trim() || !description.trim()}
                >
                  Review order message
                </button>
              </form>
            ) : (
              <div className="message-handoff">
                {mode === "chat" && (
                  <label className="chat-extra">
                    Pertanyaan tambahan (opsional)
                    <textarea
                      maxLength={400}
                      value={extra}
                      placeholder="Apa lagi yang ingin Anda tanyakan?"
                      onChange={(event) => {
                        setExtra(event.target.value);
                        setCopied(false);
                        setCopyError(false);
                      }}
                    />
                  </label>
                )}
                <small>Pratinjau pesan WhatsApp</small>
                <pre>{message}</pre>
                <div className="handoff-actions">
                  {whatsappLink ? (
                    <a
                      className="cta"
                      href={whatsappLink}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <WhatsAppIcon /> Buka WhatsApp
                    </a>
                  ) : (
                    <span className="demo-note">
                      Mode demo · nomor WhatsApp belum diatur.
                    </span>
                  )}
                  <button
                    type="button"
                    className="secondary-action"
                    onClick={copyMessage}
                  >
                    {copied ? "Tersalin" : "Salin pesan"}
                  </button>
                  {mode === "order" && (
                    <button
                      type="button"
                      className="text-action"
                      onClick={() => setReviewed(false)}
                    >
                      Edit brief
                    </button>
                  )}
                </div>
                {copyError && (
                  <p role="status">
                    Clipboard tidak tersedia. Pilih dan salin pesan di atas.
                  </p>
                )}
                <p className="no-payment-note">
                  Periksa pesan lalu tekan Kirim di WhatsApp. Tidak ada
                  pembayaran di halaman ini.
                </p>
              </div>
            )}
          </dialog>
        )}
      </main>
      {!selected && <WhatsAppBubble />}
    </>
  );
}
