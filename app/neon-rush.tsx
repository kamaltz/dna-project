"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "./ui";
import { skyline, paint, shipY, type Wave, type Particle } from "./neon-art";
type Mode = "ready" | "playing" | "paused" | "over";
const initial = { score: 0, lives: 3, charge: 0, level: 1 };
const recordKey = "dna.neon.best";
const sample: Wave[] = [
  { p: 0.87, gem: -1, blocks: [1] },
  { p: 0.61, gem: 0, blocks: [-1] },
  { p: 0.38, gem: 1, blocks: [] },
];

export default function NeonRush() {
  const game = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const control = useRef<{
    toggle: () => void;
    move: (dir: number) => void;
  } | null>(null);
  const [mode, setMode] = useState<Mode>("ready");
  const [hud, show] = useState(initial);
  const [best, setBest] = useState(0);
  const playing = mode === "playing";
  useLayoutEffect(() => {
    if (!playing) return;
    const panel = game.current!;
    panel.focus({ preventScroll: true });
    const bounds = panel.getBoundingClientRect();
    const header = parseFloat(
      getComputedStyle(document.documentElement).scrollPaddingTop,
    );
    if (bounds.top < header || bounds.bottom > innerHeight - 12)
      panel.scrollIntoView({ block: "center", behavior: "instant" });
  }, [playing]);
  useEffect(() => {
    const board = canvas.current!;
    const ctx = board.getContext("2d", { alpha: false })!;
    const bg = skyline();
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false,
      frame = 0,
      last = 0,
      clock = 0;
    let state: Mode = "ready",
      stats = { ...initial },
      high = 0;
    let distance = 0,
      lane = 0,
      target = 0,
      nextGem = 0,
      damage = 0;
    let waves: Wave[] = sample,
      particles: Particle[] = [];
    try {
      high = Number(localStorage.getItem(recordKey)) || 0;
      setBest(high);
    } catch {}
    function render() {
      paint(
        ctx,
        bg,
        motion.matches ? 0 : clock,
        distance,
        waves,
        lane,
        (lane - target) * 0.85,
        stats.charge === 4,
        particles,
        damage,
      );
    }
    function schedule() {
      if (
        !frame &&
        visible &&
        !document.hidden &&
        (state === "playing" || (state === "ready" && !motion.matches))
      )
        frame = requestAnimationFrame(loop);
    }
    function change(next: Mode) {
      state = next;
      setMode(next);
      last = 0;
      cancelAnimationFrame(frame);
      frame = 0;
      render();
      schedule();
    }
    function toggle() {
      if (state === "playing") {
        change("paused");
        return;
      }
      if (state !== "paused") {
        stats = { ...initial };
        show({ ...stats });
        waves = [
          { p: 0.55, gem: 0, blocks: [1] },
          { p: 0.01, gem: -1, blocks: [0] },
        ];
        distance = 0;
        lane = target = damage = 0;
        nextGem = -1;
        particles = [];
      }
      change("playing");
    }
    function move(dir: number) {
      if (state === "playing") target = Math.max(-1, Math.min(1, target + dir));
    }
    control.current = { toggle, move };
    function burst(color: string) {
      if (motion.matches) return;
      for (let i = 0; i < 22; i++) {
        const a = Math.random() * Math.PI * 2;
        particles.push({
          x: 320 + target * 196,
          y: shipY - 18,
          vx: Math.cos(a) * 230,
          vy: Math.sin(a) * 220,
          ttl: 0.42,
          color,
        });
      }
    }
    function cross(wave: Wave) {
      if (target === wave.gem) {
        stats.score += 50;
        stats.charge = Math.min(4, stats.charge + 1);
        burst("#ffed85");
      } else if (wave.blocks.includes(target)) {
        if (stats.charge === 4) burst("#65ffff");
        else {
          stats.lives--;
          damage = motion.matches ? 0 : 0.84;
          burst("#ff6487");
        }
        stats.charge = 0;
      } else stats.score += 10;
      stats.level = Math.min(8, 1 + Math.floor(distance / 4.32));
      show({ ...stats });
      if (stats.score > high) {
        high = stats.score;
        setBest(high);
        try {
          localStorage.setItem(recordKey, String(high));
        } catch {}
      }
      if (!stats.lives) change("over");
    }
    function advance(dt: number) {
      const step = dt * (0.45 + (stats.level - 1) * 0.06);
      distance += step;
      damage = Math.max(0, damage - dt * 3);
      lane = motion.matches
        ? target
        : lane + (target - lane) * (1 - Math.exp(-dt * 16));
      for (const w of waves) w.p += step;
      const tail = waves[waves.length - 1];
      if (tail.p >= 0.54) {
        const choices = [-1, 0, 1].filter((n) => Math.abs(nextGem - n) <= 1);
        nextGem = choices[Math.floor(Math.random() * choices.length)];
        const blocks = [-1, 0, 1].filter((n) => n !== nextGem);
        if (stats.level === 1 || Math.random() > 0.52)
          blocks.splice(Math.random() < 0.5 ? 0 : 1, 1);
        waves.push({ p: tail.p - 0.54, gem: nextGem, blocks });
      }
      if (waves[0].p >= 1) cross(waves.shift()!);
      for (const p of particles) {
        p.x += dt * p.vx;
        p.y += dt * p.vy;
        p.ttl -= dt;
      }
      particles = particles.filter((p) => p.ttl > 0);
    }
    function loop(now: number) {
      frame = 0;
      if (state === "ready" && now - last < 40) {
        schedule();
        return;
      }
      const dt = last ? Math.min((now - last) / 1000, 0.07) : 0;
      last = now;
      clock += dt;
      if (state === "playing") advance(dt);
      render();
      schedule();
    }
    function visibility() {
      if (document.hidden || !visible) {
        if (state === "playing") change("paused");
        cancelAnimationFrame(frame);
        frame = last = 0;
      } else schedule();
    }
    function resize() {
      const scale = Math.max(
        0.65,
        Math.min(2, (board.clientWidth * devicePixelRatio) / 640),
      );
      board.width = Math.round(640 * scale);
      board.height = Math.round(520 * scale);
      ctx.setTransform(board.width / 640, 0, 0, board.height / 520, 0, 0);
      render();
    }
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(board);
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.intersectionRatio >= 0.55;
        visibility();
      },
      { threshold: [0, 0.55] },
    );
    observer.observe(board);
    function motionChanged() {
      if (motion.matches) {
        particles = [];
        damage = 0;
      }
      render();
      schedule();
    }
    motion.addEventListener("change", motionChanged);
    document.addEventListener("visibilitychange", visibility);
    resize();
    return () => {
      resizeObserver.disconnect();
      observer.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", motionChanged);
      document.removeEventListener("visibilitychange", visibility);
      control.current = null;
    };
  }, []);

  function move(direction: number) {
    control.current?.move(direction);
  }
  const toggle = () => control.current?.toggle();
  return (
    <div
      ref={game}
      className="arcade"
      role="group"
      aria-label="Neon Rush"
      aria-describedby="game-help"
      tabIndex={0}
      data-mode={mode}
      onKeyDown={(e) => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        const key = e.key.toLowerCase();
        if (playing && ["arrowleft", "a", "arrowright", "d"].includes(key)) {
          e.preventDefault();
          if (!e.repeat) move(key === "a" || key === "arrowleft" ? -1 : 1);
        }
        if (
          (playing && key === "escape") ||
          (e.target === e.currentTarget && (key === " " || key === "enter"))
        ) {
          e.preventDefault();
          if (!e.repeat) toggle();
        }
      }}
    >
      <div className="race">
        <canvas
          ref={canvas}
          width="640"
          height="520"
          aria-hidden="true"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            move(e.clientX < r.left + r.width / 2 ? -1 : 1);
          }}
        />
        <div className="game-hud">
          <b>
            <i>»</i> NEON <em>RUSH</em>
          </b>
          <span className="score" aria-label={"Skor " + hud.score}>
            {String(hud.score).padStart(5, "0")}
          </span>
          <span className="lives" aria-label={hud.lives + " nyawa"}>
            {[1, 2, 3].map((n) => (
              <svg
                key={n}
                viewBox="0 0 20 18"
                aria-hidden="true"
                fill={n <= hud.lives ? "#ff5f8b" : "#51467b"}
              >
                <path d="M10 17 1.6 9C-3 4 4-4 10 2.9 16-4 23 4 18.4 9Z" />
              </svg>
            ))}
          </span>
        </div>
        {(mode === "over" || mode === "paused") && (
          <div className="race-result" role="status">
            <strong>{mode === "over" ? "Game over" : "Jeda"}</strong>
            <span>
              Skor {hud.score} · Level {hud.level}
            </span>
          </div>
        )}
        {playing ? (
          <div className="game-controls">
            <button aria-label="Ke kiri" onClick={() => move(-1)}>
              <Icon name="left" size={23} />
            </button>
            <span>
              Lv. {hud.level} ·{" "}
              {hud.charge === 4
                ? "Perisai aktif"
                : "Perisai " + hud.charge + "/4"}
            </span>
            <button aria-label="Ke kanan" onClick={() => move(1)}>
              <Icon name="right" size={23} />
            </button>
          </div>
        ) : (
          <button className="start-race" onClick={toggle}>
            <Icon name="play" size={19} />
            {mode === "ready"
              ? "Mulai main"
              : mode === "paused"
                ? "Lanjutkan"
                : "Main lagi"}
          </button>
        )}
      </div>
      <div className="game-caption">
        <span className="best">
          <Icon name="trophy" size={16} /> Rekor {best}
        </span>
        {playing ? (
          <button onClick={toggle} className="game-pause">
            <Icon name="pause" size={16} />
            Jeda
          </button>
        ) : (
          <span>Ketuk kiri/kanan atau tekan ← →</span>
        )}
      </div>
      <p className="game-help" id="game-help">
        Ambil 4 kristal emas untuk perisai. Hindari blok merah.
      </p>
    </div>
  );
}
