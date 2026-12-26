import {
  box,
  glow,
  gradient,
  label,
  scenery,
  stars,
  type Game,
  type Ctx,
} from "./game";
const pieces = [
  [
    [0, 0],
    [0, 1],
    [1, 1],
  ],
  [
    [0, 0],
    [1, 0],
  ],
  [
    [0, 0],
    [1, 0],
    [2, 0],
    [1, 1],
    [1, 2],
  ],
  [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 2],
    [2, 2],
  ],
  [
    [0, 0],
    [1, 0],
    [2, 0],
  ],
  [
    [0, 0],
    [2, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [2, 1],
    [2, 2],
  ],
];
const colors = [
  "#ff883c",
  "#f34793",
  "#9354ff",
  "#4274ff",
  "#28d1ed",
  "#26df93",
  "#ffc334",
];
const N = 10,
  S = 38;
function tile(c: Ctx, x: number, y: number, id: number, s = S) {
  const color = colors[id];
  c.shadowBlur = 9;
  c.shadowColor = color;
  box(
    c,
    x + 1,
    y + 1,
    s - 2,
    s - 2,
    7,
    gradient(c, y, y + s, color, color + "b0"),
    "#ffffffbf",
  );
  c.shadowBlur = 0;
  box(
    c,
    x + 4,
    y + 4,
    s - 8,
    s * 0.38,
    4,
    gradient(c, y, y + s * 0.5, "#ffffff99", "#ffffff00"),
  );
}
export default function block(): Game {
  const bg = scenery((c) => {
    c.fillStyle = gradient(c, 0, 480, "#0c1237", "#342371", "#170e48");
    c.fillRect(0, 0, 640, 480);
    stars(c);
    glow(c, 80, 380, 290, "#ff3dca77");
    glow(c, 610, 260, 220, "#247fff99");
    box(c, 123, 60, 394, 394, 16, "#080d28", "#847cff");
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++)
        box(c, 131 + i * S, 68 + j * S, 36, 36, 4, "#141c42");
  });
  const empty = () => Array(N).fill(-1) as number[];
  let grid = Array.from({ length: N }, empty),
    x = 4,
    y = 0,
    index = 0,
    next = 4,
    shape = pieces[index],
    timer = 0,
    lines = 0;
  const bag: number[] = [];
  function take() {
    if (!bag.length) bag.push(...pieces.map((_, i) => i));
    return bag.splice(Math.floor(Math.random() * bag.length), 1)[0];
  }
  function fits(px: number, py: number, form = shape) {
    return form.every(([u, v]) => grid[py + v]?.[px + u] === -1);
  }
  function bottom() {
    let b = y;
    while (fits(x, b + 1)) b++;
    return b;
  }
  function land() {
    for (const [u, v] of shape) grid[y + v][x + u] = index;
    grid = grid.filter((row) => row.includes(-1));
    const removed = N - grid.length;
    lines += removed;
    while (grid.length < N) grid.unshift(empty());
    game.score += 5 + removed * removed * 100;
    game.status = lines + " baris";
    x = 4;
    y = 0;
    index = next;
    shape = pieces[index];
    next = take();
    timer = 0;
    if (!fits(x, y)) game.over = true;
  }
  const game: Game = {
    score: 0,
    over: false,
    status: "0 baris",
    input(key) {
      if (key === "up" || key === "tap") {
        const h = Math.max(...shape.map((p) => p[1]));
        const turned = shape.map(([u, v]) => [h - v, u]);
        for (const offset of [0, -1, 1, -2, 2])
          if (fits(x + offset, y, turned)) {
            x += offset;
            shape = turned;
            break;
          }
      } else if (key === "down" || key === "action") {
        y = bottom();
        land();
      } else {
        const dx = key === "left" ? -1 : 1;
        if (fits(x + dx, y)) x += dx;
      }
    },
    step(dt) {
      timer += dt;
      if (timer >= Math.max(0.17, 0.78 - lines * 0.032)) {
        timer = 0;
        if (fits(x, y + 1)) y++;
        else land();
      }
    },
    draw(c, t, preview) {
      bg(c);
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const id = preview
            ? j >= [6, 5, 6, 7, 9, 8, 7, 6, 5, 6][i]
              ? (Math.floor(i / 2) + Math.floor(j / 2)) % 7
              : -1
            : grid[j][i];
          if (id >= 0) tile(c, 130 + i * S, 67 + j * S, id);
        }
      const end = preview ? 7 : bottom();
      for (const [u, v] of shape) {
        const px = 130 + (x + u) * S;
        box(c, px + 2, 69 + (end + v) * S, 34, 34, 6, "#ffffff14", "#ffffff9c");
        tile(
          c,
          px,
          67 + (y + v) * S + (preview ? 70 + Math.sin(t * 2) * 7 : 0),
          index,
        );
      }
      if (!preview) {
        label(c, "NEXT", 576, 124, 21, "#c3cdff");
        for (const [u, v] of pieces[next])
          tile(c, 542 + u * 23, 143 + v * 23, next, 23);
      }
    },
  };
  return game;
}
