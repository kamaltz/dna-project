"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Brand, Header, Icon } from "./ui";
import { WhatsAppBubble } from "./whatsapp";
import Arcade from "./arcade/arcade";
import Threads from "./threads";
import { SectionView } from "./section-view";
import type { Sections } from "./lib/sections";
import type { Work } from "./lib/services";
import type { Sculpture } from "./scene";
import "./motion.css";

function Hero() {
  const hero = useRef<HTMLElement>(null);
  const [game, setGame] = useState({ index: 0, playing: false });
  const [paused, setPaused] = useState(false);
  const [scene, setScene] = useState<Sculpture | null>(null);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (reduced) return;
    let active = true;
    let sculpture: Sculpture | null = null;
    import("./scene")
      .then(({ start }) => {
        if (!active) return;
        sculpture = start(hero.current!);
        setScene(sculpture);
      })
      .catch(() => {
        /* Keep the CSS animation if the device cannot start WebGL. */
      });
    return () => {
      active = false;
      sculpture?.dispose();
      setScene(null);
    };
  }, [reduced]);
  const still = paused || game.playing || reduced;
  useEffect(() => {
    scene?.pause(still);
    scene?.select(game.index % 3);
  }, [game, still, scene]);
  useEffect(() => {
    const el = hero.current!;

    let frame = 0;
    function draw() {
      frame = 0;
      const p = still
        ? 0
        : Math.min(
            1,
            Math.max(0, -el.getBoundingClientRect().top / innerHeight),
          );
      scene?.travel(p);
      el.style.setProperty("--travel", p.toFixed(4));
      el.classList.toggle("past-controls", p > 0.18);
      el.classList.toggle("past-headline", p > 0.48);
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    if (!still) window.addEventListener("scroll", scroll, { passive: true });
    draw();
    window.addEventListener("resize", scroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, [still, scene]);
  return (
    <section
      ref={hero}
      id="home"
      data-still={still}
      data-paused={paused}
      aria-label="DNA Projects"
    >
      <div id="hero">
        <div aria-hidden="true" className="orbit-field">
          <div className="orbits">
            <i />
            <i />
            <i />
          </div>
          <div className="satellite">
            <i />
          </div>
          <div className="satellite">
            <i />
          </div>
          <div className="satellite">
            <i />
          </div>
          <div className="satellite">
            <i />
          </div>
        </div>
        <div className="wrap hero-layout">
          <div className="headline">
            <p className="eyebrow">Portfolio of Dena Kamal</p>
            <h1>
              DNA
              <span
                aria-hidden="true"
                className="dna-knot"
                style={{
                  backgroundImage:
                    "url(/sculpture-" + (game.index % 3) + ".webp)",
                }}
              >
                <canvas />
              </span>
              <br />
              Projects<span>.</span>
            </h1>
            <p className="hero-copy">
              Desain antarmuka, pengembangan web, dan solusi IT untuk kebutuhan
              digital Anda.
            </p>
            <div className="hero-actions">
              <a className="cta" href="#karya">
                Lihat karya <Icon name="downRight" />
              </a>
              <Link className="secondary-action" href="/jasa">
                Jelajahi jasa <Icon name="upRight" />
              </Link>
            </div>
          </div>
          <Arcade onGame={setGame} />
          <div className="hero-foot">
            <a href="#profil" className="explore">
              <span>
                <Icon name="down" size={16} />
              </span>
              Scroll to explore
            </a>
            {!reduced && (
              <button
                className="motion-switch"
                aria-pressed={paused}
                onClick={() => setPaused((v) => !v)}
              >
                <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
                {paused ? "Aktifkan efek" : "Jeda efek"}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home({
  works,
  sections,
}: {
  works: Pick<Work, "id" | "name" | "category" | "summary" | "image">[];
  sections: Sections;
}) {
  const [filter, set] = useState("Semua");
  return (
    <>
      <Header />
      <main>
        <Hero />
        <div className="skill-strip" aria-hidden="true">
          <div>
            {[0, 1].map((n) => (
              <div key={n}>
                {[
                  "UI/UX Design",
                  "Web Development",
                  "IT Solutions",
                  "Graphic Design",
                  "DNA Arcade",
                ].map((label) => (
                  <span key={label}>
                    {label}
                    <b>✳</b>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <section id="profil">
          <Threads />
          <div className="wrap">
            <SectionView section="about" data={sections.about} />
          </div>
        </section>
        <section id="karya" className="wrap">
          <span className="eyebrow">Portfolio</span>
          <div className="filter-row">
            <h2>
              Karya pilihan<span>.</span>
            </h2>
            <div className="filters">
              {["Semua", ...new Set(works.map((w) => w.category))].map(
                (name) => (
                  <button
                    key={name}
                    aria-pressed={filter === name}
                    onClick={() => set(name)}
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
          <div className="projects">
            {works
              .filter((w) => filter === "Semua" || w.category === filter)
              .map(({ id, name, category, summary, image }, index) => (
                <article key={id}>
                  <Link
                    href={"/portfolio/" + id}
                    aria-label={"Lihat detail " + name}
                  >
                    <div className="project-art">
                      <img loading="lazy" src={image} alt="" />
                      <span className="folio-number">
                        {String(index + 1).padStart(2, "0")} / {category}
                      </span>
                    </div>
                    <h3>
                      {name}
                      <span>
                        <Icon name="upRight" size={22} />
                      </span>
                    </h3>
                    <p>{summary}</p>
                  </Link>
                </article>
              ))}
          </div>
        </section>
      </main>
      <footer id="contact">
        <Threads />
        <div className="wrap">
          <SectionView section="contact" data={sections.contact} />
          <div className="credits">
            <Brand />
            <a href="#home">
              <span>Kembali </span>ke atas ↑
            </a>
          </div>
        </div>
      </footer>
      <WhatsAppBubble />
    </>
  );
}
