export type Ctx = CanvasRenderingContext2D;
export type Action = "left" | "up" | "down" | "right" | "action" | "tap";
export type Point = { x: number; y: number };
export type Game = {
  score: number;
  over: boolean;
  won?: boolean;
  status?: string;
  input: (key: Action, x?: number, y?: number) => void;
  step: (dt: number, reduced: boolean) => void;
  draw: (c: Ctx, time: number, preview: boolean, reduced: boolean) => void;
};
export type Factory = () => Game;
export const tau = Math.PI * 2;
export const clamp = (x: number, low: number, high: number) =>
  Math.min(high, Math.max(low, x));
export function random(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

type Color = string | CanvasGradient;
export function gradient(
  c: Ctx,
  y: number,
  bottom: number,
  ...colors: string[]
) {
  const g = c.createLinearGradient(0, y, 0, bottom);
  colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
  return g;
}
export function polygon(c: Ctx, fill: Color, ...points: number[]) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
export function disc(c: Ctx, x: number, y: number, r: number, fill: Color) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = fill;
  c.fill();
}
export function glow(c: Ctx, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
export function box(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: Color,
  stroke?: string,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 1.5;
    c.stroke();
  }
}
export function label(
  c: Ctx,
  s: string,
  x: number,
  y: number,
  size = 20,
  color = "#fff",
) {
  c.fillStyle = color;
  c.textAlign = "center";
  c.font = "bold " + size + "px Arial";
  c.fillText(s, x, y);
}
export function stars(c: Ctx, n = 150) {
  const rnd = random(964);
  for (let i = 0; i < n; i++) {
    const x = rnd() * 640,
      y = rnd() * 480,
      r = rnd() * 1.5;
    disc(c, x, y, r, "#ffffffad");
    if (i % 16 === 0)
      polygon(
        c,
        "#fff",
        x - 5,
        y,
        x - 1,
        y - 1,
        x,
        y - 7,
        x + 1,
        y - 1,
        x + 5,
        y,
        x + 1,
        y + 1,
        x,
        y + 7,
        x - 1,
        y + 1,
      );
  }
}
// Static scenery is rasterized once per game, in logical 640 × 480 coordinates.
export function scenery(paint: (c: Ctx) => void) {
  const bg = document.createElement("canvas");
  bg.width = 1280;
  bg.height = 960;
  const c = bg.getContext("2d")!;
  c.scale(2, 2);
  paint(c);
  return (ctx: Ctx) => ctx.drawImage(bg, 0, 0, 640, 480);
}
