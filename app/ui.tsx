"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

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

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="DNA Projects">
      <svg
        viewBox="0 0 48 40"
        width="42"
        height="36"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M3 33 16 7h9L12 33Z M17 33 30 7h9L26 33Z"
          fill="currentColor"
        />
        <path d="M30 7h9l7 26h-9z" fill="currentColor" />
      </svg>
      DNA Projects
    </Link>
  );
}

export function Header({
  section = "home",
  onSection,
}: {
  section?: "home" | "services" | "login" | "karya";
  onSection?: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>(section);
  useEffect(() => {
    if (section !== "home") return;
    function sync() {
      const key = ["contact", "karya", "profil"].find((id) => {
        const section = document.getElementById(id);
        return (
          section && section.getBoundingClientRect().top < innerHeight * 0.45
        );
      });
      const atBottom =
        window.scrollY + innerHeight >=
        document.documentElement.scrollHeight - 2;
      setActive(atBottom ? "contact" : (key ?? "home"));
    }
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, [section]);
  return (
    <header
      className="site-header"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <div className="wrap bar">
        <Brand />
        <nav
          id="menu"
          aria-label="Navigasi utama"
          className={open ? "expanded" : ""}
          onClick={() => setOpen(false)}
        >
          {[
            ["/#home", "Home", "home"],
            ["/#profil", "About", "profil"],
            ["/#karya", "Portfolio", "karya"],
            ["/jasa", "Services", "services"],
            ["/#contact", "Contact", "contact"],
          ].map(([url, label, key]) => (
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
              {label}
            </Link>
          ))}
        </nav>
        <div className="bar-actions">
          <Link
            className="cta"
            href={section === "services" ? "#catalog" : "/jasa"}
          >
            Start a project <Icon name="upRight" size={16} />
          </Link>
          <button
            type="button"
            className="menu-button"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            aria-controls="menu"
          >
            <Icon name={open ? "close" : "menu"} size={23} />
          </button>
        </div>
      </div>
    </header>
  );
}
