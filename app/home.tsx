"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLiveContent } from "./live-content";
import { Brand, Header, Icon } from "./ui";
import { Analytics } from "./analytics";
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

const motionKey = "dna.motion";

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
  const draft = useLiveContent();
  useEffect(() => {
    const directory = document.querySelector("#contact .section-items");
    const bubble = document.querySelector(".whatsapp-bubble");
    if (!directory || !bubble) return;
    const observer = new IntersectionObserver(([entry]) => {
      bubble.classList.toggle("over-contact", entry.isIntersecting);
    });
    observer.observe(directory);
    return () => {
      observer.disconnect();
      bubble.classList.remove("over-contact");
    };
  }, []);
  const draftContact = draft?.type === "contact" ? draft.data : null;
  const draftWork = draft?.type === "work" ? draft.data : null;
  const tiles = draftWork
    ? [
        {
          ...draftWork,
          id: draftWork.id || "preview",
          note: (draftWork.approach || draftWork.details || "").slice(0, 340),
        },
        ...works.filter((w) => w.id !== draftWork.id),
      ]
    : works;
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
    // Remember an explicit choice in this tab only. If the browser blocks
    // storage the control still works for the current page.
    try {
      const systemReduced = matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (moving === systemReduced) sessionStorage.removeItem(motionKey);
      else sessionStorage.setItem(motionKey, moving ? "pause" : "play");
    } catch {}
    setReduced(false);
    setPaused(moving);
  }

  useLayoutEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let choice: string | null = null;
    try {
      choice = sessionStorage.getItem(motionKey);
    } catch {}
    const startStill = media.matches ? choice !== "play" : choice === "pause";
    // Preserve a fragment reached before hydration when the story and gallery
    // add their scroll distances. Leave restored positions and later scrolling alone.
    if (!startStill && /^#(profil|karya|contact)$/.test(location.hash)) {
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
    setReduced(startStill);
    const update = () => {
      // A new OS preference takes priority over the previous tab choice.
      try {
        sessionStorage.removeItem(motionKey);
      } catch {}
      setPaused(false);
      setReduced(media.matches);
    };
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
            /* Keep the static artwork visible if the scene fails to load. */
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

  useEffect(() => {
    if (!moving || game.playing) return;
    // Only animate background layers that are on screen. This also covers
    // the footer, which is a sibling of the cinematic main element.
    const layers = document.querySelectorAll(
      ".cinematic [data-flow], .cinematic + #contact [data-flow]",
    );
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.toggleAttribute("data-running", entry.isIntersecting);
      }
    });
    layers.forEach((layer) => observer.observe(layer));
    return () => {
      observer.disconnect();
      layers.forEach((layer) => layer.removeAttribute("data-running"));
    };
  }, [moving, game.playing]);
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
              <div className="orbits" data-flow="orbit">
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
              <Threads pattern="ribbon" />
            </div>
            <div className="iris" aria-hidden="true">
              <Threads pattern="waves" />
              <div className="scene-title">
                Dari sebuah ide ke layar<span>.</span>
              </div>
              <div className="echo" data-flow="orbit">
                <div className="orbit-line" />
                <div className="orbit-line" />
                <span>DNA</span>
              </div>
            </div>
            <div className="wrap hero-layout">
              <div className="headline">
                <div className="eyebrow">
                  <span>Portfolio of Dena Kamal D.</span>
                  <button
                    type="button"
                    className="motion-switch"
                    title={
                      moving
                        ? "Jeda animasi 3D dan transisi"
                        : "Putar animasi 3D dan transisi"
                    }
                    onClick={toggleMotion}
                  >
                    <Icon name={moving ? "pause" : "play"} size={28} />
                    {moving ? "Pause" : "Play"}
                    <span className="sr-only"> animasi halaman</span>
                  </button>
                </div>
                <h1 aria-label="DNA Projects">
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
                  <span className="wordmark">Projects</span>
                </h1>
                <p className="hero-copy">
                  Saya merancang antarmuka, membangun aplikasi web dan mobile,
                  serta membantu Anda mengatasi kendala TI.
                </p>
                <div className="hero-actions">
                  <Link
                    className="cta"
                    href="/#karya"
                    scroll={!moving}
                    onNavigate={moving ? () => navigate("karya") : undefined}
                  >
                    Lihat Proyek <Icon name="downRight" />
                  </Link>
                  <Link className="secondary-action" href="/jasa">
                    Lihat Jasa <Icon name="upRight" />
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
              </div>
            </div>
          </div>
          <div className="story-space" aria-hidden="true" />
        </section>
        <section id="profil">
          <Threads pattern="waves" />
          <div className="wrap bio">
            {draft?.type === "about" && (
              <strong className="eyebrow">Pratinjau draf About</strong>
            )}
            <SectionView
              section="about"
              email={
                (draftContact ?? sections.contact).rows.find((row) =>
                  row.link.startsWith("mailto:"),
                )?.link
              }
              data={draft?.type === "about" ? draft.data : sections.about}
            />
          </div>
          {processSection}
          <div className="section-wave" aria-hidden="true" />
        </section>
        <Portfolio works={tiles} moving={moving} preview={!!draftWork} />
      </main>
      <footer id="contact">
        <Threads pattern="waves" />
        <div className="wrap">
          {draftContact && (
            <strong className="eyebrow">Pratinjau draf Contact</strong>
          )}
          <SectionView
            section="contact"
            data={draftContact ?? sections.contact}
          />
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
      {!draft && <Analytics />}
      <WhatsAppBubble />
    </>
  );
}
