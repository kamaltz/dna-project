"use client";
import { useLayoutEffect, useRef } from "react";
import Cover from "./cover";

let pending: { id: string; bounds: DOMRect; time: number } | null = null;

export function rememberPoster(id: string, element: HTMLElement) {
  pending = {
    id,
    bounds: element.getBoundingClientRect(),
    time: performance.now(),
  };
}

export default function Poster({
  id,
  name,
  image,
}: {
  id: string;
  name: string;
  image: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const origin = useRef(pending);
  useLayoutEffect(() => {
    const from = origin.current;
    pending = null;
    if (
      !from ||
      from.id !== id ||
      performance.now() - from.time > 5000 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const poster = ref.current!;
    // Run after Next has applied its route scroll, before painting the new poster.
    let animation: Animation | undefined;
    const frame = requestAnimationFrame(() => {
      const to = poster.getBoundingClientRect();
      const bounds = from.bounds;
      const dx = bounds.x + bounds.width / 2 - to.x - to.width / 2;
      const dy = bounds.y + bounds.height / 2 - to.y - to.height / 2;
      if (!to.width || !to.height) return;
      animation = poster.animate(
        [
          {
            translate: dx + "px " + dy + "px",
            scale: bounds.width / to.width + " " + bounds.height / to.height,
            rotate: "-4deg",
          },
          { translate: "0px 0px", scale: "1 1", rotate: "0deg" },
        ],
        {
          id: "portfolio-cover",
          duration: 800,
          easing: "cubic-bezier(.2,.76,.21,1)",
        },
      );
    });
    return () => {
      cancelAnimationFrame(frame);
      animation?.cancel();
    };
  }, [id]);
  return (
    <a
      ref={ref}
      className="case-poster"
      href="#detail"
      aria-label={"Lihat detail " + name}
    >
      <Cover src={image} priority />
      <span aria-hidden="true">↘</span>
    </a>
  );
}
