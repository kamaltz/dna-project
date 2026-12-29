"use client";
import { useEffect, useRef, useState } from "react";
import {
  icons,
  type Row,
  type SectionData,
  type SectionName,
  validLink,
} from "../lib/sections";
import { RowIcon, SectionView } from "../section-view";
import { Icon } from "../ui";

export default function SectionEditor({
  section,
  data,
  pending,
  error,
  notice,
  onChange,
  submit,
}: {
  section: SectionName;
  data: SectionData;
  pending: boolean;
  error: string;
  notice: string;
  onChange: () => void;
  submit: (form: FormData) => void;
}) {
  const [draft, setDraft] = useState(data);
  const [index, setIndex] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [issue, setIssue] = useState("");
  const current = draft.rows[index];
  const heading = section === "about" ? "About" : "Contact";
  const [previewId, setPreviewId] = useState("");
  const channel = useRef<BroadcastChannel | null>(null);
  const latest = useRef(draft);
  useEffect(() => {
    setDraft(data);
    setIndex((i) => Math.min(i, data.rows.length - 1));
  }, [data.revision]);
  useEffect(() => {
    if (section !== "contact" || !window.BroadcastChannel || !crypto.randomUUID)
      return;
    const id = crypto.randomUUID();
    const tab = new BroadcastChannel("contact-" + id);
    channel.current = tab;
    setPreviewId(id);
    tab.onmessage = ({ data }) => {
      if (data === "ready") tab.postMessage(latest.current);
    };
    return () => {
      tab.postMessage(null);
      tab.close();
      channel.current = null;
    };
  }, [section]);
  useEffect(() => {
    latest.current = draft;
    const timer = setTimeout(() => channel.current?.postMessage(draft), 100);
    return () => clearTimeout(timer);
  }, [draft]);
  function edit(patch: Partial<SectionData>) {
    onChange();
    setIssue("");
    setDraft((old) => ({ ...old, ...patch }));
  }
  function update(patch: Partial<Row>) {
    if (section === "contact" && current.link === "mailto:" + current.detail) {
      if (patch.detail !== undefined)
        patch.link = "mailto:" + patch.detail.trim();
      else if (patch.link?.startsWith("mailto:"))
        patch.detail = patch.link.slice(7);
    }
    edit({
      rows: draft.rows.map((row, i) =>
        index === i ? { ...row, ...patch } : row,
      ),
    });
  }
  function move(to: number) {
    const rows = [...draft.rows];
    rows.splice(index, 1);
    rows.splice(to, 0, current);
    edit({ rows });
    setIndex(to);
  }
  function upload(file?: File) {
    if (!file) return;
    if (
      !["image/png", "image/webp", "image/jpeg"].includes(file.type) ||
      file.size > 524288
    ) {
      setIssue("Pilih JPG, PNG atau WebP maksimal 512 KB.");
      return;
    }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => update({ image: String(reader.result) });
    reader.onerror = () => setIssue("Gagal membaca gambar.");
    reader.onloadend = () => setUploading(false);
    reader.readAsDataURL(file);
  }
  function save() {
    const form = new FormData();
    form.set("type", section);
    form.set("title", draft.title);
    form.set("description", draft.description);
    form.set("revision", String(data.revision));
    form.set("count", String(draft.rows.length));
    for (const [i, row] of draft.rows.entries()) {
      if (
        !row.label.trim() ||
        !row.detail.trim() ||
        !validLink(row.link.trim())
      ) {
        setIndex(i);
        setIssue(
          "Lengkapi nama, keterangan dan periksa tautan pada item " +
            (i + 1) +
            ".",
        );
        return;
      }
      for (const key of ["icon", "label", "detail", "image", "link"] as const)
        form.set(key + i, row[key] ?? "");
    }
    submit(form);
  }

  return (
    <div className="section-editor">
      <form
        className="sheet service-edit"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <fieldset disabled={pending || uploading}>
          <div className="editor-title">
            <h2>Edit {heading}</h2>
            {previewId && (
              <a
                className="quiet"
                href={"/?contactPreview=" + previewId + "#contact"}
                target="_blank"
                rel="noopener noreferrer"
              >
                Pratinjau di beranda <Icon name="upRight" size={16} />
              </a>
            )}
          </div>
          <label>
            Judul {heading}
            <textarea
              rows={2}
              maxLength={90}
              required
              value={draft.title}
              onChange={(e) => edit({ title: e.target.value })}
            />
          </label>
          <label>
            Deskripsi {heading}
            <textarea
              rows={5}
              maxLength={900}
              required
              value={draft.description}
              onChange={(e) => edit({ description: e.target.value })}
            />
          </label>
          <div className="item-heading">
            <strong>
              {section === "about" ? "Keahlian & visual" : "Pilihan kontak"}
            </strong>
            <button
              type="button"
              disabled={draft.rows.length >= 6}
              onClick={() => {
                edit({
                  rows: [
                    ...draft.rows,
                    {
                      icon: section === "about" ? "spark" : "chat",
                      label: "",
                      detail: "",
                      link: "",
                    },
                  ],
                });
                setIndex(draft.rows.length);
              }}
            >
              + Tambah item
            </button>
          </div>
          <div className="item-picker">
            {draft.rows.map((row, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={index === i}
                onClick={() => {
                  setIndex(i);
                  setIssue("");
                }}
              >
                {i + 1}. {row.label || "Item baru"}
              </button>
            ))}
          </div>
          <div className="item-tools">
            <span>
              Item {index + 1} dari {draft.rows.length}
            </span>
            <button
              type="button"
              disabled={index === 0}
              aria-label="Pindah ke atas"
              onClick={() => move(index - 1)}
            >
              <Icon name="up" />
            </button>
            <button
              type="button"
              disabled={index === draft.rows.length - 1}
              aria-label="Pindah ke bawah"
              onClick={() => move(index + 1)}
            >
              <Icon name="down" />
            </button>
            <button
              type="button"
              disabled={draft.rows.length === 1}
              onClick={() => {
                edit({ rows: draft.rows.filter((_, i) => i !== index) });
                setIndex(Math.max(0, index - 1));
              }}
            >
              Hapus
            </button>
          </div>
          <label>
            Nama item
            <input
              maxLength={60}
              required
              value={current.label}
              onChange={(e) => update({ label: e.target.value })}
            />
          </label>
          <label>
            Keterangan
            <input
              maxLength={160}
              required
              value={current.detail}
              onChange={(e) => update({ detail: e.target.value })}
            />
          </label>
          <label>
            Tujuan tautan (opsional)
            <input
              list="section-links"
              maxLength={1024}
              value={current.link}
              onChange={(e) => update({ link: e.target.value })}
              placeholder="https://…"
            />
            <datalist id="section-links">
              <option value="whatsapp">WhatsApp situs</option>
              <option value="/jasa">Katalog jasa</option>
              <option value="/#karya">Portofolio</option>
            </datalist>
            <span className="field-note">
              Gunakan whatsapp untuk nomor situs, mailto: untuk email, tel:
              untuk telepon, atau tautan HTTPS. Kosongkan untuk teks biasa.
            </span>
          </label>
          <div className="icon-current" aria-live="polite">
            <span className="profile-icon">
              <RowIcon row={current} />
            </span>
            <span>
              Ikon aktif ·{" "}
              {current.image ? "Unggahan sendiri" : icons[current.icon]}
            </span>
          </div>
          <div className="icon-options" role="group" aria-label="Pilih ikon">
            {(Object.keys(icons) as Row["icon"][]).map((icon) => (
              <button
                type="button"
                key={icon}
                title={icons[icon]}
                aria-label={icons[icon]}
                aria-pressed={!current.image && current.icon === icon}
                onClick={() => update({ icon, image: undefined })}
              >
                <RowIcon row={{ icon }} />
              </button>
            ))}
          </div>
          <label className="icon-file">
            <span className="icon-upload">
              {uploading
                ? "Membaca ikon…"
                : current.image
                  ? "Ganti unggahan"
                  : "Unggah ikon sendiri"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                upload(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <span className="field-note">
              JPG, PNG, WebP · hingga 512 KB. Pilih ikon di atas untuk mengganti
              unggahan.
            </span>
          </label>
          <div className="save-row">
            <button className="cta" type="submit">
              <Icon name="check" />
              {pending ? "Menyimpan…" : "Simpan perubahan"}
            </button>
            {notice && !issue && <p role="status">{notice}</p>}
            {(issue || error) && (
              <p role="alert" className="error">
                {issue || error}
              </p>
            )}
          </div>
        </fieldset>
      </form>
      <aside className="section-preview">
        <span className="eyebrow">Pratinjau {heading}</span>
        <SectionView section={section} data={draft} preview />
        {section === "contact" && current.link && (
          <p className="field-note" style={{ overflowWrap: "anywhere" }}>
            Tujuan {current.label}: {current.link}
          </p>
        )}
      </aside>
    </div>
  );
}
