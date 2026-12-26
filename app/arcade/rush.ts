import { skyline, paint, type Wave, shipY, type Particle } from "../neon-art";
import type { Game } from "./game";
const sample: Wave[] = [
  { p: 0.87, gem: -1, blocks: [1] },
  { p: 0.61, gem: 0, blocks: [-1] },
  { p: 0.38, gem: 1, blocks: [] },
];

export default function rush(): Game {
  const bg = skyline();
  const stats = { score: 0, lives: 3, charge: 0, level: 1 };
  const status = () =>
    stats.lives +
    " ♥ · Lv. " +
    stats.level +
    " · " +
    (stats.charge === 4 ? "Perisai aktif" : "Perisai " + stats.charge + "/4");
  let distance = 0,
    lane = 0,
    target = 0,
    nextGem = -1,
    damage = 0,
    reduced = false;
  const waves: Wave[] = [
    { p: 0.55, gem: 0, blocks: [1] },
    { p: 0.01, gem: -1, blocks: [0] },
  ];
  let particles: Particle[] = [];
  function burst(color: string) {
    if (reduced) return;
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
        damage = reduced ? 0 : 0.84;
        burst("#ff6487");
      }
      stats.charge = 0;
    } else stats.score += 10;
    stats.level = Math.min(8, 1 + Math.floor(distance / 4.32));
    game.score = stats.score;
    game.status = status();
    game.over = stats.lives === 0;
  }
  function advance(dt: number) {
    const step = dt * (0.45 + (stats.level - 1) * 0.06);
    distance += step;
    damage = Math.max(0, damage - dt * 3);
    lane = reduced ? target : lane + (target - lane) * (1 - Math.exp(-dt * 16));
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

  const game: Game = {
    score: 0,
    over: false,
    status: status(),
    input(key, x) {
      const left = key === "tap" ? x < 320 : key === "left";
      target = Math.max(-1, Math.min(1, target + (left ? -1 : 1)));
    },
    step(dt, reduce) {
      reduced = reduce;
      advance(dt);
    },
    draw(c, t, preview, reduce) {
      c.scale(1, 480 / 520);
      paint(
        c,
        bg,
        t,
        distance,
        preview ? sample : waves,
        lane,
        (lane - target) * 0.85,
        stats.charge === 4,
        reduce ? [] : particles,
        reduce ? 0 : damage,
      );
    },
  };
  return game;
}
