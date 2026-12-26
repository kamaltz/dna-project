"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { Brand, Header, Icon } from "./ui";
import { WhatsAppBubble } from "./whatsapp";
import Arcade from "./arcade/arcade";
import Threads from "./threads";
import { SectionView } from "./section-view";
import type { Sections } from "./lib/sections";
import type { Work } from "./lib/services";
import type { Sculpture } from "./scene";
import { runStory } from "./cinematic";
import Portfolio from "./portfolio";
import "./motion.css";

type HomeProps = {
  works: Pick<Work, "id" | "name" | "category" | "summary" | "image">[];
  sections: Sections;
};

export default function Home({ works, sections }: HomeProps) {
  const root = useRef<HTMLElement>(null);
  const [game, setGame] = useState({ index: 0, playing: false });
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [scene, setScene] = useState<Sculpture | null>(null);
  const moving = !reduced && !paused;

  useLayoutEffect(() => {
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
        sculpture = start(root.current!);
        setScene(sculpture);
      })
      .catch(() => {
        /* The CSS fallback stays visible without WebGL. */
      });
    return () => {
      active = false;
      sculpture?.dispose();
      setScene(null);
    };
  }, [reduced]);

  useEffect(() => {
    scene?.pause(!moving || game.playing);
    scene?.select(game.index % 3);
    if (scene)
      scene.travel(
        Number(root.current?.style.getPropertyValue("--travel") || 0),
      );
  }, [scene, game, moving]);
  const currentScene = useRef<Sculpture | null>(null);
  useLayoutEffect(() => {
    currentScene.current = scene;
  }, [scene]);
  useLayoutEffect(() => {
    if (!moving) return;
    return runStory(root.current!, (progress) =>
      currentScene.current?.travel(progress),
    );
  }, [moving]);

  return (
    <>
      <Header />
      <main className="cinematic" data-motion={moving}>
        <section
          id="home"
          ref={root}
          aria-label="DNA Projects"
          data-still={!moving || game.playing}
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
            <div className="iris" aria-hidden="true">
              <Threads />
              <div className="echo">
                <div className="orbit-line" />
                <div className="orbit-line" />
                <span>DNA</span>
              </div>
            </div>
            <div className="wrap hero-layout">
              <div className="headline">
                <p className="eyebrow">Portfolio of Dena Kamal</p>
                <h1>
                  <span className="wordmark">DNA</span>
                  <span aria-hidden="true" className="knot-seat">
                    <span
                      className="dna-knot"
                      style={{
                        backgroundImage:
                          "url(/sculpture-" + (game.index % 3) + ".webp)",
                      }}
                    >
                      <canvas />
                    </span>
                  </span>
                  <br />
                  <span className="wordmark">
                    Projects<span>.</span>
                  </span>
                </h1>
                <p className="hero-copy">
                  Desain antarmuka, pengembangan web, dan solusi IT untuk
                  kebutuhan digital Anda.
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
          <div className="story-space" aria-hidden="true" />
        </section>
        <section id="profil">
          <Threads />
          <div className="wrap">
            <SectionView section="about" data={sections.about} />
          </div>
        </section>
        <Portfolio works={works} moving={moving} />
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
