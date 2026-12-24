import * as T from "three";
import { enamel, geometry } from "./sculpture";

export type Sculpture = {
  select: (index: number) => void;
  pause: (value: boolean) => void;
  dispose: () => void;
};

export function start(root: HTMLElement): Sculpture | null {
  const canvas = root.querySelector("canvas")!;
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) return null;
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(38, 1, 0.1, 40);
  camera.position.z = 12.4;
  const shapes = [geometry(0)];
  const mesh = new T.Mesh(shapes[0], enamel());
  scene.add(mesh);

  let index = 0,
    desired = 0,
    reveal = 1;
  let active = false,
    paused = false,
    lost = false;
  let frame = 0,
    previous = 0,
    elapsed = 0,
    progress = 0;
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0;
  let lastSize = 0,
    height = 1;
  function resize() {
    height = root.clientHeight;
    const pixels = Math.min(
      1250,
      Math.round(canvas.clientWidth * Math.min(1.65, devicePixelRatio)),
    );
    if (pixels > 0 && pixels !== lastSize) {
      renderer.setSize(pixels, pixels, false);
      lastSize = pixels;
    }
    scroll();
    requestDraw();
  }
  function scroll() {
    const next = T.MathUtils.clamp(
      -root.getBoundingClientRect().top / height,
      0,
      1,
    );
    if (progress === next) return;
    progress = next;
    if (!paused) {
      positionLayers(progress);
      requestDraw();
    }
  }
  function positionLayers(p: number) {
    root.style.setProperty("--travel", String(p));
    root.classList.toggle("past-controls", p >= 1 / 6);
    root.classList.toggle("past-headline", p >= 1 / 2.15);
  }
  function move(e: PointerEvent) {
    if (e.pointerType !== "mouse" || paused) return;
    targetX = e.clientX / innerWidth - 0.5;
    targetY = e.clientY / innerHeight - 0.5;
  }
  function reset() {
    targetX = targetY = 0;
  }
  function requestDraw() {
    if (active && !document.hidden && !lost && !frame)
      frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    const dt = previous ? Math.min((now - previous) / 1000, 0.06) : 0;
    previous = now;
    if (!paused) {
      elapsed += dt;
      x = T.MathUtils.damp(x, targetX, 5, dt);
      y = T.MathUtils.damp(y, targetY, 5, dt);
    }
    if (index !== desired) {
      if (!paused) reveal = Math.max(0, reveal - dt * 5);
      if (paused || reveal === 0) {
        index = desired;
        mesh.geometry = shapes[index] ??= geometry(index);
      }
    } else reveal = Math.min(1, reveal + dt * 3.8);
    if (paused) reveal = 1;

    const p = paused ? 0 : progress;
    const t = elapsed;
    mesh.rotation.set(
      0.22 + 0.28 * Math.sin(t * 0.48) + y * 0.62 + p * 1.8,
      -0.22 +
        0.46 * Math.sin(t * 0.39) +
        x * 0.76 -
        p * 2.65 +
        (1 - reveal) * 1.2,
      [-0.32, 0.22, 0.5][index] +
        0.18 * Math.sin(t * 0.4) +
        t * 0.065 +
        p * 1.5,
    );
    mesh.position.y = 0.09 * Math.sin(t * 1.2);
    mesh.scale.setScalar(1 - Math.pow(1 - reveal, 3));
    renderer.render(scene, camera);
    if (!root.classList.contains("rendered")) root.classList.add("rendered");
    if (!paused) requestDraw();
  }
  function visibility() {
    if (!active || document.hidden || lost) {
      cancelAnimationFrame(frame);
      frame = previous = 0;
    } else requestDraw();
  }
  function contextLost() {
    lost = true;
    root.classList.remove("rendered");
    visibility();
  }
  function restore() {
    lost = false;
    visibility();
  }
  const observer = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    visibility();
  });
  const sizing = new ResizeObserver(resize);
  sizing.observe(canvas);
  sizing.observe(root);
  observer.observe(root);
  document.addEventListener("visibilitychange", visibility);
  window.addEventListener("scroll", scroll, { passive: true });
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", reset);
  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", restore);
  resize();
  return {
    select(next) {
      desired = next;
      requestDraw();
    },
    pause(value) {
      paused = value;
      root.classList.toggle("paused", paused);
      positionLayers(paused ? 0 : progress);
      requestDraw();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizing.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("scroll", scroll);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", reset);
      canvas.removeEventListener("webglcontextlost", contextLost);
      canvas.removeEventListener("webglcontextrestored", restore);
      root.classList.remove(
        "rendered",
        "paused",
        "past-controls",
        "past-headline",
      );
      root.style.removeProperty("--travel");
      shapes.forEach((shape) => shape.dispose());
      mesh.material.dispose();
      renderer.dispose();
    },
  };
}
