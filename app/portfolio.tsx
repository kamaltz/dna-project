"use client";
import { useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "./ui";
import Cover from "./cover";
import WorkTags from "./work-tags";
import Threads from "./threads";
import { ScrollTrigger, gsap } from "./cinematic";
import { rememberPoster } from "./poster";
import type { Work } from "./lib/services";

export type Tile = Pick<
  Work,
  "id" | "name" | "summary" | "category" | "image" | "tags"
> & { note: string };
const number = (n: number) => String(n).padStart(2, "0");

function DesignNotes({ items, moving }: { items: Tile[]; moving: boolean }) {
  const [selected, setSelected] = useState(0);
  const art = useRef<HTMLDivElement>(null);
  const notes = items
    .filter((item) => item.note && item.note !== item.summary)
    .slice(0, 3);
  const current = notes[selected] ?? notes[0];
  if (!current) return null;
  const url = "/portfolio/" + current.id;
  function remember() {
    if (art.current && moving) rememberPoster(current.id, art.current);
  }
  return (
    <section className="notes wrap" aria-label="Catatan desain">
      <div className="notes-copy">
        <span className="eyebrow">Design notes</span>
        <h3>
          Di balik desain<span>.</span>
        </h3>
        {notes.length > 1 && (
          <div
            className="note-picker"
            role="group"
            aria-label="Pilih catatan karya"
          >
            {notes.map((note, i) => (
              <button
                key={note.id}
                aria-pressed={note === current}
                onClick={() => setSelected(i)}
              >
                {note.name}
              </button>
            ))}
          </div>
        )}
        <div aria-live="polite">
          {notes.length === 1 && <h4>{current.name}</h4>}
          <p>{current.note}</p>
        </div>
        <Link className="note-link" href={url} onNavigate={remember}>
          Baca tentang Proyek <Icon name="upRight" />
        </Link>
        <Link className="project-history-link" href="/resume#projects">
          Lihat daftar proyek di résumé <Icon name="upRight" size={16} />
        </Link>
      </div>
      <div className="note-visual" data-tone={selected}>
        <Link
          href={url}
          onNavigate={remember}
          aria-label={"Buka studi kasus " + current.name}
        >
          <div className="note-window">
            <div className="note-bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span>{current.name}</span>
            </div>
            <div ref={art} className="note-image">
              <Cover src={current.image} />
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}

export default function Portfolio({
  works,
  moving,
  preview = false,
}: {
  works: Tile[];
  preview?: boolean;
  moving: boolean;
}) {
  const section = useRef<HTMLElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const touch = useRef<number | null>(null);
  const [chosen, setFilter] = useState("Semua");
  const filter = works.some((w) => w.category === chosen) ? chosen : "Semua";
  const [active, setActive] = useState(0);
  const items = works.filter(
    (item) => filter === "Semua" || item.category === filter,
  );
  const count = items.length;

  useLayoutEffect(() => {
    const root = section.current!;
    const stage = root.querySelector<HTMLElement>(".folio-stage")!;
    const track = root.querySelector<HTMLElement>(".projects")!;
    const viewport = track.parentElement!;
    viewport.scrollLeft = 0;
    setActive(0);
    if (!moving || count < 2) return;
    gsap.registerPlugin(ScrollTrigger);
    let cleanup: () => void;
    function configure() {
      cleanup?.();
      const bar = parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue("--bar"),
      );
      const last = track.lastElementChild as HTMLElement;
      const distance = last.offsetLeft + last.offsetWidth - track.clientWidth;
      if (distance < 1 || stage.offsetHeight > innerHeight - bar + 1) {
        ScrollTrigger.refresh();
        return;
      }
      viewport.scrollLeft = 0;
      root.style.setProperty("--runway", distance + "px");
      root.dataset.horizontal = "true";
      const shift = gsap.quickSetter(track, "x", "px");
      const cards = Array.from(track.children) as HTMLElement[];
      let previous = -1;
      function draw(p: number) {
        shift(-distance * p);
        const current = p * (count - 1);
        const next = Math.round(current);
        if (next !== Math.round(previous)) setActive(next);
        cards.forEach((card, i) => {
          const delta = gsap.utils.clamp(-1, 1, i - current);
          if (previous >= 0 && delta === gsap.utils.clamp(-1, 1, i - previous))
            return;
          card.style.setProperty("--tilt", String(delta * -10) + "deg");
          card.style.setProperty("--pan", String(delta * -5) + "%");
          card.style.setProperty("--zoom", String(1 - Math.abs(delta) * 0.075));
        });
        previous = current;
      }
      const scroll = ScrollTrigger.create({
        trigger: root,
        start: "top " + bar,
        end: "+=" + distance,
        onRefresh: (self) => draw(self.progress),
        onUpdate: (self) => draw(self.progress),
      });
      trigger.current = scroll;
      draw(scroll.progress);
      cleanup = () => {
        scroll.kill();
        trigger.current = null;
        delete root.dataset.horizontal;
        root.style.removeProperty("--runway");
        gsap.set(track, { clearProps: "transform" });
        cards.forEach((card) => {
          card.style.removeProperty("--zoom");
          card.style.removeProperty("--tilt");
          card.style.removeProperty("--pan");
        });
      };
    }
    const observer = new ResizeObserver(configure);
    observer.observe(stage);
    observer.observe(viewport);
    configure();
    return () => {
      observer.disconnect();
      cleanup?.();
    };
  }, [moving, filter, count, works]);

  function go(n: number, immediate = false) {
    if (count < 2) return;
    const index = Math.min(count - 1, Math.max(0, n));
    const p = index / (count - 1);
    const scroll = trigger.current;
    const behavior = immediate || !moving ? "instant" : "smooth";
    if (scroll) {
      window.scrollTo({
        top: scroll.start + (scroll.end - scroll.start) * p,
        behavior,
      });
    } else {
      const view =
        section.current!.querySelector<HTMLElement>(".folio-window")!;
      view.scrollTo({
        left: (view.scrollWidth - view.clientWidth) * p,
        behavior,
      });
    }
  }
  return (
    <>
      <section id="karya" ref={section} aria-label="Portfolio">
        <div className="folio-stage wrap">
          <Threads pattern="ribbon" />
          <div className="folio-top">
            <span className="eyebrow">Portfolio</span>
            {count > 1 && (
              <div className="folio-controls">
                <span>
                  {number(active + 1)} / {number(count)}
                </span>
                <button
                  type="button"
                  aria-label="Karya sebelumnya"
                  disabled={!active}
                  onClick={() => go(active - 1)}
                >
                  <Icon name="left" />
                </button>
                <button
                  type="button"
                  aria-label="Karya selanjutnya"
                  disabled={active >= count - 1}
                  onClick={() => go(active + 1)}
                >
                  <Icon name="right" />
                </button>
              </div>
            )}
          </div>
          {preview && (
            <strong className="eyebrow">Pratinjau draf portofolio</strong>
          )}
          <div className="filter-row">
            <h2>
              Karya<span>.</span>
            </h2>
            <div className="filters">
              {["Semua", ...new Set(works.map((w) => w.category))].map(
                (name) => (
                  <button
                    key={name}
                    aria-pressed={name === filter}
                    onClick={() => {
                      if (filter === name) return;
                      if (trigger.current && trigger.current.progress > 0)
                        window.scrollTo({
                          top: trigger.current.start,
                          behavior: "instant",
                        });
                      setFilter(name);
                    }}
                  >
                    {name}
                  </button>
                ),
              )}
            </div>
          </div>
          {!works.length && (
            <p className="empty-catalog">Karya baru sedang disiapkan.</p>
          )}
          <div
            className="folio-window"
            onScroll={(e) => {
              const el = e.currentTarget;
              if (!trigger.current && el.scrollWidth > el.clientWidth)
                setActive(
                  Math.round(
                    (el.scrollLeft / (el.scrollWidth - el.clientWidth)) *
                      (count - 1),
                  ),
                );
            }}
            onTouchStart={(e) => {
              touch.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (trigger.current && touch.current !== null) {
                const dx = e.changedTouches[0].clientX - touch.current;
                if (Math.abs(dx) > 54) go(active - Math.sign(dx));
              }
              touch.current = null;
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                const next = Math.min(
                  count - 1,
                  Math.max(0, active + (e.key === "ArrowRight" ? 1 : -1)),
                );
                section.current
                  ?.querySelectorAll<HTMLElement>(".projects a")
                  [next]?.focus({ preventScroll: true });
              }
            }}
          >
            <div className="projects">
              {items.map(({ id, name, summary, category, image, tags }, index) => (
                <article key={id}>
                  <Link
                    href={"/portfolio/" + id}
                    aria-disabled={preview && index === 0 && filter === "Semua"}
                    onClick={(e) => {
                      if (preview && id === works[0]?.id) e.preventDefault();
                    }}
                    aria-label={"Lihat detail " + name}
                    onFocus={(e) => {
                      if (e.target.matches(":focus-visible")) go(index, true);
                    }}
                    onNavigate={() => {
                      const art =
                        section.current?.querySelectorAll<HTMLElement>(
                          ".project-art",
                        )[index];
                      if (art && moving) rememberPoster(id, art);
                    }}
                  >
                    <div className="project-art">
                      {image && <Cover src={image} wide={count === 1} />}
                      <span className="folio-number">
                        {number(index + 1)} / {category}
                      </span>
                    </div>
                    <h3>
                      {name}
                      <span>
                        <Icon name="upRight" size={22} />
                      </span>
                    </h3>
                    <p>{summary}</p>
                    <WorkTags tags={tags} compact/>
                  </Link>
                </article>
              ))}
            </div>
          </div>
          {count > 1 && (
            <div className="folio-meter" aria-hidden="true">
              <span
                style={{
                  width: 100 / count + "%",
                  transform: "translateX(" + active * 100 + "%)",
                }}
              />
            </div>
          )}
        </div>
      </section>
      <DesignNotes
        key={filter}
        items={preview ? items.filter((i) => i.id !== works[0]?.id) : items}
        moving={moving}
      />
    </>
  );
}
