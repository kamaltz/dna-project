import {
  box,
  clamp,
  disc,
  glow,
  gradient,
  label,
  scenery,
  stars,
  type Ctx,
  type Game,
} from "./game";
const colors = [
  "#ff5899",
  "#049fea",
  "#9a52fc",
  "#ff952c",
  "#13c998",
  "#ffba06",
  "#535fff",
  "#ff3c60",
  "#9033e7",
];
const radius = [20, 26, 33, 41, 50, 61, 74, 89, 107];
const left = 92,
  right = 548,
  floor = 451,
  limit = 136;
type Ball = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  id: number;
  age: number;
};
const make = (x: number, y: number, id: number): Ball => ({
  x,
  y,
  id,
  vx: 0,
  vy: 0,
  age: 0,
});
function ball(c: Ctx, x: number, y: number, id: number) {
  const r = radius[id];
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.5, 0, x, y, r);
  g.addColorStop(0, "#fff");
  g.addColorStop(0.32, colors[id]);
  g.addColorStop(0.75, colors[id]);
  g.addColorStop(1, "#43238b");
  disc(c, x, y, r, g);
  c.fillStyle = "#ffffffbd";
  c.beginPath();
  c.ellipse(
    x - r * 0.38,
    y - r * 0.52,
    r * 0.29,
    r * 0.13,
    -0.65,
    0,
    Math.PI * 2,
  );
  c.fill();
  label(c, String(2 ** (id + 1)), x, y + r * 0.27, r * 0.78);
}
export default function merge(): Game {
  const bg = scenery((c) => {
    c.fillStyle = gradient(
      c,
      0,
      480,
      "#702582",
      "#f082ac",
      "#ffce9a",
      "#e37ec2",
    );
    c.fillRect(0, 0, 640, 480);
    stars(c);
    glow(c, 85, 324, 245, "#fff1bcbb");
    glow(c, 550, 208, 307, "#ffa5cf");
    box(
      c,
      left - 5,
      limit - 10,
      right - left + 10,
      floor - limit + 16,
      14,
      "#ffffff1e",
      "#fff3",
    );
    c.fillStyle = "#ffffffac";
    c.fillRect(left - 5, limit, 5, floor - limit);
    c.fillRect(right, limit, 5, floor - limit);
    c.fillRect(left - 5, floor, right - left + 10, 6);
    c.setLineDash([10, 8]);
    c.strokeStyle = "#ff245c";
    c.beginPath();
    c.moveTo(left, limit);
    c.lineTo(right, limit);
    c.stroke();
    c.setLineDash([]);
  });
  const balls: Ball[] = [];
  let aim = 320,
    id = 0,
    next = 0,
    cooldown = 0,
    overflow = 0;
  function constrain(b: Ball) {
    const r = radius[b.id];
    if (b.y > floor - r) {
      b.y = floor - r;
      b.vy = -Math.abs(b.vy) * 0.16;
      b.vx *= 0.89;
    }
    if (b.x < left + r || b.x > right - r) {
      b.x = clamp(b.x, left + r, right - r);
      b.vx *= -0.32;
    }
  }
  function simulate(dt: number) {
    cooldown -= dt;
    for (const b of balls) {
      b.age += dt;
      b.vy += dt * 935;
      b.vx *= 0.998;
      b.x += dt * b.vx;
      b.y += dt * b.vy;
      constrain(b);
    }
    // Resolve several contacts per step so a ball can be supported by a pile.
    for (let pass = 0; pass < 5; pass++) {
      for (let i = 0; i < balls.length; i++) {
        const a = balls[i];
        for (let j = i + 1; j < balls.length; j++) {
          const b = balls[j],
            dx = b.x - a.x,
            dy = b.y - a.y;
          const ra = radius[a.id],
            rb = radius[b.id],
            sum = ra + rb;
          if (dx * dx + dy * dy >= sum * sum) continue;
          if (a.id === b.id) {
            balls.splice(j, 1);
            game.score += 2 ** (a.id + 2);
            if (a.id === radius.length - 1) {
              game.over = game.won = true;
              return;
            }
            Object.assign(a, make((a.x + b.x) / 2, (a.y + b.y) / 2, a.id + 1));
            a.vy = -85;
            constrain(a);
            break;
          }
          const d = Math.hypot(dx, dy) || 0.001,
            nx = dx / d,
            ny = dy / d;
          const share = (rb * rb) / (ra * ra + rb * rb),
            push = sum - d;
          a.x -= nx * push * share;
          a.y -= ny * push * share;
          b.x += nx * push * (1 - share);
          b.y += ny * push * (1 - share);
          const impulse =
            Math.min(0, (b.vx - a.vx) * nx + (b.vy - a.vy) * ny) * 1.16;
          a.vx += nx * impulse * share;
          a.vy += ny * impulse * share;
          b.vx -= nx * impulse * (1 - share);
          b.vy -= ny * impulse * (1 - share);
        }
        constrain(a);
      }
    }
    overflow = balls.some((b) => b.age > 0.84 && b.y - radius[b.id] < limit)
      ? overflow + dt
      : 0;
    if (overflow > 0.85) game.over = true;
  }
  const game: Game = {
    score: 0,
    over: false,
    input(key, x) {
      const r = radius[id];
      if (key === "left" || key === "right") {
        aim = clamp(aim + (key === "left" ? -32 : 32), left + r, right - r);
        return;
      }
      if (cooldown > 0) return;
      if (key === "tap") aim = clamp(x, left + r, right - r);
      if (balls.some((b) => Math.hypot(aim - b.x, 90 - b.y) < r + radius[b.id]))
        return;
      balls.push(make(aim, 90, id));
      cooldown = 0.48;
      id = next;
      next = Math.floor(Math.random() * 4);
      aim = clamp(aim, left + radius[id], right - radius[id]);
    },
    step(dt) {
      const count = Math.ceil(dt * 120);
      for (let k = 0; k < count && !game.over; k++) simulate(dt / count);
    },
    draw(c, t, preview) {
      bg(c);
      if (preview) {
        for (const [x, y, n] of [
          [153, 390, 5],
          [288, 377, 6],
          [413, 401, 4],
          [499, 410, 3],
          [483, 318, 4],
          [366, 306, 2],
          [212, 282, 5],
          [125, 293, 2],
          [311, 252, 0],
          [423, 237, 3],
          [159, 214, 0],
          [265, 214, 1],
        ])
          ball(c, x, y, n);
      } else for (const b of balls) ball(c, b.x, b.y, b.id);
      if (cooldown <= 0) {
        for (
          let y = 90 + radius[id] + 10;
          y < (preview ? 220 : floor);
          y += 15
        ) {
          if (balls.some((b) => Math.hypot(aim - b.x, y - b.y) < radius[b.id]))
            break;
          disc(c, aim, y, 3, "#fff9");
        }
        ball(c, aim, 90 + (preview ? Math.sin(t * 2) * 5 : 0), id);
      }
      if (!preview) {
        label(c, "NEXT", 590, 182, 18);
        ball(c, 590, 236, next);
        if (overflow > 0)
          box(c, left, limit - 3, right - left, 6, 3, "#ff0b54");
      }
    },
  };
  return game;
}
