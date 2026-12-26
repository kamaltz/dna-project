import {
  box,
  disc,
  glow,
  gradient,
  polygon,
  scenery,
  stars,
  type Action,
  type Game,
  type Point,
} from "./game";
const cols = 17,
  rows = 11,
  size = 34;
const directions: Partial<Record<Action, Point>> = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
};
const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;
const toScreen = ({ x, y }: Point) => ({ x: 48 + size * x, y: 83 + size * y });
export default function snake(): Game {
  const bg = scenery((c) => {
    c.fillStyle = gradient(c, 0, 480, "#071847", "#0d2860", "#062c42");
    c.fillRect(0, 0, 640, 480);
    stars(c);
    glow(c, 90, 250, 280, "#15ec9159");
    glow(c, 540, 250, 340, "#7450f793");
    box(c, 26, 61, 588, 384, 20, "#030c29ab", "#46dfff");
    for (let x = 0; x < cols; x++)
      for (let y = 0; y < rows; y++) {
        const p = toScreen({ x, y });
        box(c, p.x - 16, p.y - 16, 32, 32, 5, "#6aaaff10");
        disc(c, p.x, p.y, 1.5, "#83d5ff44");
      }
  });
  const body = Array.from({ length: 5 }, (_, i) => ({ x: 7 - i, y: 5 }));
  const demo = [
    [11, 3],
    [10, 3],
    [9, 3],
    [8, 3],
    [8, 4],
    [8, 5],
    [8, 6],
    [7, 6],
    [6, 6],
    [5, 6],
    [4, 6],
    [4, 5],
    [4, 4],
    [4, 3],
  ].map(([x, y]) => ({ x, y }));
  let food = { x: 11, y: 5 },
    direction = directions.right!,
    timer = 0;
  const turns: Point[] = [];
  const mines: Point[] = [];
  function empty() {
    const cells: Point[] = [];
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        if (
          !body.some((p) => same(p, { x, y })) &&
          !mines.some((p) => same(p, { x, y }))
        )
          cells.push({ x, y });
      }
    return cells[Math.floor(Math.random() * cells.length)];
  }
  const game: Game = {
    score: 0,
    over: false,
    status: "Panjang 5",
    input(key, x, y) {
      if (key === "tap") {
        const head = toScreen(body[0]);
        key =
          Math.abs(x - head.x) > Math.abs(y - head.y)
            ? x < head.x
              ? "left"
              : "right"
            : y < head.y
              ? "up"
              : "down";
      }
      const next = directions[key],
        prev = turns.at(-1) ?? direction;
      if (next && turns.length < 2 && next.x * prev.x + next.y * prev.y === 0)
        turns.push(next);
    },
    step(dt) {
      timer += dt;
      const delay = Math.max(0.092, 0.24 - game.score * 0.00024);
      if (timer < delay) return;
      timer -= delay;
      direction = turns.shift() ?? direction;
      // The opposite edge is a portal, so a first-time player can experiment safely.
      const head = {
        x: (body[0].x + direction.x + cols) % cols,
        y: (body[0].y + direction.y + rows) % rows,
      };
      const eating = same(head, food);
      if (!eating) body.pop();
      if (body.some((p) => same(p, head)) || mines.some((p) => same(p, head))) {
        game.over = true;
        return;
      }
      body.unshift(head);
      if (eating) {
        game.score += 25;
        game.status = "Panjang " + body.length;
        if (game.score % 100 === 0 && mines.length < 10) {
          const p = empty();
          if (p && Math.hypot(p.x - head.x, p.y - head.y) > 4) mines.push(p);
        }
        const slot = empty();
        if (slot) food = slot;
        else game.won = game.over = true;
      }
    },
    draw(c, t, preview) {
      bg(c);
      const fruit = toScreen(preview ? { x: 13, y: 3 } : food);
      const { x, y } = fruit;
      glow(c, x, y, 49 + 6 * Math.sin(4 * t), "#ffbc2bea");
      polygon(c, "#ff952c", x, y - 21, x + 15, y, x, y + 21, x - 15, y);
      polygon(c, "#ffec53", x, y - 21, x + 15, y, x - 15, y);
      polygon(c, "#fffcb4", x, y - 21, x, y + 21, x - 9, y);
      for (const p of mines) {
        const m = toScreen(p);
        box(c, m.x - 14, m.y - 14, 28, 28, 7, "#ff346a", "#ffd0dd");
      }
      const parts = preview ? demo : body;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = toScreen(parts[i]),
          hue = 158 + (115 * i) / parts.length;
        const color = "hsl(" + hue + " 95% 58%)";
        glow(c, p.x, p.y, 36, color);
        box(
          c,
          p.x - 16,
          p.y - 16,
          32,
          32,
          i ? 10 : 13,
          gradient(
            c,
            p.y - 16,
            p.y + 17,
            "#c3fffb",
            color,
            "hsl(" + hue + " 96% 35%)",
          ),
          "#afffff",
        );
        if (!i) {
          c.save();
          c.translate(p.x, p.y);
          c.rotate(Math.atan2(direction.y, direction.x));
          for (const s of [-1, 1]) {
            disc(c, 6, 7 * s, 5, "white");
            disc(c, 7, 7 * s, 3, "#03143b");
          }
          c.restore();
        }
      }
    },
  };
  return game;
}
