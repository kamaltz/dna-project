import {
  clamp,
  disc,
  gradient,
  glow,
  polygon,
  scenery,
  stars,
  tau,
  type Game,
} from "./game";
const point = (a: number, lane: number) => ({
  x: 320 + (116 + lane * 71) * Math.cos(a),
  y: 259 + (88 + lane * 49) * Math.sin(a),
});
export default function orbit(): Game {
  const bg = scenery((c) => {
    c.fillStyle = gradient(c, 0, 480, "#090d31", "#352478", "#080d32");
    c.fillRect(0, 0, 640, 480);
    glow(c, 468, 215, 280, "#a12fff91");
    glow(c, 178, 311, 206, "#1b81ff8f");
    stars(c, 350);
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.ellipse(320, 259, 116 + i * 71, 88 + i * 49, 0, 0, tau);
      c.strokeStyle = "#c8ddff9f";
      c.lineWidth = 2;
      c.stroke();
    }
    glow(c, 320, 259, 122, "#cf9eff");
    const g = c.createRadialGradient(287, 216, 2, 320, 259, 69);
    g.addColorStop(0, "#fff6f9");
    g.addColorStop(0.5, "#db90ff");
    g.addColorStop(0.88, "#7740ee");
    g.addColorStop(1, "#2b1665");
    disc(c, 320, 259, 70, g);
    c.save();
    c.translate(320, 259);
    c.rotate(-0.4);
    c.beginPath();
    c.arc(0, 0, 70, 0, tau);
    c.clip();
    for (let i = -3; i <= 3; i++) {
      c.beginPath();
      c.ellipse(0, i * 17 - 20, 88, 24, 0, 0, Math.PI);
      c.strokeStyle = "#ffd5ff57";
      c.lineWidth = i % 2 ? 4 : 10;
      c.stroke();
    }
    c.restore();
  });
  let angle = 0,
    lane = 1,
    shown = 1,
    lives = 3,
    speed = 1.16;
  // Each gate has one crystal, one mine and one safe bypass.
  const gates = Array.from({ length: 6 }, (_, i) => ({
    angle: ((i + 1) * tau) / 6,
    gem: (i + 1) % 3,
    mine: (i + 2) % 3,
  }));
  const game: Game = {
    score: 0,
    over: false,
    status: "3 nyawa",
    input(key, x, y) {
      if (key === "tap")
        lane = clamp(
          Math.round((Math.hypot((x - 320) / 1.34, y - 259) - 88) / 49),
          0,
          2,
        );
      else if (key === "action") lane = (lane + 1) % 3;
      else lane = clamp(lane + (key === "up" || key === "left" ? -1 : 1), 0, 2);
    },
    step(dt, reduced) {
      angle += speed * dt;
      shown = reduced
        ? lane
        : shown + (lane - shown) * (1 - Math.exp(-dt * 26));
      if (angle >= gates[0].angle) {
        const gate = gates.shift()!;
        if (lane === gate.mine) lives--;
        else game.score += lane === gate.gem ? 50 : 10;
        game.over = lives === 0;
        game.status = lives + " nyawa";
        speed = Math.min(2.45, speed + 0.026);
        const gem = Math.floor(Math.random() * 3);
        gates.push({
          angle: gate.angle + tau,
          gem,
          mine: (gem + 1 + Math.floor(Math.random() * 2)) % 3,
        });
      }
    },
    draw(c, t, preview, reduced) {
      bg(c);
      const a = preview ? 0.55 + Math.sin(t) * 0.28 : angle;
      for (const gate of gates) {
        if (!preview && gate.angle - angle > tau - 0.45) continue;
        const gem = point(gate.angle, gate.gem),
          mine = point(gate.angle, gate.mine);
        c.save();
        c.translate(gem.x, gem.y);
        glow(c, 0, 0, 32, "#ffac21");
        polygon(c, "#ffb413", 0, -18, 12, 0, 0, 18, -12, 0);
        polygon(c, "#fffca3", 0, -18, 0, 18, -12, 0);
        c.restore();
        c.save();
        c.translate(mine.x, mine.y);
        glow(c, 0, 0, 34, "#ff1549");
        if (!reduced) c.rotate(t);
        for (let i = 0; i < 6; i++) {
          c.rotate(tau / 6);
          polygon(c, "#ff3f62", -6, -9, 0, -22, 6, -9);
        }
        disc(c, 0, 0, 14, "#ff7580");
        disc(c, 0, 0, 11, "#94113c");
        disc(c, -3, -4, 4, "#ff899d");
        c.restore();
      }
      if (!reduced)
        for (let i = 1; i < 18; i++) {
          const p = point(a - i * 0.027, shown);
          disc(c, p.x, p.y, 12 - i * 0.62, "#45edffaf");
        }
      const p = point(a, shown);
      glow(c, p.x, p.y, 44, "#23faff");
      disc(c, p.x, p.y, 14, "#f6ffff");
    },
  };
  return game;
}
