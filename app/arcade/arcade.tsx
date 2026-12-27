"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "../ui";
import stack from "./stack";
import type { Action, Factory, Game } from "./game";

type Mode = "ready" | "playing" | "paused" | "over";
type Cartridge = {
  id: string;
  name: string;
  short: string;
  glyph: string;
  help: string;
  controls: Action[];
  action?: string;
  load: () => Promise<{ default: Factory }>;
};
const games: Cartridge[] = [
  {
    id: "stack",
    name: "Cyber Stack",
    short: "Stack",
    glyph: "M12 2 1 7l11 5 11-5-11-5ZM2 12l10 5 10-5M2 17l10 5 10-5",
    help: "Ketuk saat balok sejajar atau tekan Spasi.",
    controls: ["action"],
    action: "Tumpuk",
    load: async () => ({ default: stack }),
  },
  {
    id: "snake",
    name: "Cool Snake",
    short: "Snake",
    glyph:
      "M3 19h13a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h6M14 3h4a3 3 0 0 1 3 3v1h-7z",
    help: "Pakai panah atau ketuk arah tujuan. Ambil kristal, hindari ekor dan ranjau.",
    controls: ["left", "up", "down", "right"],
    load: () => import("./snake"),
  },
  {
    id: "block",
    name: "Neon Block",
    short: "Block",
    glyph: "M2 9h20v7H2zM8.7 9V2h6.6v14M8.7 9v7",
    help: "Geser dengan ← →, putar dengan ↑, jatuhkan dengan ↓. Penuhi baris.",
    controls: ["left", "up", "down", "right"],
    load: () => import("./block"),
  },
  {
    id: "merge",
    name: "Color Merge",
    short: "Merge",
    glyph:
      "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM10 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM22 17a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
    help: "Ketuk posisi jatuh atau pakai ← → dan Spasi. Gabungkan angka yang sama.",
    controls: ["left", "action", "right"],
    action: "Jatuhkan",
    load: () => import("./merge"),
  },
  {
    id: "orbit",
    name: "Orbit Escape",
    short: "Orbit",
    glyph:
      "M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM5 12C-8 24 23 13 23 7q0-2-5 0",
    help: "Ketuk orbit atau pakai ↑ ↓ untuk pindah jalur. Hindari ranjau merah.",
    controls: ["up", "down"],
    load: () => import("./orbit"),
  },
  {
    id: "neon",
    name: "Neon Rush",
    short: "Rush",
    glyph: "M12 2 2 21l10-5 10 5L12 2Zm0 14v-5",
    help: "Ketuk sisi lintasan atau pakai ← →. Ambil 4 kristal untuk perisai.",
    controls: ["left", "right"],
    load: () => import("./rush"),
  },
];
type Session = {
  game: Game;
  factory: Factory;
  mode: Mode;
  clock: number;
  best: number;
};
const keymap: Record<string, Action> = {
  arrowleft: "left",
  a: "left",
  arrowright: "right",
  d: "right",
  arrowup: "up",
  w: "up",
  arrowdown: "down",
  s: "down",
  " ": "action",
  enter: "action",
};
const arrows = {
  left: ["←", "Ke kiri"],
  up: ["↑", "Ke atas"],
  right: ["→", "Ke kanan"],
  down: ["↓", "Ke bawah"],
};
function command(id: string, action: Action, title?: string) {
  if (action === "action") return [title, title];
  if (id === "block" && action === "up") return ["↻", "Putar"];
  if (id === "block" && action === "down") return ["↓", "Jatuhkan"];
  if (id === "orbit")
    return action === "up" ? ["Ke dalam", "Ke dalam"] : ["Ke luar", "Ke luar"];
  return arrows[action];
}

export default function Arcade({
  onGame,
  pausedPreview,
}: {
  onGame: (game: { index: number; playing: boolean }) => void;
  pausedPreview: boolean;
}) {
  const [index, select] = useState(0);
  const freezePreview = useRef(pausedPreview);
  const refreshPreview = useRef<(() => void) | null>(null);
  useEffect(() => {
    freezePreview.current = pausedPreview;
    refreshPreview.current?.();
  }, [pausedPreview]);
  const [retry, setRetry] = useState(0);
  const [loading, load] = useState<"loading" | "ok" | "error">("loading");
  const [hud, setHud] = useState({
    score: 0,
    best: 0,
    status: "",
    mode: "ready" as Mode,
    won: false,
  });
  const [expandable, setExpandable] = useState(false);
  const [full, setFull] = useState(false);
  const sessions = useRef(new Map<string, Session>());
  const panel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const api = useRef<{
    toggle: () => void;
    send: (action: Action, x?: number, y?: number) => void;
  } | null>(null);
  const current = games[index];
  // Keep the fixed chat shortcut clear of the game controls on small screens.
  useEffect(() => {
    const bubble = document.querySelector<HTMLElement>(".whatsapp-bubble");
    if (!bubble) return;
    const card = panel.current;
    let frame = 0;
    function check() {
      frame = 0;
      const a = card.getBoundingClientRect(),
        b = bubble.getBoundingClientRect();
      bubble.classList.toggle(
        "over-arcade",
        a.right > b.left && a.bottom > b.top && a.top < b.bottom,
      );
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(check);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(card);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      bubble.classList.remove("over-arcade");
    };
  }, []);
  const mode = hud.mode,
    playing = mode === "playing";
  useEffect(() => onGame({ index, playing }), [index, playing, onGame]);
  function change(i: number) {
    if (playing || i === index) return;
    const next = (i + games.length) % games.length;
    load("loading");
    select(next);
  }
  useEffect(() => {
    setExpandable(!!document.fullscreenEnabled);
    const sync = () => setFull(document.fullscreenElement === panel.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  async function expand() {
    try {
      if (full) await document.exitFullscreen();
      else await panel.current?.requestFullscreen();
    } catch {
      setExpandable(false);
    }
  }
  useLayoutEffect(() => {
    if (!playing) return;
    panel.current.focus({ preventScroll: true });
    const rect = canvas.current.getBoundingClientRect();
    const top = parseFloat(
      getComputedStyle(document.documentElement).scrollPaddingTop,
    );
    if (!full && (rect.top < top + 48 || rect.bottom > innerHeight - 68))
      panel.current.scrollIntoView({ block: "center", behavior: "instant" });
  }, [playing, full]);
  useEffect(() => {
    const board = canvas.current,
      ctx = board.getContext("2d", { alpha: false });
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const key = "dna." + current.id + ".best";
    let active = true,
      visible = false,
      frame = 0,
      last = 0;
    let session = sessions.current.get(current.id);
    const sync = () => {
      const { game, mode } = session;
      if (game.score > session.best) {
        session.best = game.score;
        try {
          localStorage.setItem(key, String(session.best));
        } catch {}
      }
      const next = {
        score: game.score,
        status: game.status ?? "",
        best: session.best,
        won: !!game.won,
        mode,
      };
      setHud((old) =>
        old.score === next.score &&
        old.mode === mode &&
        old.status === next.status &&
        old.best === next.best &&
        old.won === next.won
          ? old
          : next,
      );
    };
    function render() {
      if (!session || !ctx) return;
      ctx.save();
      // The preview follows the home switch. Gameplay keeps its own accessible camera.
      const preview = session.mode === "ready";
      const reduced = preview ? freezePreview.current : motion.matches;
      session.game.draw(ctx, reduced ? 0 : session.clock, preview, reduced);
      ctx.restore();
    }
    function schedule() {
      if (frame || !session || !visible || document.hidden) return;
      if (
        session.mode === "playing" ||
        (session.mode === "ready" && !freezePreview.current)
      )
        frame = requestAnimationFrame(loop);
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = last = 0;
    }
    function setMode(next: Mode) {
      stop();
      session.mode = next;
      sync();
      render();
      schedule();
    }
    function toggle() {
      if (session.mode === "playing") setMode("paused");
      else {
        if (session.mode === "over") {
          session.game = session.factory();
          session.clock = 0;
        }
        setMode("playing");
      }
    }
    function send(action: Action, x?: number, y?: number) {
      if (session.mode !== "playing") return;
      session.game.input(action, x, y);
      if (session.game.over) setMode("over");
      else {
        sync();
        render();
      }
    }
    function loop(now: number) {
      frame = 0;
      if (session.mode === "ready" && now - last < 60) {
        schedule();
        return;
      }
      const dt = last ? Math.min(0.07, (now - last) / 1000) : 0;
      last = now;
      session.clock += dt;
      if (session.mode === "playing") {
        const { game } = session;
        const before = game.score,
          status = game.status;
        game.step(dt, motion.matches);
        if (game.over) {
          setMode("over");
          return;
        }
        if (before !== game.score || status !== game.status) sync();
      }
      render();
      schedule();
    }
    function visibility() {
      if (document.hidden || !visible) {
        if (session?.mode === "playing") setMode("paused");
        stop();
      } else schedule();
    }
    function resize() {
      const w = Math.round(
        Math.min(1280, Math.max(480, board.clientWidth * devicePixelRatio)),
      );
      board.width = w;
      board.height = Math.round(w * 0.75);
      ctx?.setTransform(w / 640, 0, 0, board.height / 480, 0, 0);
      render();
    }
    function motionChanged() {
      stop();
      render();
      schedule();
    }
    const layout = board.closest<HTMLElement>(".hero-layout")!;
    refreshPreview.current = schedule;
    let onScreen = false;
    function checkVisibility() {
      visible = onScreen && !layout.inert;
      visibility();
    }
    const covered = new MutationObserver(checkVisibility);
    covered.observe(layout, { attributes: true, attributeFilter: ["inert"] });
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.intersectionRatio >= 0.55;
        checkVisibility();
      },
      { threshold: [0, 0.55] },
    );
    const size = new ResizeObserver(resize);
    observer.observe(board);
    size.observe(board);
    document.addEventListener("visibilitychange", visibility);
    motion.addEventListener("change", motionChanged);
    async function setup() {
      try {
        if (!ctx) throw Error("Canvas unavailable");
        if (!session) {
          const { default: factory } = await current.load();
          if (!active) return;
          let best = 0;
          try {
            best = Number(localStorage.getItem(key)) || 0;
          } catch {}
          session = { game: factory(), factory, clock: 0, mode: "ready", best };
          sessions.current.set(current.id, session);
        }
        api.current = { toggle, send };
        resize();
        sync();
        load("ok");
        schedule();
      } catch {
        if (active) load("error");
      }
    }
    setup();
    return () => {
      active = false;
      stop();
      api.current = null;
      refreshPreview.current = null;
      if (session?.mode === "playing") session.mode = "paused";
      size.disconnect();
      covered.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", motionChanged);
    };
  }, [current, retry]);
  const toggle = () => api.current?.toggle();
  const send = (action: Action, x?: number, y?: number) =>
    api.current?.send(action, x, y);
  return (
    <div
      className="arcade"
      data-mode={mode}
      data-game={current.id}
      role="group"
      aria-label={current.name}
      aria-describedby="game-help"
      tabIndex={0}
      ref={panel}
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        const key = e.key.toLowerCase();
        if (key === "escape" && playing) {
          e.preventDefault();
          toggle();
          return;
        }
        if (!playing) {
          if (e.target === panel.current) {
            if (key === "arrowleft" || key === "arrowright") {
              e.preventDefault();
              change(index + (key === "arrowleft" ? -1 : 1));
            } else if (key === " " || key === "enter") {
              e.preventDefault();
              if (!e.repeat) toggle();
            }
          }
          return;
        }
        const action = keymap[key];
        if (action === "action" && e.target !== panel.current) return;
        if (
          current.controls.includes(action) ||
          (action === "action" &&
            (current.id === "block" || current.id === "orbit"))
        ) {
          e.preventDefault();
          if (!e.repeat || (current.id === "merge" && action !== "action"))
            send(action);
        }
      }}
    >
      <div className="deck">
        <div className="deck-top">
          <strong>
            <svg
              viewBox="0 0 28 22"
              width="25"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 3h10q4 0 5 5l2 8q0 6-5 3l-4-4h-6l-4 4q-5 3-5-3l2-8q1-5 5-5Z" />
              <path d="M7 9h5M9.5 6.5v5M17 10h.1M20 7h.1" />
            </svg>
            DNA <em>Arcade</em>
          </strong>
          <span className="deck-record">
            <Icon name="trophy" size={17} /> Rekor{" "}
            {loading === "ok" ? hud.best : 0}
          </span>
          {playing ? (
            <button onClick={toggle} aria-label="Jeda">
              <Icon name="pause" size={18} />
            </button>
          ) : (
            expandable && (
              <button
                aria-label={full ? "Keluar layar penuh" : "Layar penuh"}
                onClick={expand}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path
                    d={
                      full
                        ? "M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5"
                        : "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"
                    }
                  />
                </svg>
              </button>
            )
          )}
        </div>
        <div key={current.id} className="screen">
          <canvas
            width="640"
            height="480"
            aria-hidden="true"
            ref={canvas}
            onPointerDown={(e) => {
              drag.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerCancel={() => (drag.current = null)}
            onPointerUp={(e) => {
              const start = drag.current;
              drag.current = null;
              if (!start || e.button !== 0) return;
              const dx = e.clientX - start.x,
                dy = e.clientY - start.y;
              if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                if (!playing) change(index + (dx < 0 ? 1 : -1));
                else if (current.id === "snake" || current.id === "block")
                  send(dx < 0 ? "left" : "right");
                return;
              }
              if (!playing || Math.abs(dy) > 24) return;
              const r = e.currentTarget.getBoundingClientRect();
              send(
                "tap",
                ((e.clientX - r.left) * 640) / r.width,
                ((e.clientY - r.top) * 480) / r.height,
              );
            }}
          />
          <div className="deck-hud">
            <b aria-live="polite">{current.name}</b>
            {playing ? (
              <>
                <span>{hud.status}</span>
                <strong aria-label={"Skor " + hud.score}>
                  {String(hud.score).padStart(4, "0")}
                </strong>
              </>
            ) : (
              <span>0{index + 1} / 06</span>
            )}
          </div>
          {!playing && (
            <>
              {(mode === "paused" || mode === "over") && loading === "ok" && (
                <div className="deck-result" role="status">
                  <strong>
                    {mode === "paused"
                      ? "Jeda"
                      : hud.won
                        ? "Menang!"
                        : "Game over"}
                  </strong>
                  <span>Skor {hud.score}</span>
                </div>
              )}
              <button
                className="deck-prev"
                aria-label="Game sebelumnya"
                onClick={() => change(index - 1)}
              >
                <Icon name="left" />
              </button>
              <button
                className="deck-next"
                aria-label="Game berikutnya"
                onClick={() => change(index + 1)}
              >
                <Icon name="right" />
              </button>
              <button
                className="start-race"
                disabled={loading === "loading"}
                onClick={
                  loading === "error" ? () => setRetry((v) => v + 1) : toggle
                }
              >
                <Icon name="play" size={18} />
                {loading === "error"
                  ? "Coba muat lagi"
                  : loading === "loading"
                    ? "Memuat…"
                    : mode === "ready"
                      ? "Mulai main"
                      : mode === "paused"
                        ? "Lanjutkan"
                        : "Main lagi"}
              </button>
            </>
          )}
        </div>
        {playing ? (
          <div className="deck-controls">
            {current.controls.map((action) => {
              const [label, title] = command(
                current.id,
                action,
                current.action,
              );
              return (
                <button
                  key={action}
                  aria-label={title}
                  onClick={() => {
                    panel.current?.focus({ preventScroll: true });
                    send(action);
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="deck-games" role="group" aria-label="Pilih game">
            {games.map((game, i) => (
              <button
                key={game.id}
                onClick={() => change(i)}
                aria-pressed={i === index}
                aria-label={game.name}
                title={game.name}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="23"
                  height="23"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={game.glyph} />
                </svg>
                {game.short}
              </button>
            ))}
          </div>
        )}
        <p id="game-help">{current.help}</p>
      </div>
    </div>
  );
}
