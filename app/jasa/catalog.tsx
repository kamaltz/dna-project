"use client";

import { useEffect, useRef, useState } from "react";
import { Header, Icon, ServiceIcon } from "../ui";
import { priceLabel, rp, type Service } from "../lib/services";
import { WhatsAppBubble, WhatsAppIcon, whatsappUrl } from "../whatsapp";
import { Message, Payment, titles, type Step } from "./checkout";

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
  const [step, setStep] = useState<Step>("brief");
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
  const fixed = selected?.confirmed && selected.min === selected.max;
  const brief = selected
    ? [
        "Halo DNA Projects! Saya " + name.trim() + ".",
        "Layanan — " + selected.name,
        "Kebutuhan — " + description.trim(),
        extra.trim() && selected.prompt + " — " + extra.trim(),
      ]
        .filter(Boolean)
        .join("\n")
    : "";
  const quote = whatsappUrl(
    brief +
      "\nBujet maksimal saya " +
      rp(budget) +
      ". Mohon konfirmasi cakupan dan biaya sebelum saya membayar.",
  );
  const proofMessage =
    brief +
    "\n\nSaya sudah membayar melalui QRIS" +
    (fixed ? " sebesar " + rp(selected.min) : " sesuai kesepakatan") +
    ". Saya sertakan bukti transaksi. Mohon konfirmasi penerimaan dan jadwal pengerjaannya.";
  useEffect(() => {
    const dialog = panelRef.current;
    if (!dialog?.open || mode !== "order") return;
    dialog.scrollTop = 0;
    dialog
      .querySelector<HTMLElement>("#order-title")
      ?.focus({ preventScroll: true });
  }, [step, mode]);
  function selectService(service: Service, nextMode: "order" | "chat") {
    setSelectedId(service.id);
    setMode(nextMode);
    setName("");
    setDescription("");
    setExtra("");
    setStep("brief");
  }

  function updateBudget(value: number) {
    setBudget(Math.max(0, Math.min(ceiling, Math.floor(value) || 0)));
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
            data-step={mode === "order" ? step : "chat"}
            id="order-panel"
            ref={panelRef}
            aria-labelledby="order-title"
          >
            <div className="order-panel-heading">
              <div>
                <small>
                  {mode === "order"
                    ? "Order · 0" +
                      (Object.keys(titles).indexOf(step) + 1) +
                      " / 04"
                    : "Chat"}
                </small>
                <h2 id="order-title" tabIndex={-1}>
                  {mode === "order" ? titles[step] : "Mulai chat"}
                </h2>
                <p>
                  {selected.name}
                  {mode === "order" &&
                    step === "brief" &&
                    ` · Bujet maksimal ${rp(budget)}`}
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

            {mode === "order" && step === "brief" ? (
              <form
                className="order-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  setStep("review");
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
                  Jangan tulis kata sandi, PIN, atau OTP. Tinjau brief dan
                  nominal sebelum membayar via QRIS.
                </p>
                <button
                  className="cta"
                  disabled={!name.trim() || !description.trim()}
                >
                  Tinjau brief <Icon name="right" />
                </button>
              </form>
            ) : mode === "chat" ? (
              <div className="message-handoff">
                <label className="chat-extra">
                  Pertanyaan tambahan (opsional)
                  <textarea
                    maxLength={400}
                    value={extra}
                    placeholder="Apa lagi yang ingin Anda tanyakan?"
                    onChange={(event) => setExtra(event.target.value)}
                  />
                </label>
                <Message key={extra} text={chatMessage} />
              </div>
            ) : step === "review" ? (
              <div className="message-handoff">
                <small>Ringkasan brief</small>
                <pre>{brief}</pre>
                <div className="order-total">
                  <strong>
                    {fixed
                      ? "Total " + rp(selected.min)
                      : "Sepakati nominal terlebih dahulu"}
                  </strong>
                  <p>
                    {fixed
                      ? "Pembayaran melalui QRIS DNA Projects."
                      : (selected.confirmed
                          ? "Tarif jasa ini bergantung pada cakupan pekerjaan."
                          : "Harga katalog masih berupa contoh.") +
                        " Gunakan nominal yang disepakati dengan DNA Projects. Bujet maksimal hanya untuk penyaringan."}
                  </p>
                  {!fixed && quote && (
                    <a
                      className="quiet"
                      href={quote}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <WhatsAppIcon /> Tanyakan biaya di WhatsApp
                    </a>
                  )}
                </div>
                <div className="handoff-actions">
                  {quote ? (
                    <button
                      type="button"
                      className="cta"
                      onClick={() => setStep("payment")}
                    >
                      {fixed
                        ? "Lanjut ke QRIS"
                        : "Nominal sudah disepakati, buka QRIS"}{" "}
                      <Icon name="right" />
                    </button>
                  ) : (
                    <p>
                      Kontak WhatsApp belum tersedia. Pembayaran sementara
                      dinonaktifkan.
                    </p>
                  )}
                  <button
                    type="button"
                    className="text-action"
                    onClick={() => setStep("brief")}
                  >
                    Edit brief
                  </button>
                </div>
                {!quote && <Message text={brief} />}
              </div>
            ) : step === "payment" ? (
              <Payment
                service={selected}
                back={() => setStep("review")}
                done={() => setStep("proof")}
              />
            ) : (
              <div className="message-handoff">
                <Message text={proofMessage} proof>
                  <button
                    type="button"
                    className="text-action"
                    onClick={() => setStep("payment")}
                  >
                    Kembali ke QRIS
                  </button>
                </Message>
              </div>
            )}
          </dialog>
        )}
      </main>
      {!selected && <WhatsAppBubble />}
    </>
  );
}
