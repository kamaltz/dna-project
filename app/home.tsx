"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { Brand, Header, Icon } from "./ui";
import { WhatsAppBubble } from "./whatsapp";
import Arcade from "./arcade/arcade";
import Threads from "./threads";
import { SectionView } from "./section-view";
import type { Sections } from "./lib/sections";
import type { Sculpture } from "./scene";
import { runStory, visitSection } from "./cinematic";
import Portfolio, { type Tile } from "./portfolio";
import "./motion.css";
import "./chapters.css";

type HomeProps = {
  works: Tile[];
  sections: Sections;
  processSection: React.ReactNode;
  questions: React.ReactNode;
};

export default function Home({
  works,
  sections,
  processSection,
  questions,
}: HomeProps) {
  const root = useRef<HTMLElement>(null);
  const landing = useRef<HTMLElement | null>(null);
  const [game, setGame] = useState({ index: 0, playing: false });
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [scene, setScene] = useState<Sculpture | null>(null);
  const moving = !reduced && !paused;
  const navigation = useRef<ReturnType<typeof visitSection>>(undefined);
  function navigate(id: string) {
    navigation.current?.kill();
    navigation.current = visitSection(id);
  }
  function toggleMotion() {
    if (!moving) {
      // On a small screen the switch can be halfway down the viewport
      // before sticky positioning starts. Keep it in view as we enable it.
      const hero = root.current!.querySelector<HTMLElement>("#hero")!;
      const start = Math.max(0, hero.offsetHeight - innerHeight);
      if (scrollY > start) window.scrollTo({ top: start, behavior: "instant" });
      setReduced(false);
    }
    setPaused(moving);
  }

  useLayoutEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    // Preserve a fragment reached before hydration when the story and gallery
    // add their scroll distances. Leave restored positions and later scrolling alone.
    if (!media.matches && /^#(profil|karya|contact)$/.test(location.hash)) {
      const target = document.getElementById(location.hash.slice(1));
      const top = parseFloat(
        getComputedStyle(document.documentElement).scrollPaddingTop,
      );
      if (
        target &&
        (!scrollY || Math.abs(target.getBoundingClientRect().top - top) < 3)
      ) {
        landing.current = target;
      }
    }
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (reduced) return;
    let active = true;
    let sculpture: Sculpture | null = null;
    const home = root.current!;
    // Direct portfolio/contact visits can skip Three.js until scrolling back.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!active || !entry.isIntersecting) return;
        observer.disconnect();
        import("./scene")
          .then(({ start }) => {
            if (!active) return;
            sculpture = start(home);
            setScene(sculpture);
          })
          .catch(() => {
            /* The CSS fallback stays visible without WebGL. */
          });
      },
      { rootMargin: "160px" },
    );
    observer.observe(home);
    return () => {
      active = false;
      observer.disconnect();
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
    const cleanup = runStory(root.current!, (progress) =>
      currentScene.current?.travel(progress),
    );
    landing.current?.scrollIntoView({ behavior: "instant" });
    landing.current = null;
    return () => {
      navigation.current?.kill();
      cleanup();
    };
  }, [moving]);

  return (
    <>
      <Header
        onSection={moving ? navigate : undefined}
        still={!moving || game.playing}
      />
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
              <div className="scene-title">
                Dari ide ke layar<span>.</span>
              </div>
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
                  <Link
                    className="cta"
                    href="/#karya"
                    scroll={!moving}
                    onNavigate={moving ? () => navigate("karya") : undefined}
                  >
                    Lihat karya <Icon name="downRight" />
                  </Link>
                  <Link className="secondary-action" href="/jasa">
                    Jelajahi jasa <Icon name="upRight" />
                  </Link>
                </div>
              </div>
              <Arcade onGame={setGame} pausedPreview={!moving} />
              <div className="hero-foot">
                <Link
                  href="/#profil"
                  className="explore"
                  scroll={!moving}
                  onNavigate={moving ? () => navigate("profil") : undefined}
                >
                  <span>
                    <Icon name="down" size={16} />
                  </span>
                  Scroll to explore
                </Link>
                <button
                  className="motion-switch"
                  title={moving ? "Jeda efek" : "Aktifkan efek"}
                  onClick={toggleMotion}
                >
                  <span aria-hidden="true">{moving ? "Ⅱ" : "▶"}</span>
                  {moving ? "Jeda efek" : "Aktifkan efek"}
                </button>
              </div>
            </div>
          </div>
          <div className="story-space" aria-hidden="true" />
        </section>
        <section id="profil">
          <Threads />
          <div className="wrap bio">
            <SectionView section="about" data={sections.about} />
          </div>
          {processSection}
          <div className="section-wave" aria-hidden="true" />
        </section>
        <Portfolio works={works} moving={moving} />
      </main>
      <footer id="contact">
        <Threads />
        <div className="wrap">
          <SectionView section="contact" data={sections.contact} />
          {questions}
          <div className="credits">
            <Brand />
            <Link
              href="/#home"
              scroll={!moving}
              onNavigate={moving ? () => navigate("home") : undefined}
            >
              <span>Kembali </span>ke atas ↑
            </Link>
          </div>
        </div>
      </footer>
      <WhatsAppBubble />
    </>
  );
}
