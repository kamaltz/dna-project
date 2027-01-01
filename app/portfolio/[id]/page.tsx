import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getWorks } from "../../lib/store";
import { Header, Icon } from "../../ui";
import Threads from "../../threads";
import Poster from "../../poster";
import Cover from "../../cover";
import WorkTags from "../../work-tags";
import { detailImage } from "../../lib/services";
import styles from "./gallery.module.css";
import { WhatsAppBubble } from "../../whatsapp";

type Props = { params: Promise<{ id: string }> };
const readProject = cache(async (id: string) => {
  await connection();
  const published = (await getWorks()).filter((work) => work.published);
  const index = published.findIndex((work) => work.id === id);
  if (index < 0) notFound();
  return {
    work: published[index],
    index,
    total: published.length,
    next:
      published.length > 1 ? published[(index + 1) % published.length] : null,
  };
});
export async function generateMetadata({ params }: Props) {
  const { work } = await readProject((await params).id);
  return {
    title: work.name + " · Portfolio DNA Projects",
    description: work.summary,
  };
}
export default async function ProjectPage({ params }: Props) {
  const { work, index, total, next } = await readProject((await params).id);
  const { name, category, summary, details, approach, url, caption, image } =
    work;
  const number = (n: number) => String(n).padStart(2, "0");
  return (
    <>
      <Header section="karya" />
      <main className="case-page">
        <section className="case-stage" data-tone={index % 3}>
          <Threads />
          <div className="wrap">
            <div className="case-top">
              <Link href="/#karya">
                <Icon name="left" /> Semua karya
              </Link>
              <span>
                Portfolio &nbsp; / &nbsp; {number(index + 1)} — {number(total)}
              </span>
            </div>
            <div className="case-hero">
              <div className="case-intro">
                <span className="eyebrow">{category}</span>
                <h1>
                  {name}
                  <span>.</span>
                </h1>
                <p>{summary}</p>
                <a className="cta" href="#detail">
                  Jelajahi karya <Icon name="down" />
                </a>
              </div>
              <Poster id={work.id} name={name} image={image} />
            </div>
          </div>
        </section>
        <section id="detail" className="wrap case-story">
          <div className="case-text">
            <span className="eyebrow">Tentang karya</span>
            <h2>
              Detail proyek<span>.</span>
            </h2>
            <p>{details || summary}</p>
            <WorkTags tags={work.tags}/>
            {approach && (
              <>
                <h3>Pendekatan dan hasil</h3>
                <p>{approach}</p>
              </>
            )}
            <div className="case-links">
              {url && (
                <a
                  className="cta"
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Buka proyek <Icon name="upRight" />
                </a>
              )}
              <Link href="/jasa" className="secondary-action">
                Diskusikan proyek serupa <Icon name="right" />
              </Link>
            </div>
          </div>
          <figure>
            <a href={image} target="_blank" rel="noopener noreferrer">
              <Cover src={image} alt={caption || name} />
            </a>
            <figcaption>
              {caption && <p>{caption}</p>}
              <a href={image} target="_blank" rel="noopener noreferrer">
                Gambar penuh <Icon name="upRight" size={16} />
              </a>
            </figcaption>
          </figure>
        </section>
        {!!work.gallery?.length && (
          <section
            className={`wrap ${styles.gallery}`}
            aria-label="Galeri proyek"
          >
            <h2>Galeri proyek</h2>
            <div>
              {work.gallery.map((item, i) => {
                const src = detailImage(work.id, item.id);
                return (
                  <figure key={item.id}>
                    <a href={src} target="_blank" rel="noopener noreferrer">
                      <Cover
                        src={src}
                        alt={item.caption || `${name} · Gambar ${i + 1}`}
                      />
                    </a>
                    <figcaption>
                      <span>{item.caption}</span>
                      <a href={src} target="_blank" rel="noopener noreferrer">
                        Gambar penuh <Icon name="upRight" size={16} />
                      </a>
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        )}
        <Link
          className="case-next"
          href={next ? "/portfolio/" + next.id : "/#karya"}
        >
          <div className="wrap">
            <span>{next ? "Karya berikutnya" : "Kembali ke"}</span>
            <strong>
              {next?.name ?? "Semua karya"}
              <Icon name="right" size={54} />
            </strong>
          </div>
        </Link>
      </main>
      <WhatsAppBubble />
    </>
  );
}
