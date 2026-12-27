import * as T from "three";
import { enamel, shapes as buildShapes } from "./sculpture";
import { softwareScene } from "./software-scene";

export type Sculpture = {
  travel: (progress: number) => void;
  select: (index: number) => void;
  pause: (value: boolean) => void;
  dispose: () => void;
};

export function start(root: HTMLElement): Sculpture | null {
  const canvas = root.querySelector<HTMLCanvasElement>(".dna-knot canvas")!;
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  const fallback = context ? null : canvas.getContext("2d");
  if (!context && !fallback) return null;
  const renderer = context
    ? new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
    : null;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(38, 1, 0.1, 40);
  camera.position.z = 13.4;
  const shapes = buildShapes();
  const mesh = new T.Mesh(shapes[0], enamel());
  scene.add(mesh);
  const software = fallback ? softwareScene(fallback, mesh, camera) : null;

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
  let lastSize = 0;
  let slowFrames = 0;
  let compact = false;
  const enlarged = (p: number) => p > 0.14 && p < 0.92;
  function resize() {
    // Render at the travel resolution only while the sculpture is enlarged.
    const size = enlarged(progress)
      ? Math.min(innerWidth * 0.94, innerHeight * 0.76, 820)
      : Math.max(144, canvas.clientWidth);
    const pixels = Math.min(
      software ? (compact ? 288 : 432) : compact ? 420 : 760,
      Math.ceil(size * (compact ? 0.82 : Math.min(1.4, devicePixelRatio))),
    );
    if (pixels > 0 && pixels !== lastSize) {
      if (software) software.resize(pixels);
      else renderer.setSize(pixels, pixels, false);
      lastSize = pixels;
    }
    requestDraw();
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
    // The smaller docked loop keeps turning until it actually leaves the screen.
    const interval = progress === 1 || software ? 40 : 32;
    if (previous && now - previous < interval && !paused) {
      requestDraw();
      return;
    }
    const dt = previous ? Math.min((now - previous) / 1000, 0.06) : 0;
    // Drop one resolution tier on sustained slow frames, without repeatedly
    // reallocating the WebGL buffer as scroll speed changes.
    if (!compact && !paused && enlarged(progress)) {
      slowFrames =
        dt > (software ? 0.055 : 0.043)
          ? slowFrames + 1
          : Math.max(0, slowFrames - 1);
      if (slowFrames >= 5) {
        compact = true;
        resize();
      }
    }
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
        mesh.geometry = shapes[index];
        mesh.material.uniforms.radius.value = index === 0 ? 0.78 : 0.84;
      }
    } else reveal = Math.min(1, reveal + dt * 3.8);
    if (paused) reveal = 1;

    const t = elapsed;
    const morph = T.MathUtils.smootherstep(progress, 0.23, 0.56);
    mesh.material.uniforms.morph.value = morph;
    const free = 1 - morph;
    mesh.rotation.set(
      free * (0.22 + 0.5 * Math.sin(t * 1.1) + y * 1.25) +
        morph * (0.32 * Math.sin(t * 1.4) + y * 0.46),
      free * (-0.22 + 0.66 * Math.sin(t * 0.87) + x * 1.4) +
        morph * (0.46 * Math.sin(t * 0.98) + x * 0.48) -
        morph * 2 * Math.PI +
        (1 - reveal) * 1.2,
      free * ([-0.32, 0.22, 0.5][index] + 0.72 * Math.sin(t * 0.83)) +
        morph * (-0.13 + 0.21 * Math.cos(t * 0.81)),
    );
    mesh.position.y = (0.26 - 0.15 * morph) * Math.sin(t * 2.2);
    mesh.scale.setScalar(1 - Math.pow(1 - reveal, 3));
    if (software) software.draw();
    else renderer.render(scene, camera);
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
  observer.observe(canvas);
  document.addEventListener("visibilitychange", visibility);
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", reset);
  canvas.addEventListener("webglcontextlost", contextLost);
  canvas.addEventListener("webglcontextrestored", restore);
  resize();
  return {
    travel(value) {
      const changeSize = enlarged(value) !== enlarged(progress);
      progress = value;
      if (changeSize) resize();
      else requestDraw();
    },
    select(next) {
      desired = next;
      requestDraw();
    },
    pause(value) {
      paused = value;
      requestDraw();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      sizing.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", reset);
      canvas.removeEventListener("webglcontextlost", contextLost);
      canvas.removeEventListener("webglcontextrestored", restore);
      root.classList.remove("rendered");
      shapes.forEach((shape) => shape.dispose());
      mesh.material.dispose();
      renderer?.dispose();
    },
  };
}
