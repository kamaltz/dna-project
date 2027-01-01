"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import styles from "./header.module.css";

const strokes = {
  upRight: "M5 19 19 5M5 5h14v14",
  right: "M3 12h18m-7-7 7 7-7 7",
  left: "M21 12H3m7-7-7 7 7 7",
  down: "M12 3v18m-7-7 7 7 7-7",
  downRight: "M5 5l14 14M5 19h14V5",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2",
  menu: "M2 8h20M2 16h20",
  close: "M5 5l14 14M5 19 19 5",
  chat: "M21 11.5a9 9 0 0 1-9 9 11 11 0 0 1-4-.8L3 21l1.3-5A9 9 0 1 1 21 11.5ZM8 10h8m-8 4h5",
  design: "m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5",
  code: "M7 6 1 12l6 6m10-12 6 6-6 6M14 3l-4 18",
  support:
    "M5 3h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM12 17v4m-5 0h10",
  book: "M2 5q5-3 10 0 5-3 10 0v15q-5-3-10 0-5-3-10 0ZM12 5v15",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3",
  pause: "M8 5v14M16 5v14",
  play: "M6 4l13 8-13 8Z",
  check: "m4 13 5 5L20 6",
  up: "M12 21V3m-7 7 7-7 7 7",
  email:
    "M3 4h18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM2 6l10 7L22 6",
  phone:
    "M4 3h4l2 5-3 2c1 3 4 6 7 7l2-3 5 2v4c0 1-1 2-3 2C10 21 3 14 2 6c0-2 1-3 2-3Z",
  globe:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20Z",
  camera:
    "M8 2h8a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM17.5 6.5h.1",
  location:
    "M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 3",
  spark:
    "m10 3 2.5 7L19 13l-6.5 2.5L10 22l-2.5-6.5L1 13l6.5-3L10 3ZM19 2v6m-3-3h6",
  network: "M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4",
  trophy:
    "M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2q0 6 5 6m11-6h4q0 6-5 6M12 14v6m-5 1h10",
};
export function Icon({
  name,
  size = 18,
}: {
  name: keyof typeof strokes;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={strokes[name]} />
    </svg>
  );
}

export function ServiceIcon({ category }: { category: string }) {
  return (
    <span className="service-icon">
      <Icon
        size={22}
        name={
          category === "Design"
            ? "design"
            : category === "Web"
              ? "code"
              : category === "Learning"
                ? "book"
                : "support"
        }
      />
    </span>
  );
}

export function BrandMark() {
  return (
    <svg
      viewBox="0 0 48 40"
      width="42"
      height="36"
      fill="none"
      aria-hidden="true"
    >
      <path d="M3 33 16 7h9L12 33Z M17 33 30 7h9L26 33Z" fill="currentColor" />
      <path d="M30 7h9l7 26h-9z" fill="currentColor" />
    </svg>
  );
}

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="DNA Projects">
      <BrandMark />
      DNA Projects
    </Link>
  );
}

const destinations = [
  ["/#home", "Home", "home"],
  ["/#profil", "About", "profil"],
  ["/#karya", "Portfolio", "karya"],
  ["/jasa", "Services", "services"],
  ["/#contact", "Contact", "contact"],
];

// Both ribbons share one curve. Its outer control points turn inward to
// close the ends of the helix as the navigation becomes a compact dock.
function strand(fold: number) {
  const edge = 20 * fold;
  const handle = 12 + 8 * fold;
  const crest = 26 + 6 * fold;
  const lift = 0.5 - fold;
  const tip = 29 - 13 * fold;
  return `M${edge} ${tip} C${handle} ${lift} ${crest} ${lift} 44 16 S${88 - handle} ${32 - lift} ${88 - edge} ${32 - tip}`;
}

function Helix({ pathRef }: { pathRef?: React.Ref<SVGPathElement> }) {
  const id = useId();
  return (
    <svg
      className={styles.helix}
      viewBox="0 0 88 32"
      aria-hidden="true"
      fill="none"
      strokeWidth="2.6"
      strokeLinecap="round"
    >
      <defs>
        <path id={id} ref={pathRef} d={strand(0)} pathLength="100" />
      </defs>
      <path
        className={styles.rungs}
        d="M8 14v4M14 8v16M21 6v20M28 7v18M35 10v12M53 10v12M60 7v18M67 6v20M74 8v16M80 14v4"
      />
      <use href={`#${id}`} stroke="currentColor" />
      <use
        href={`#${id}`}
        transform="translate(0 32) scale(1 -1)"
        stroke="#9083ff"
      />
      <g stroke="white" strokeDasharray="6 94" strokeWidth="1.6">
        <use href={`#${id}`} />
        <use
          href={`#${id}`}
          transform="translate(0 32) scale(1 -1)"
          strokeDashoffset="45"
        />
      </g>
    </svg>
  );
}

export function Header({
  section = "home",
  onSection,
  still,
}: {
  section?: "home" | "services" | "login" | "karya";
  onSection?: (id: string) => void;
  still?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>(section);
  const frame = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const curve = useRef<SVGPathElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const percentage = useRef<HTMLSpanElement>(null);
  const selected = destinations.findIndex(([, , key]) => key === active);

  useEffect(() => {
    const dock = frame.current!;
    const light = surface.current!;
    const ribbon = curve.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    // Home already combines the system preference, explicit opt-in and game
    // state. Pages without the motion switch follow the system directly.
    const motionPaused = () => still ?? reduced.matches;
    let fold = 0;
    let goal = 0;
    let tick = 0;
    let lastTime = 0;
    let compact = false;
    let previous: number | undefined;
    const anchors =
      section === "home"
        ? ["contact", "karya", "profil"].map((id) =>
            document.getElementById(id),
          )
        : [];
    function draw(value: number) {
      fold = value;
      dock.style.setProperty("--fold", String(fold));
      ribbon.setAttribute("d", strand(fold));
      // Different thresholds avoid switching colours back and forth
      // when the user stops near the middle of the morph.
      const nextCompact = fold > (compact ? 0.28 : 0.52);
      if (nextCompact !== compact) {
        compact = nextCompact;
        dock.toggleAttribute("data-compact", compact);
      }
    }
    // Smooth discrete wheel steps locally. Stop requesting frames at rest.
    function animate(now: number) {
      const elapsed = Math.max(0, now - lastTime);
      lastTime = now;
      if (Math.abs(goal - fold) < 0.002) {
        draw(goal);
        tick = 0;
        return;
      }
      draw(goal + (fold - goal) * Math.exp(-elapsed / 75));
      tick = requestAnimationFrame(animate);
    }
    function sync() {
      const range = document.documentElement.scrollHeight - innerHeight;
      const y = Math.max(0, scrollY);
      const progress =
        range > 0 ? Math.round(Math.min(1, y / range) * 100) : -1;
      if (section === "home") {
        const target = anchors.find(
          (el) => el && el.getBoundingClientRect().top < innerHeight * 0.45,
        );
        const atBottom = range > 0 && y >= range - 2;
        setActive(atBottom ? "contact" : (target?.id ?? "home"));
      }
      // Scrub the silhouette and SVG together without changing the fixed
      // header's reserved height or the page's native scroll distance.
      const moving = !motionPaused();
      const distance = Math.max(180, Math.min(320, innerHeight * 0.36));
      const t = moving ? Math.min(1, y / distance) : 0;
      goal = t * t * (3 - 2 * t);
      if (!moving || previous === undefined) {
        cancelAnimationFrame(tick);
        tick = 0;
        if (previous === undefined || fold !== goal) draw(goal);
      } else if (!tick && fold !== goal) {
        lastTime = performance.now();
        tick = requestAnimationFrame(animate);
      }
      if (moving) {
        light.style.setProperty("--drift", String(Math.sin(y / 390)));
      }
      // Update the instrument directly, without re-rendering links on scroll.
      if (progress !== previous && percentage.current) {
        previous = progress;
        const value = Math.max(0, progress);
        percentage.current.textContent = String(value).padStart(2, "0") + "%";
        dock.style.setProperty("--progress", String(value));
        dock.toggleAttribute("data-static", progress < 0);
      }
    }
    function motionChanged() {
      dock.toggleAttribute("data-still", motionPaused());
      light.style.removeProperty("--pointer");
      light.style.removeProperty("--drift");
      sync();
    }
    function track(event: PointerEvent) {
      if (motionPaused() || event.pointerType !== "mouse") return;
      light.style.setProperty(
        "--pointer",
        String(event.clientX / innerWidth - 0.5),
      );
    }
    function reset() {
      light.style.removeProperty("--pointer");
    }
    motionChanged();
    const observer = new ResizeObserver(sync);
    observer.observe(document.body);
    if (still === undefined) reduced.addEventListener("change", motionChanged);
    dock.addEventListener("pointermove", track);
    dock.addEventListener("pointerleave", reset);
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(tick);
      reduced.removeEventListener("change", motionChanged);
      dock.removeEventListener("pointermove", track);
      dock.removeEventListener("pointerleave", reset);
      dock.removeAttribute("data-compact");
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [section, still]);

  useEffect(() => {
    if (!open) return;
    const mobile = matchMedia("(max-width: 950px)");
    function close() {
      setOpen(false);
    }
    function outside(event: Event) {
      if (
        event.target instanceof Node &&
        !frame.current?.contains(event.target)
      )
        close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      close();
      toggle.current?.focus();
    }
    mobile.addEventListener("change", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      mobile.removeEventListener("change", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <header className={`site-header ${styles.header}`} data-still={still}>
      <div className={styles.frame} ref={frame} data-open={open}>
        <div className={styles.surface} ref={surface} aria-hidden="true">
          <svg viewBox="0 0 1200 80" preserveAspectRatio="none" fill="none">
            {Array.from({ length: 8 }, (_, i) => (
              <path
                key={i}
                d={`M0 ${8 * i} Q180 ${135 - i * 8} 350 ${60 + i * 7} T690 ${82 - i * 2} S960 ${-40 + i * 14} 1200 ${50 - i * 5}`}
              />
            ))}
          </svg>
        </div>
        <div className={styles.identity} onClick={() => setOpen(false)}>
          <Brand />
          <Helix pathRef={curve} />
        </div>
        <button
          type="button"
          className={styles.toggle}
          ref={toggle}
          onClick={() => setOpen(!open)}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
          aria-controls="menu"
        >
          <span />
          <span />
        </button>
        <nav
          id="menu"
          aria-label="Navigasi utama"
          className={styles.menu}
          data-open={open}
          onClick={() => setOpen(false)}
        >
          <div className={styles.caption} aria-hidden="true">
            Explore <Helix />
          </div>
          <div className={styles.links}>
            {selected >= 0 && (
              <span
                className={styles.cursor}
                aria-hidden="true"
                style={{ transform: `translateX(${selected * 100}%)` }}
              />
            )}
            {destinations.map(([url, label, key], index) => (
              <Link
                key={key}
                href={url}
                scroll={!onSection || !url.startsWith("/#")}
                onNavigate={
                  onSection && url.startsWith("/#")
                    ? () => onSection(key)
                    : undefined
                }
                aria-current={key === active ? "location" : undefined}
              >
                <span aria-hidden="true">0{index + 1}</span>
                {label}
                <Icon name="upRight" />
              </Link>
            ))}
          </div>
        </nav>
        <div className={styles.actions}>
          <div className={styles.meter} aria-hidden="true">
            <svg
              width="28"
              height="28"
              viewBox="0 0 28 28"
              fill="none"
              stroke="currentColor"
            >
              <circle cx="14" cy="14" r="12" opacity=".2" />
              <circle
                cx="14"
                cy="14"
                r="12"
                pathLength="100"
                strokeWidth="2"
                transform="rotate(-90 14 14)"
              />
              <path
                d="M14 8.8v10m-4.2-4.2L14 19l4.2-4.4"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span ref={percentage}>00%</span>
          </div>
          <Link
            className={styles.start}
            href={section === "services" ? "#catalog" : "/jasa"}
            onClick={() => setOpen(false)}
          >
            Start a project <Icon name="upRight" size={18} />
          </Link>
        </div>
      </div>
    </header>
  );
}
