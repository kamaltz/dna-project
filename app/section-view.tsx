import Link from "next/link";
import { BrandMark, Icon } from "./ui";
import {
  type Row,
  type SectionData,
  type SectionName,
  validLink,
} from "./lib/sections";
import { WhatsAppIcon, whatsappUrl } from "./whatsapp";

export function RowIcon({ row }: { row: Pick<Row, "icon" | "image"> }) {
  if (row.image) return <img src={row.image} width="32" height="32" alt="" />;
  return row.icon === "whatsapp" ? (
    <WhatsAppIcon />
  ) : (
    <Icon name={row.icon} size={25} />
  );
}

export function SectionView({
  section,
  data,
  preview = false,
}: {
  section: SectionName;
  data: SectionData;
  preview?: boolean;
}) {
  const about = section === "about";
  return (
    <div className={`section-content ${section}-content`}>
      <div className="section-copy">
        <span className="eyebrow">{about ? "About me" : "Contact"}</span>
        <h2>
          {data.title.replace(/[.?!]$/, "")}
          <span>{data.title.match(/[.?!]$/)?.[0]}</span>
        </h2>
        <p>{data.description}</p>
        {!about &&
          (preview ? (
            <span className="cta">
              Pilih jasa & susun brief <Icon name="upRight" />
            </span>
          ) : (
            <Link className="cta" href="/jasa">
              Pilih jasa & susun brief <Icon name="upRight" />
            </Link>
          ))}
      </div>
      <div className="section-items">
        {!about && (
          <div className="contact-identity">
            <BrandMark />
            <div>
              <strong>Dena Kamal</strong>
              <span>DNA Projects</span>
            </div>
            <svg
              className="contact-ribbon"
              viewBox="0 0 200 100"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
            >
              {Array.from({ length: 19 }, (_, n) => (
                <path
                  key={n}
                  d={`M0 ${50 + n * 2} C72 ${-72 + n * 6} 98 ${152 - n * 3} 206 ${4 + n * 2}`}
                />
              ))}
            </svg>
          </div>
        )}
        {data.rows.map((row, i) => {
          const href =
            row.link === "whatsapp"
              ? whatsappUrl(
                  "Halo DNA Projects! Saya ingin berdiskusi tentang kebutuhan proyek saya. Kapan kita bisa mulai?",
                )
              : row.link;
          const content = (
            <>
              <span className="profile-icon">
                <RowIcon row={row} />
              </span>
              <span className="row-copy">
                <strong>{row.label}</strong>
                <span>{row.detail}</span>
              </span>
              {href && <Icon name="upRight" size={20} />}
            </>
          );
          return href && validLink(href) && !preview ? (
            <a
              key={i}
              className="profile-row"
              href={href}
              target={href.startsWith("https:") ? "_blank" : undefined}
              rel="noopener noreferrer"
            >
              {content}
            </a>
          ) : (
            <div className="profile-row" key={i}>
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
