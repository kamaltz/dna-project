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
  email,
}: {
  section: SectionName;
  data: SectionData;
  preview?: boolean;
  email?: string;
}) {
  const about = section === "about";
  const items = data.rows.map((row, i) => {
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
  });
  if (about) {
    const links = [
      ["LinkedIn", data.linkedin],
      ["GitHub", data.github],
      ["Email", email],
    ];
    return (
      <div className="section-content about-content" lang="en">
        <header className="section-copy">
          <span className="eyebrow">
            <b>01 /</b> The person behind DNA
          </span>
          <h2>
            {data.title === "Behind the DNA." ? (
              <>
                Behind the <em>DNA.</em>
              </>
            ) : (
              data.title
            )}
          </h2>
        </header>
        <div className="about-intro">
          <div className="about-identity">
            <h3>Dena Kamal D.</h3>
            <p>
              IT Generalist <i>·</i> Developer <i>·</i> Designer
            </p>
          </div>
          <p className="about-story">{data.description}</p>
          <div className="professional-links">
            <strong>Explore my professional profile</strong>
            <div className="profile-links">
              {links.map(
                ([label, url]) =>
                  url &&
                  validLink(url) &&
                  (preview ? (
                    <span key={label}>
                      {label} <Icon name="upRight" size={16} />
                    </span>
                  ) : (
                    <a
                      key={label}
                      href={url}
                      target={url.startsWith("https:") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                    >
                      {label} <Icon name="upRight" size={16} />
                    </a>
                  )),
              )}
            </div>
            {preview ? (
              <span className="resume-button">
                View Résumé <Icon name="upRight" size={16} />
              </span>
            ) : (
              <Link href="/resume" className="resume-button">
                View Résumé <Icon name="upRight" size={16} />
              </Link>
            )}
          </div>
        </div>
        <div className="about-skills">
          <h3>Areas of Expertise</h3>
          <div className="section-items" lang="id">
            {items}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="section-content contact-content">
      <div className="section-copy">
        <span className="eyebrow">Contact</span>
        <h2>
          {data.title.replace(/[.?!]$/, "")}
          <span>{data.title.match(/[.?!]$/)?.[0]}</span>
        </h2>
        <p>{data.description}</p>
        {preview ? (
          <span className="cta">
            Pilih Jasa & Susun Brief <Icon name="upRight" />
          </span>
        ) : (
          <Link className="cta" href="/jasa">
            Pilih Jasa & Susun Brief <Icon name="upRight" />
          </Link>
        )}
      </div>
      <div className="section-items">
        <div className="contact-identity">
          <BrandMark />
          <div>
            <strong>Dena Kamal D.</strong>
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
        {items}
      </div>
    </div>
  );
}
