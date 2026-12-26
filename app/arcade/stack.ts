import {
  clamp,
  disc,
  glow,
  gradient,
  label,
  polygon,
  random,
  scenery,
  stars,
  type Game,
  type Ctx,
} from "./game";

function sky(c: Ctx) {
  const rnd = random(423);
  c.fillStyle = gradient(
    c,
    0,
    480,
    "#242470",
    "#5455db",
    "#9781f7",
    "#ffb1d5",
    "#6991fc",
  );
  c.fillRect(0, 0, 640, 480);
  stars(c, 115);
  glow(c, 478, 200, 192, "#ffeeb996");
  c.save();
  c.translate(507, 128);
  c.rotate(-0.34);
  const ring = () => {
    c.strokeStyle = "#ffdbffaf";
    c.lineWidth = 5;
    c.stroke();
  };
  c.beginPath();
  c.ellipse(0, 0, 79, 12, 0, Math.PI, 2 * Math.PI);
  ring();
  disc(c, 0, 0, 41, gradient(c, -41, 41, "#fffaf0", "#ffb1d2", "#9d73ee"));
  c.beginPath();
  c.ellipse(0, 0, 79, 12, 0, 0, Math.PI);
  ring();
  c.restore();
  for (const [x, y] of [
    [96, 115],
    [174, 65],
    [433, 86],
    [536, 213],
  ]) {
    polygon(c, "#ffffff98", x, y, x + 67, y - 28, x + 2, y + 1);
  }
  // Sunlit clouds and floating city outposts at different depths.
  for (let layer = 0; layer < 5; layer++) {
    const horizon = 222 + layer * 58;
    for (let x = -45; x < 710; x += 10) {
      const y = horizon + Math.sin(x * 0.02 + layer * 3) * 22 + rnd() * 19;
      const r = 22 + rnd() * 38;
      disc(
        c,
        x,
        y,
        r,
        gradient(
          c,
          y - r,
          y + r,
          layer < 3 ? "#ffe9fb" : "#ffceef",
          "#d3bcff",
          "#716bec",
        ),
      );
    }
    c.fillStyle = gradient(
      c,
      horizon - 58,
      horizon + 54,
      "#ad83ff00",
      "#b996ffbc",
    );
    c.fillRect(0, horizon - 58, 640, 120);
    if (layer === 0 || layer === 2) {
      c.save();
      c.translate(layer ? 550 : 96, horizon - 13);
      c.scale(layer ? 1.15 : 0.84, layer ? 1.15 : 0.84);
      polygon(
        c,
        "#434599",
        -83,
        0,
        82,
        0,
        52,
        34,
        17,
        40,
        -7,
        87,
        -31,
        40,
        -56,
        43,
      );
      for (let i = 0; i < 25; i++) {
        const x = rnd() * 140 - 70;
        polygon(
          c,
          i % 2 ? "#6763b9" : "#5650a8",
          x,
          0,
          x + 14,
          0,
          x + 5,
          18 + rnd() * (69 - Math.abs(x) * 0.75),
        );
      }
      polygon(c, "#b4cfff", -84, 0, 0, -12, 83, 0, 2, 13);
      for (let i = 0; i < 21; i++) {
        const x = rnd() * 120 - 60,
          h = (0.2 + rnd()) * (98 - Math.abs(x) * 1.4);
        c.fillStyle = gradient(c, -h, 0, "#353c9d", "#9987eb");
        c.fillRect(x, -h, 9, h);
        c.fillStyle = "#ffccb4";
        c.fillRect(x + 7, -h, 2, h);
        c.fillRect(x + 6, -h - 9, 1, 10);
        for (let j = 4; j < h; j += 6) c.fillRect(x + 2, -j, 2, 2);
      }
      c.restore();
    }
  }
}
type Slab = { x: number; z: number; w: number; d: number; level: number };
function slab(c: Ctx, b: Slab, cam: number, offset = 0) {
  const x = 320 + b.x - b.z,
    y = 218 + (cam - b.level) * 24 + (b.x + b.z) * 0.37 + offset;
  const right = x + b.w,
    left = x - b.d,
    front = right - b.d;
  const a = y + b.w * 0.37,
    e = y + b.d * 0.37,
    f = a + b.d * 0.37;
  const hue = 270 - (b.level % 19) * 9;
  const tint = (s: number, l: number) =>
    "hsl(" + hue + " " + s + "% " + l + "%)";
  c.lineWidth = 1.6;
  c.strokeStyle = "#e9ffffaa";
  c.lineJoin = "round";
  polygon(
    c,
    gradient(c, e, f + 22, tint(96, 61), tint(92, 42)),
    left,
    e,
    front,
    f,
    front,
    f + 23,
    left,
    e + 23,
  );
  c.stroke();
  polygon(
    c,
    gradient(c, a, f + 23, tint(100, 53), tint(95, 30)),
    front,
    f,
    right,
    a,
    right,
    a + 23,
    front,
    f + 23,
  );
  c.stroke();
  polygon(
    c,
    gradient(c, y, f, tint(96, 75), tint(96, 57)),
    x,
    y,
    right,
    a,
    front,
    f,
    left,
    e,
  );
  c.strokeStyle = "#eeffff";
  c.lineWidth = 2;
  c.stroke();
}
export default function stack(): Game {
  const bg = scenery(sky);
  let base: Slab = { x: -76, z: -76, w: 152, d: 152, level: 10 };
  const tower = Array.from({ length: 11 }, (_, level) => ({ ...base, level }));
  let phase = -0.82,
    cam = 10,
    streak = 0,
    flash = 0;
  let scrap: Slab | undefined,
    behind = false,
    fall = 0;
  const moving = (shift: number) => {
    const next = { ...base, level: base.level + 1 };
    if (next.level % 2) next.x += shift;
    else next.z += shift;
    return next;
  };
  const position = () => Math.sin(phase) * 182;
  const game: Game = {
    score: 0,
    over: false,
    status: "Lantai 0",
    input(key) {
      if (key !== "tap" && key !== "action") return;
      const shift = position(),
        perfect = Math.abs(shift) < 7;
      const next = moving(perfect ? 0 : shift);
      const axis = next.level % 2 ? "x" : "z",
        size = axis === "x" ? "w" : "d";
      if (Math.abs(shift) >= base[size]) {
        game.over = true;
        return;
      }
      if (!perfect) {
        behind = shift < 0;
        scrap = { ...next, [size]: Math.abs(shift) };
        if (shift > 0) scrap[axis] = base[axis] + base[size];
        fall = 0;
        next[axis] = Math.max(base[axis], next[axis]);
        next[size] -= Math.abs(shift);
      }
      streak = perfect ? streak + 1 : 0;
      flash = perfect ? 0.68 : 0;
      game.score += 10 + streak * 10;
      base = next;
      tower.push(base);
      if (tower.length > 18) tower.shift();
      game.status = "Lantai " + (base.level - 10);
      phase = -Math.PI / 2;
    },
    step(dt, reduced) {
      phase += dt * clamp(1.48 + (base.level - 10) * 0.061, 1.48, 3.6);
      cam = reduced
        ? base.level
        : cam + (base.level - cam) * (1 - Math.exp(-dt * 12));
      if (scrap) {
        fall += dt;
        if (fall > 0.8 || reduced) scrap = undefined;
      }
      flash = Math.max(0, flash - dt);
    },
    draw(c, t, preview) {
      bg(c);
      const shift = preview ? 64 + Math.sin(t * 1.1) * 47 : position();
      const top = moving(shift);
      if (scrap && behind) slab(c, scrap, cam, fall * fall * 900);
      for (const b of tower) slab(c, b, cam);
      if (scrap && !behind) slab(c, scrap, cam, fall * fall * 900);
      c.shadowBlur = 18;
      c.shadowColor = "#39ffff";
      slab(c, top, cam, preview ? -54 : -8);
      c.shadowBlur = 0;
      if (flash > 0) {
        c.shadowColor = "#111656";
        c.shadowBlur = 8;
        label(c, "Perfect ×" + streak, 320, 95, 30);
        c.shadowBlur = 0;
      }
    },
  };
  return game;
}
