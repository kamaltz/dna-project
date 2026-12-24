// Perspective road in a 640 x 520 design space. The skyline is painted once per mount.
type Paint = CanvasRenderingContext2D;
type Color = string | CanvasGradient;
export const horizon = 208;
export const shipY = 366;
const mid = 320;
function shape(c: Paint, color: Color, ...xy: number[]) {
  c.beginPath();
  c.moveTo(xy[0], xy[1]);
  for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function fade(c: Paint, y: number, end: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, y, 0, end);
  colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
  return g;
}
function glow(c: Paint, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
export function skyline() {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 1040;
  const c = canvas.getContext("2d")!;
  c.scale(2, 2);
  let seed = 5849;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.fillStyle = fade(
    c,
    0,
    horizon,
    "#080d38",
    "#22206c",
    "#6431bc",
    "#d659d0",
    "#ff9d87",
  );
  c.fillRect(0, 0, 640, 520);
  glow(c, 264, 157, 250, "#ff4aaa90");
  for (let i = 0; i < 152; i++) {
    const x = rand() * 640,
      y = rand() * 158,
      s = rand() * 1.9;
    c.fillStyle = i % 2 ? "#f9ffffac" : "#acb9ff95";
    c.fillRect(x, y, s, s);
    if (i % 24 === 3) {
      c.fillRect(x - 3, y, 7, 0.75);
      c.fillRect(x, y - 3, 0.75, 7);
    }
  }
  for (const [x, y] of [
    [180, 75],
    [540, 89],
    [91, 105],
  ]) {
    const tail = c.createLinearGradient(x, y, x + 65, y - 25);
    tail.addColorStop(0, "#e1eaff");
    tail.addColorStop(1, "#9cb4ff00");
    shape(c, tail, x, y, x + 64, y - 27, x + 3, y + 1);
  }
  glow(c, mid, 154, 140, "#fe6b6b");
  c.save();
  c.beginPath();
  c.arc(mid, 157, 79, 0, 2 * Math.PI);
  c.clip();
  c.fillStyle = fade(c, 78, 213, "#fff7a0", "#ffbf66", "#ff718b", "#ff3998");
  c.fillRect(235, 75, 170, 59);
  for (let i = 0; i < 9; i++) c.fillRect(235, 136 + i * 10, 170, 8 - i * 0.7);
  c.restore();
  for (let i = 0; i < 22; i++) {
    const x = rand() * 650,
      y = 120 + rand() * 73;
    shape(c, "#ffe7e636", x, y, x + 50 + rand() * 54, y - 2, x + 18, y + 1);
  }
  for (let side = 0; side < 2; side++) {
    c.save();
    if (side) {
      c.translate(640, 0);
      c.scale(-1, 1);
    }
    for (let k = 0; k < 3; k++) {
      const color = ["#9943ab", "#5d3390", "#2d236e"][k];
      for (let x = -22; x < 295; x += 25 + rand() * 14) {
        const y = 118 + k * 19 + x * 0.17 - rand() * 29;
        const h = 212 - y;
        shape(c, color, x - 92, 214, x, y, x + 106, 214);
        shape(
          c,
          ["#fc80b6", "#bf5ac1", "#6543ad"][k],
          x,
          y,
          x + h * 0.41,
          y + h * 0.29,
          x + 106,
          214,
          x + h * 0.61,
          211,
        );
      }
    }
    for (let j = 0; j < 2; j++) {
      for (let x = -4; x < 292;) {
        const w = 6 + rand() * (j ? 22 : 12);
        const roof = 203 - (1 - x / 300) * (rand() * 104 + 18) * (j ? 1 : 0.82);
        c.fillStyle = j ? "#13184f" : "#412577";
        c.fillRect(x, roof, w, 222 - roof);
        c.fillStyle = j ? "#414aaf" : "#d560c3";
        c.fillRect(x + w - 2, roof, 2, 212 - roof);
        if (rand() > 0.46) {
          c.fillStyle = "#151547";
          c.fillRect(x + 3, roof - 7, w * 0.48, 8);
          c.fillRect(x + w * 0.45, roof - 23, 1, 20);
          c.fillStyle = "#ff95da";
          c.fillRect(x + w * 0.45, roof - 24, 2, 2);
        }
        for (let y = roof + 5; y < 207; y += 5) {
          c.fillStyle = rand() > 0.45 ? "#649bff" : "#fc70c8";
          if (rand() > 0.45) c.fillRect(x + 2, y, rand() * (w - 4), 1.5);
        }
        x += w + rand() * 4;
      }
    }
    c.restore();
  }
  c.fillStyle = fade(
    c,
    horizon,
    520,
    "#481469",
    "#161249",
    "#0c0d33",
    "#050921",
  );
  c.fillRect(0, horizon, 640, 520 - horizon);
  for (let i = -20; i < 21; i++)
    shape(
      c,
      "#a147ca65",
      mid + i * 11,
      horizon,
      mid + i * 102 - 1,
      520,
      mid + i * 102 + 1,
      520,
    );
  shape(
    c,
    fade(c, horizon, 520, "#6436a0", "#23216f", "#101747", "#090f35"),
    292,
    horizon,
    348,
    horizon,
    879,
    520,
    -239,
    520,
  );
  glow(c, mid, horizon, 94, "#ff9db580");
  return canvas;
}

function crystal(c: Paint) {
  glow(c, 0, 0, 39, "#ffbe3eb8");
  shape(c, "#ff821e", 0, -21, 14, -3, 0, 21, -14, -3);
  shape(c, "#ffdf4c", 0, -21, 14, -3, -14, -3);
  shape(c, "#fffac3", -14, -3, 0, -21, -4, -3);
  shape(c, "#fffb8e", -4, -3, 14, -3, 0, 21);
  shape(c, "#ffb912", 0, -21, 14, -3, 5, -3);
  shape(
    c,
    "#ffffff",
    0,
    -25,
    2,
    -19,
    7,
    -18,
    2,
    -17,
    0,
    -12,
    -1,
    -17,
    -6,
    -18,
    -1,
    -19,
  );
}
function obstacle(c: Paint) {
  glow(c, 0, 10, 75, "#ff2564a6");
  shape(c, "#fe5686", -61, 19, -51, -19, 51, -19, 61, 19);
  shape(c, "#a50445", -58, 16, -49, -15, 49, -15, 58, 16);
  for (const x of [-36, -12, 12, 36]) {
    shape(c, "#ffb4d0", x - 12, 11, x - 4, -10, x + 9, -10, x + 1, 11);
  }
  c.fillStyle = "#ffdfeb";
  c.fillRect(-50, -19, 100, 3);
  c.fillRect(-61, 16, 122, 3);
}
function ship(c: Paint, t: number, shield: boolean, bank: number) {
  c.save();
  c.rotate(bank * 0.12);
  c.scale(1, 0.85);
  if (shield) {
    glow(c, 0, -8, 96, "#33fdeb80");
    c.strokeStyle = "#7afff4";
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(0, -6, 83, 74, 0, 0, 2 * Math.PI);
    c.stroke();
  }
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    const length = 75 + Math.sin(22 * t) * 10;
    shape(
      c,
      fade(c, 15, length, "#dbffff", "#15c8ff", "#1c39ff00"),
      11,
      13,
      40,
      13,
      39,
      length + 15,
      23,
      length + 33,
    );
    glow(c, 26, 28, 43, "#00d9ffb8");
    shape(c, "#131753", 0, -68, 32, -16, 59, 4, 69, 35, 24, 27, 0, 38);
    shape(c, "#4183ff", 8, -16, 62, 12, 69, 30, 20, 21);
    shape(c, "#d7f4ff", 9, -28, 56, -2, 68, 26, 48, 15, 11, 5);
    shape(c, "#648fff", 36, -11, 59, -36, 68, 27, 55, 5);
    shape(c, "#f8fcff", 53, -1, 59, -36, 61, 9);
    shape(c, "#1536c2", 16, -22, 46, -2, 50, 10, 25, 2);
    shape(c, "#ff478a", 48, 17, 67, 26, 66, 30, 49, 23);
    shape(c, "#0a1745", 9, 2, 39, 8, 47, 25, 8, 25);
    shape(c, "#3d95ff", 12, 10, 36, 13, 39, 24, 11, 24);
    shape(c, "#8fffff", 14, 13, 35, 15, 36, 22, 13, 21);
    shape(c, "#fff", 15, 16, 34, 17, 34, 20, 15, 20);
    shape(c, side === 1 ? "#e4eeff" : "#fff", 0, -70, 24, -7, 0, 30);
    shape(
      c,
      side === 1 ? "#5d8bff" : "#254bc9",
      0,
      -65,
      11,
      -34,
      20,
      -3,
      0,
      32,
    );
    shape(c, "#091c64", 0, -47, 12, -13, 9, -1, 0, 6);
    shape(c, side === 1 ? "#68eaff" : "#12a9fd", 0, -42, 9, -13, 0, -6);
    shape(c, "#fff", 0, 9, 5, 4, 0, 29);
    c.restore();
  }
  c.restore();
}
export type Wave = { p: number; gem: number; blocks: number[] };
export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ttl: number;
  color: string;
};
export function paint(
  c: Paint,
  bg: HTMLCanvasElement,
  t: number,
  travel: number,
  waves: Wave[],
  lane: number,
  bank: number,
  shield: boolean,
  particles: Particle[],
  damage: number,
) {
  c.drawImage(bg, 0, 0, 640, 520);
  for (let i = 0; i < 13; i++) {
    const f = ((i + travel * 12) % 13) / 13;
    const y = horizon + 315 * f * f;
    c.fillStyle = "#c462f456";
    c.fillRect(0, y, 640, 0.4 + f * 1.8);
  }
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(mid, 0);
    c.scale(sign, 1);
    shape(c, "#d731c5", 28, horizon, 31, horizon, 580, 520, 556, 520);
    shape(c, "#feefff", 28, horizon, 29, horizon, 566, 520, 559, 520);
    shape(c, "#23dbff", 25, horizon, 26, horizon, 531, 520, 524, 520);
    shape(c, "#939fff91", 9, horizon, 10, horizon, 190, 520, 186, 520);
    for (let i = 0; i < 8; i++) {
      const f = ((i + travel * 7) % 8) / 8;
      const y = horizon + 194 * f * f;
      const x = 31 + (y - horizon) * 1.79;
      c.fillStyle = "#401674";
      c.fillRect(x, y - 83 * f, 10 * f, 80 * f);
      c.fillStyle = "#ff54df";
      c.fillRect(x, y - 83 * f, 5 * f, 83 * f);
      c.fillStyle = "#fff5fa";
      c.fillRect(x, y - 82 * f, 2 * f, 78 * f);
      glow(c, x, y - 83 * f, 22 * f, "#ff38af");
    }
    c.restore();
  }
  for (const row of [...waves].reverse()) {
    const d = row.p / (2.6 - 1.6 * row.p);
    const y = horizon + (shipY - horizon) * d;
    const scale = 0.15 + d * 0.9;
    for (const pos of [...row.blocks, row.gem]) {
      const gem = pos === row.gem;
      c.save();
      c.translate(mid + pos * (18 + 178 * d), y - (gem ? 32 : 13) * scale);
      c.scale(scale, scale);
      if (gem) {
        c.translate(0, Math.sin(t * 3 + row.p) * 3);
        crystal(c);
      } else obstacle(c);
      c.restore();
    }
  }
  c.save();
  c.translate(mid + lane * 196, shipY + Math.sin(t * 2.8) * 3);
  ship(c, t, shield, bank);
  c.restore();
  for (const p of particles) {
    c.globalAlpha = Math.min(1, p.ttl * 3);
    c.fillStyle = p.color;
    c.fillRect(p.x, p.y, 6, 6);
  }
  c.globalAlpha = 1;
  if (damage > 0) {
    c.strokeStyle = "rgba(255,64,93," + damage + ")";
    c.lineWidth = 24;
    c.strokeRect(0, 0, 640, 520);
  }
}
