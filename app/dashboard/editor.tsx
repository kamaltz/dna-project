"use client";

import { useState, useTransition, useEffect } from "react";
import { saveContent, saveSection } from "../actions";
import type { Sections, SectionName } from "../lib/sections";
import { published, usePreviewLink } from "../live-content";
import SectionEditor from "./section-editor";
import { priceLabel, type Service, type Work } from "../lib/services";
import { ServiceIcon, Icon } from "../ui";
import { detailImage, galleryLimit, type WorkImage } from "../lib/services";
import styles from "./gallery.module.css";
import WorkTags from "../work-tags";
import { parseTags, tagError } from "../lib/services";

type Item = Service | Work;
function Thumbnail({
  file,
  src,
  index,
}: {
  file?: File;
  src: string;
  index: number;
}) {
  const [objectURL, setObjectURL] = useState("");
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setObjectURL(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <img
      src={file ? objectURL || undefined : src}
      alt={`Pratinjau detail ${index + 1}`}
    />
  );
}
type Section = "work" | "service" | SectionName;

function blank(type: Section, position: number): Item {
  const common = {
    id: "",
    name: "",
    summary: "",
    revision: 0,
    position,
    published: false,
  };
  return type === "work"
    ? { ...common, image: "", category: "", url: "" }
    : { ...common, min: 0, max: 0, category: "", prompt: "", confirmed: false };
}

export default function Editor({
  services,
  works,
  sections,
}: {
  services: Service[];
  works: Work[];
  sections: Sections;
}) {
  const [selection, setSelection] = useState<{ type: Section; id: string }>({
    type: "work",
    id: works[0]?.id ?? "",
  });
  const { type, id } = selection;
  const [channelId, setChannelId] = useState("");
  useEffect(() => {
    if (crypto.randomUUID) setChannelId(crypto.randomUUID());
  }, [type]);
  const [pending, startTransition] = useTransition();
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const isWork = type === "work";
  const profile = type === "about" || type === "contact";
  const noun = isWork ? "karya" : "jasa";
  const items: Item[] = isWork ? works : services;
  const selected =
    items.find((item) => item.id === id) ??
    blank(type, Math.min(9999, (items.at(-1)?.position ?? 0) + 1));

  useEffect(() => {
    if (!dirty) return;
    const leave = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", leave);
    return () => window.removeEventListener("beforeunload", leave);
  }, [dirty]);

  function change(nextType: Section, next: string) {
    if ((next === id && nextType === type) || pending) return;
    if (dirty && !confirm("Buang perubahan yang belum disimpan?")) return;
    setSelection({ type: nextType, id: next });
    setDirty(false);
    setNotice("");
    setError("");
  }

  function submit(data: FormData) {
    setError("");
    setNotice("");
    startTransition(async () => {
      if (profile) {
        const response = await saveSection(data);
        if (response.error) {
          setError(response.error);
          return;
        }
        setDirty(false);
        published(type);
        setNotice("Tersimpan dan tampil di beranda.");
        return;
      }
      const result = await saveContent(data);
      if (result.error || !result.id) {
        setError(result.error || "Gagal menyimpan perubahan.");
        return;
      }
      setDirty(false);
      published(type);
      if (data.get("operation") === "delete") {
        setSelection({ type, id: items.find((i) => i.id !== id)?.id ?? "" });
        setNotice(isWork ? "Karya dihapus." : "Jasa dihapus.");
        return;
      }
      setSelection({ type, id: result.id });
      setNotice(
        data.has("published")
          ? "Tersimpan dan tampil di situs."
          : "Tersimpan sebagai draf.",
      );
    });
  }

  return (
    <>
      <div className="editor-toolbar">
        <div className="content-tabs" role="group" aria-label="Jenis konten">
          <button
            aria-pressed={isWork}
            onClick={() => change("work", works[0]?.id ?? "")}
            disabled={pending}
          >
            Portofolio <span>{works.length}</span>
          </button>
          <button
            aria-pressed={type === "service"}
            onClick={() => change("service", services[0]?.id ?? "")}
            disabled={pending}
          >
            Jasa <span>{services.length}</span>
          </button>
          <button
            aria-pressed={type === "about"}
            onClick={() => change("about", "")}
            disabled={pending}
          >
            About
          </button>
          <button
            aria-pressed={type === "contact"}
            onClick={() => change("contact", "")}
            disabled={pending}
          >
            Contact
          </button>
        </div>
        <div className="toolbar-actions">
          <a
            className="quiet"
            href={
              profile
                ? type === "about"
                  ? "/#profil"
                  : "/#contact"
                : isWork
                  ? id && selected.published
                    ? "/portfolio/" + id
                    : "/#karya"
                  : "/jasa"
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            Lihat di situs <Icon name="upRight" size={16} />
          </a>
          {!profile && (
            <button
              className="cta"
              onClick={() => change(type, "")}
              disabled={pending || !id}
            >
              <span aria-hidden="true">+</span> Tambah {noun}
            </button>
          )}
        </div>
      </div>
      {profile ? (
        <SectionEditor
          key={type}
          section={type}
          data={sections[type]}
          email={
            sections.contact.rows.find((row) => row.link.startsWith("mailto:"))
              ?.link
          }
          pending={pending}
          submit={submit}
          notice={notice}
          error={error}
          onChange={() => {
            setDirty(true);
            setNotice("");
            setError("");
          }}
        />
      ) : (
        <div className="editor">
          <aside className="sheet">
            <label className="mobile-services">
              Pilih {noun}
              <select
                value={id}
                onChange={(e) => change(type, e.target.value)}
                disabled={pending}
              >
                {!id && (
                  <option value="">{isWork ? "Karya" : "Jasa"} baru</option>
                )}
                {items.map((item) => (
                  <option value={item.id} key={item.id}>
                    {item.name}
                    {item.published ? "" : " · Draf"}
                  </option>
                ))}
              </select>
            </label>
            <div className="service-list">
              <div className="list-heading">
                <strong>Daftar {noun}</strong>
                <span>{items.filter((i) => i.published).length} tampil</span>
              </div>
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={id === item.id}
                  onClick={() => change(type, item.id)}
                  disabled={pending}
                >
                  {"image" in item ? (
                    <img className="list-cover" src={item.image} alt="" />
                  ) : (
                    <ServiceIcon category={item.category} />
                  )}
                  <span>
                    {item.name}
                    <small>
                      {"image" in item
                        ? item.category
                        : (item.confirmed ? "" : "Contoh · ") +
                          priceLabel(item)}
                    </small>
                  </span>
                  <span
                    className={item.published ? "live-label" : "draft-label"}
                  >
                    {item.published ? "Tampil" : "Draf"}
                  </span>
                </button>
              ))}
            </div>
          </aside>
          <ContentForm
            key={type + ":" + selected.id + ":" + selected.revision}
            item={selected}
            channelId={channelId}
            items={items}
            pending={pending}
            error={error}
            notice={notice}
            onChange={() => {
              setDirty(true);
              setNotice("");
              setError("");
            }}
            submit={submit}
          />
        </div>
      )}
    </>
  );
}

function ContentForm({
  channelId,
  item,
  items,
  pending,
  error,
  notice,
  onChange,
  submit,
}: {
  item: Item;
  channelId: string;
  items: Item[];
  pending: boolean;
  error: string;
  notice: string;
  onChange: () => void;
  submit: (data: FormData) => void;
}) {
  const [draft, setDraft] = useState(item);
  const [tagText, setTagText] = useState(
    "image" in item ? (item.tags?.join(", ") ?? "") : "",
  );
  const invalidTags = "image" in draft ? tagError(draft.tags ?? []) : "";
  const [kind, setKind] = useState(
    "min" in item && item.max
      ? item.min === item.max
        ? "fixed"
        : "range"
      : "from",
  );
  const [image, setImage] = useState("");
  const [gallery, setGallery] = useState<(WorkImage & { file?: File })[]>(
    "image" in item ? (item.gallery ?? []) : [],
  );
  const [coverBytes, setCoverBytes] = useState(0);
  const [galleryError, setGalleryError] = useState("");
  const bytes = gallery.reduce((n, g) => n + (g.file?.size ?? 0), coverBytes);
  const overLimit = bytes > 5 * 1024 * 1024;
  function changeGallery(next: typeof gallery) {
    setGallery(next);
    setGalleryError("");
    onChange();
  }
  function move(index: number, delta: number) {
    const next = gallery.slice();
    next.splice(index + delta, 0, ...next.splice(index, 1));
    changeGallery(next);
  }
  const isWork = "image" in draft;
  const title = isWork ? "Karya" : "Jasa";
  const cover = isWork ? image || draft.image : "";
  const previewUrl = usePreviewLink(
    isWork
      ? { type: "work", data: { ...draft, image: cover } }
      : {
          type: "service",
          data: {
            ...draft,
            max: kind === "fixed" ? draft.min : kind === "from" ? 0 : draft.max,
          },
        },
    channelId,
  );
  function remove() {
    if (
      !confirm(
        "Hapus permanen “" +
          item.name +
          "”? Data dan perubahan yang belum disimpan tidak bisa dipulihkan.",
      )
    )
      return;
    const form = new FormData();
    form.set("operation", "delete");
    form.set("type", isWork ? "work" : "service");
    form.set("id", item.id);
    form.set("revision", String(item.revision));
    submit(form);
  }
  useEffect(
    () => () => {
      if (image) URL.revokeObjectURL(image);
    },
    [image],
  );

  function update(patch: Partial<Service & Work>) {
    onChange();
    setDraft({ ...draft, ...patch });
  }
  return (
    <section className="sheet service-edit">
      <div className="editor-title">
        <h2>{item.id ? item.name : title + " baru"}</h2>
        {previewUrl && (
          <a
            href={previewUrl}
            className="quiet"
            target="_blank"
            rel="noopener noreferrer"
          >
            Pratinjau di {isWork ? "beranda" : "katalog"}{" "}
            <Icon name="upRight" size={16} />
          </a>
        )}
        <span className={item.published ? "live-label" : "draft-label"}>
          {item.published ? "Tampil" : "Draf"}
        </span>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (overLimit || invalidTags) return;
          const data = new FormData(e.currentTarget);
          gallery.forEach((g, i) => {
            if (g.file) data.set("detail-" + i, g.file);
          });
          submit(data);
        }}
      >
        <input type="hidden" name="type" value={isWork ? "work" : "service"} />
        <input type="hidden" name="id" value={item.id} />
        <input type="hidden" name="revision" value={item.revision} />
        <fieldset disabled={pending}>
          {isWork && (
            <div className="cover-picker">
              {cover ? (
                <img alt="Pratinjau sampul" src={cover} />
              ) : (
                <span className="cover-placeholder">
                  <Icon name="design" size={30} />
                </span>
              )}
              <label>
                Gambar sampul
                <input
                  name="cover"
                  type="file"
                  required={!draft.image}
                  accept="image/jpeg,image/webp,image/png"
                  onChange={(e) => {
                    const input = e.currentTarget;
                    const file = input.files?.[0];
                    const tooBig = file && file.size > 5 * 1024 * 1024;
                    input.setCustomValidity(
                      tooBig ? "Ukuran gambar maksimal 5 MB." : "",
                    );
                    if (tooBig) input.reportValidity();
                    setCoverBytes(file?.size ?? 0);
                    setImage(file && !tooBig ? URL.createObjectURL(file) : "");
                    onChange();
                  }}
                />
                <span className="field-note">
                  JPG, PNG, atau WebP hingga 5 MB
                </span>
              </label>
            </div>
          )}
          {isWork && (
            <section className={styles.panel} aria-label="Galeri detail">
              <input type="hidden" name="galleryEditor" value="1" />
              <strong>
                Gambar detail · {gallery.length}/{galleryLimit}
              </strong>
              <span className="field-note">
                Tampil di halaman detail sesuai urutan di bawah. JPG, PNG, atau
                WebP. Total file baru termasuk sampul maksimal 5 MB per
                penyimpanan.
              </span>
              {gallery.map((g, i) => (
                <div className={styles.row} key={g.id}>
                  <input
                    type="hidden"
                    name="galleryId"
                    value={g.file ? "" : g.id}
                  />
                  <Thumbnail
                    file={g.file}
                    src={detailImage(item.id, g.id)}
                    index={i}
                  />
                  <label>
                    Keterangan gambar {i + 1}
                    <input
                      name="galleryCaption"
                      defaultValue={g.caption}
                      maxLength={300}
                      placeholder="Misalnya, alur reservasi pelanggan"
                      onChange={onChange}
                    />
                  </label>
                  <div className={styles.tools}>
                    <button
                      type="button"
                      disabled={!i}
                      aria-label={`Naikkan gambar ${i + 1}`}
                      onClick={() => move(i, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={i === gallery.length - 1}
                      aria-label={`Turunkan gambar ${i + 1}`}
                      onClick={() => move(i, 1)}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus gambar ${i + 1}`}
                      onClick={() =>
                        changeGallery(gallery.filter((row) => row !== g))
                      }
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
              {gallery.length < galleryLimit && (
                <label>
                  Tambah gambar detail
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/webp,image/png"
                    onChange={(e) => {
                      const files = Array.from(e.currentTarget.files ?? []);
                      e.currentTarget.value = "";
                      if (!files.length) return;
                      if (files.length + gallery.length > galleryLimit)
                        return setGalleryError(
                          `Pilih maksimal ${galleryLimit - gallery.length} gambar lagi.`,
                        );
                      changeGallery([
                        ...gallery,
                        ...files.map((file) => ({
                          file,
                          id: crypto.randomUUID(),
                          caption: "",
                        })),
                      ]);
                    }}
                  />
                </label>
              )}
              {(overLimit || galleryError) && (
                <span role="alert">
                  {overLimit
                    ? "Unggahan melebihi 5 MB. Kurangi file baru dan simpan secara bertahap."
                    : galleryError}
                </span>
              )}
            </section>
          )}
          <label>
            {isWork ? "Judul karya" : "Nama jasa"}
            <input
              name="name"
              required
              maxLength={80}
              value={draft.name}
              onChange={(e) => update({ name: e.target.value })}
            />
          </label>
          <div className="content-fields">
            <label>
              Kategori
              <input
                name="category"
                list="categories"
                required
                maxLength={32}
                value={draft.category}
                onChange={(e) => update({ category: e.target.value })}
              />
              <datalist id="categories">
                {[...new Set(items.map((i) => i.category))].map((c) => (
                  <option value={c} key={c} />
                ))}
              </datalist>
            </label>
            <label>
              Urutan
              <input
                name="position"
                type="number"
                min="1"
                max="9999"
                required
                value={draft.position || ""}
                onChange={(e) => update({ position: Number(e.target.value) })}
              />
            </label>
          </div>
          <label>
            {isWork ? "Deskripsi karya" : "Deskripsi jasa"}
            <textarea
              name="summary"
              maxLength={300}
              required
              value={draft.summary}
              onChange={(e) => update({ summary: e.target.value })}
            />
          </label>

          {isWork ? (
            <>
              <label>
                Tag / Skill
                <input
                  name="tags"
                  value={tagText}
                  maxLength={600}
                  placeholder="React Native, UI/UX Design, TypeScript"
                  aria-invalid={!!invalidTags}
                  onChange={(e) => {
                    setTagText(e.target.value);
                    update({ tags: parseTags(e.target.value) });
                  }}
                />
                <span className="field-note">
                  Pisahkan dengan koma. Maksimal 12 tag, masing-masing 40
                  karakter. Tiga tag pertama tampil di kartu karya.
                </span>
              </label>
              {invalidTags && <span role="alert">{invalidTags}</span>}
              <label>
                Detail proyek
                <textarea
                  name="details"
                  maxLength={2400}
                  value={draft.details ?? ""}
                  onChange={(e) => update({ details: e.target.value })}
                  placeholder="Apa tujuan proyek ini dan siapa penggunanya?"
                />
              </label>
              <label>
                Pendekatan dan hasil
                <textarea
                  name="approach"
                  maxLength={2400}
                  value={draft.approach ?? ""}
                  onChange={(e) => update({ approach: e.target.value })}
                  placeholder="Jelaskan keputusan desain, proses, dan hasil akhir."
                />
              </label>
              <label>
                Keterangan gambar
                <input
                  name="caption"
                  maxLength={300}
                  value={draft.caption ?? ""}
                  onChange={(e) => update({ caption: e.target.value })}
                  placeholder="Terangkan bagian karya yang ditampilkan."
                />
              </label>
              <label>
                Tautan proyek (opsional)
                <input
                  type="url"
                  name="url"
                  value={draft.url}
                  placeholder="https://"
                  maxLength={1024}
                  onChange={(e) => update({ url: e.target.value })}
                />
                <span className="field-note">
                  Tautan ini muncul sebagai tombol di halaman detail portofolio.
                </span>
              </label>
            </>
          ) : (
            <>
              <label>
                Pertanyaan untuk brief
                <input
                  name="prompt"
                  required
                  maxLength={100}
                  value={draft.prompt}
                  onChange={(e) => update({ prompt: e.target.value })}
                />
              </label>
              <label>
                Jenis harga
                <select
                  name="kind"
                  value={kind}
                  onChange={(e) => {
                    setKind(e.target.value);
                    update({ confirmed: false });
                  }}
                >
                  <option value="fixed">Harga tetap</option>
                  <option value="from">Mulai dari</option>
                  <option value="range">Rentang harga</option>
                </select>
              </label>
              <div className="price-fields">
                <label>
                  {kind === "fixed" ? "Harga (Rp)" : "Harga awal (Rp)"}
                  <input
                    name="min"
                    type="number"
                    min="1"
                    max="999999999"
                    required
                    value={draft.min || ""}
                    onChange={(e) =>
                      update({ min: Number(e.target.value), confirmed: false })
                    }
                  />
                </label>
                {kind === "range" && (
                  <label>
                    Harga akhir (Rp)
                    <input
                      name="max"
                      type="number"
                      min={draft.min + 1}
                      max="999999999"
                      required
                      value={draft.max || ""}
                      onChange={(e) =>
                        update({
                          max: Number(e.target.value),
                          confirmed: false,
                        })
                      }
                    />
                  </label>
                )}
              </div>
              <label className="check">
                <input
                  type="checkbox"
                  name="confirmed"
                  checked={draft.confirmed}
                  onChange={(e) => update({ confirmed: e.target.checked })}
                />
                Saya sudah memeriksa tarif ini dan ingin menghapus label harga
                contoh.
              </label>
            </>
          )}
          <div className="preview">
            <small>Pratinjau {isWork ? "portofolio" : "katalog"}</small>
            <h3>{draft.name || title + " baru"}</h3>
            <p>{draft.summary}</p>
            {isWork && <WorkTags tags={draft.tags} />}
            {!isWork && (
              <strong>
                {draft.confirmed ? "" : "Harga contoh · "}
                {priceLabel({
                  ...draft,
                  max:
                    kind === "fixed"
                      ? draft.min
                      : kind === "from"
                        ? 0
                        : draft.max,
                })}
              </strong>
            )}
          </div>
          <label className="check">
            <input
              type="checkbox"
              name="published"
              checked={draft.published}
              onChange={(e) => update({ published: e.target.checked })}
            />
            {isWork ? "Tampilkan di portofolio" : "Tampilkan di katalog jasa"}
          </label>
          <div className="save-row">
            <button
              className="cta"
              disabled={
                pending ||
                overLimit ||
                !!invalidTags ||
                !draft.summary.trim() ||
                !draft.name.trim()
              }
            >
              <Icon name="check" />
              {pending ? "Menyimpan…" : "Simpan perubahan"}
            </button>
            {item.id && (
              <button
                type="button"
                className="quiet"
                style={{ color: "#b42332" }}
                onClick={remove}
              >
                Hapus permanen
              </button>
            )}
            {notice && <p role="status">{notice}</p>}
            {error && (
              <p role="alert" className="error">
                {error}
              </p>
            )}
          </div>
        </fieldset>
      </form>
    </section>
  );
}
