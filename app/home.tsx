"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Brand, Header, Icon } from "./ui";
import { WhatsAppBubble } from "./whatsapp";
import NeonRush from "./neon-rush";
import { SectionView } from "./section-view";
import type { Sections } from "./lib/sections";
import type { Work } from "./lib/services";

function Hero() {
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = hero.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function draw() {
      frame = 0;
      const p = motion.matches
        ? 0
        : Math.min(
            1,
            Math.max(0, -el.getBoundingClientRect().top / innerHeight),
          );
      el.style.setProperty("--travel", p.toFixed(4));
      el.classList.toggle("past-controls", p > 0.18);
      el.classList.toggle("past-headline", p > 0.48);
    }
    function scroll() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function toggle() {
      window.removeEventListener("scroll", scroll);
      if (!motion.matches)
        window.addEventListener("scroll", scroll, { passive: true });
      draw();
    }
    toggle();
    motion.addEventListener("change", toggle);
    window.addEventListener("resize", scroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      motion.removeEventListener("change", toggle);
    };
  }, []);
  return (
    <section ref={hero} id="home" aria-label="DNA Projects">
      <div id="hero">
        <div className="wrap hero-layout">
          <div className="headline">
            <p className="eyebrow">Portfolio of Dena Kamal</p>
            <h1>
              DNA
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
          <NeonRush />
          <div className="hero-foot">
            <a href="#profil" className="explore">
              <span>
                <Icon name="down" size={16} />
              </span>
              Scroll to explore
            </a>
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
  works: Work[];
  sections: Sections;
}) {
  const [filter, set] = useState("Semua");
  return (
    <>
      <Header />
      <main>
        <Hero />
        <section id="profil">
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
              .map(({ id, name, category, summary, image, url }) => (
                <article key={id}>
                  <a
                    href={url || image}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <div className="project-art">
                      <img loading="lazy" src={image} alt={"Lihat " + name} />
                    </div>
                    <h3>
                      {name}
                      <Icon name="upRight" size={22} />
                    </h3>
                  </a>
                  <p>
                    <strong>{category}</strong> · {summary}
                  </p>
                </article>
              ))}
          </div>
        </section>
      </main>
      <footer id="contact">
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
