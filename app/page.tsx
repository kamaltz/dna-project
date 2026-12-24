"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
const works = [
  ["glass", "Glass Portal", "Web"],
  ["play", "Day & Night", "Desain grafis"],
  ["mobile", "Brief Studio", "UI/UX"],
];
export default function Home() {
  const [filter, set] = useState("Semua");
  useEffect(() => {
    let stop: (() => void) | undefined,
      alive = true;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function init() {
      stop?.();
      if (!motion.matches)
        import("./scene").then((m) => {
          if (alive && !motion.matches) stop = m.start();
        });
    }
    init();
    motion.addEventListener("change", init);
    return () => {
      alive = false;
      stop?.();
      motion.removeEventListener("change", init);
    };
  }, []);
  return (
    <>
      <header>
        <a href="#" className="brand">
          DNA Projects
        </a>
        <nav>
          <a href="#karya">Karya</a>
          <a href="#profil">Tentang</a>
        </nav>
        <Link className="cta" prefetch={false} href="/jasa">
          Cari jasa
        </Link>
      </header>
      <main>
        <div id="track">
          <section id="hero">
            <div className="wave" />
            <div id="mark">D</div>
            <canvas aria-hidden="true" />
            <div id="headline">
              <h1>DNA Projects</h1>
              <p>Desain, kode, dan solusi IT</p>
            </div>
            <a href="#karya" className="down">
              Jelajahi karya ↓
            </a>
          </section>
        </div>
        <section id="karya">
          <small>01 / PORTOFOLIO</small>
          <h2>Karya pilihan</h2>
          <div className="flex flex-wrap gap-2 my-6">
            {["Semua", ...works.map((w) => w[2])].map((x) => (
              <button
                key={x}
                aria-pressed={filter === x}
                onClick={() => set(x)}
              >
                {x}
              </button>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {works
              .filter((w) => filter === "Semua" || w[2] === filter)
              .map(([id, title, type]) => (
                <article key={id}>
                  <a href={"/" + id + ".png"}>
                    <img
                      loading="lazy"
                      src={"/" + id + ".png"}
                      alt={"Buka konsep " + title}
                    />
                    <h3>{title}</h3>
                  </a>
                  <p>Eksplorasi visual · {type}</p>
                </article>
              ))}
          </div>
        </section>
        <section id="profil">
          <small>02 / TENTANG</small>
          <h2>Dena Kamal</h2>
          <p className="max-w-xl text-xl mb-8">
            Saya lulusan Teknik Informatika dengan minat pada pengembangan
            perangkat lunak, desain antarmuka, dan jaringan komputer.
          </p>
          <Link className="cta" href="/jasa">
            Cari jasa sesuai bujet
          </Link>
          <a className="block mt-8" href="mailto:kamaltz.dena16@gmail.com">
            kamaltz.dena16@gmail.com
          </a>
        </section>
      </main>
    </>
  );
}
