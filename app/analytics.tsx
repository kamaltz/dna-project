"use client";

import { useEffect, useRef, useState } from "react";
import css from "./analytics.module.css";

const format = new Intl.NumberFormat("id-ID");

function visitorId() {
  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  try {
    const saved = localStorage.getItem("dna-visitor");
    if (saved && /^[a-f0-9]{32}$/.test(saved)) return saved;
    localStorage.setItem("dna-visitor", id);
  } catch {
    // Storage disabled: use a page-scoped ID.
  }
  return id;
}

type Stats = {
  live: number;
  total: number;
  minute: number;
  peaks: (number | null)[];
};
const clock = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
});
function Trend({ minute, peaks }: Stats) {
  const [selected, select] = useState<number | null>(null);
  const start = minute - 14;
  const index = selected !== null && selected >= start ? selected - start : 14;
  const time = (i: number) => clock.format((start + i) * 60000);
  const max = Math.max(1, ...peaks.map((v) => v ?? 0));
  const label = (i: number) =>
    time(i) +
    " · " +
    (peaks[i] === null ? "Tanpa data" : format.format(peaks[i]!) + " aktif");
  return (
    <figure className={css.chart}>
      <figcaption>
        <b>Puncak per menit</b>
        <span>{label(index)}</span>
      </figcaption>
      <div className={css.plot} onMouseLeave={() => select(null)}>
        {peaks.map((value, i) => (
          <button
            type="button"
            key={start + i}
            aria-label={label(i)}
            aria-pressed={index === i}
            onMouseEnter={() => select(start + i)}
            onClick={() => select(start + i)}
            onFocus={() => select(start + i)}
          >
            <span
              style={{
                height:
                  value === null
                    ? "3px"
                    : Math.max(6, (value / max) * 100) + "%",
                background:
                  value === null
                    ? "#ccd6ec"
                    : index === i
                      ? "#214fff"
                      : "#8faaff",
              }}
            />
          </button>
        ))}
      </div>
      <div className={css.axis}>
        <span>{time(0)}</span>
        <span>15 menit terakhir</span>
        <span>Kini</span>
      </div>
    </figure>
  );
}
export function Analytics() {
  const [stats, setStats] = useState<Stats | null>();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (window.self !== window.top) return;
    const id = visitorId();
    let active = true;
    let pending = false;
    async function update() {
      if (document.hidden || pending) return;
      pending = true;
      try {
        const res = await fetch("/api/visitors", {
          method: "POST",
          headers: { "x-visitor-id": id },
          signal: AbortSignal.timeout(10000),
        });
        const data = res.ok ? await res.json() : null;
        if (active) setStats(data);
      } catch {
        if (active) setStats(null);
      } finally {
        pending = false;
      }
    }
    void update();
    const timer = window.setInterval(update, 30000);
    document.addEventListener("visibilitychange", update);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e?: Event) => {
      if (!e || !root.current?.contains(e.target as Node)) setOpen(false);
    };
    const outside = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        button.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("scroll", close, true);
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", close, true);
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div className={css.root} ref={root}>
      <button
        type="button"
        className={css.toggle}
        ref={button}
        aria-expanded={open}
        aria-controls="live-stats"
        onClick={() => setOpen(!open)}
      >
        <span className={css.dot} data-active={!!stats} />
        Live {stats ? format.format(stats.live) : "–"}
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M3 13V9M8 13V3M13 13V6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <div hidden={!open} id="live-stats" className={css.card}>
        <strong>Live Analytics</strong>
        {stats ? (
          <>
            <dl>
              <div>
                <dt>Aktif Sekarang</dt>
                <dd>{format.format(stats.live)}</dd>
              </div>
              <div>
                <dt>Total Pengunjung</dt>
                <dd>{format.format(stats.total)}</dd>
              </div>
            </dl>
            {open && stats.peaks && <Trend {...stats} />}
            <small>
              Browser unik di beranda · Aktif dalam 60 detik terakhir
            </small>
          </>
        ) : (
          <p>
            {stats === null
              ? "Statistik sementara tidak tersedia."
              : "Memuat statistik…"}
          </p>
        )}
      </div>
    </div>
  );
}
