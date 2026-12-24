import "server-only";
import {
  defaults as sectionDefaults,
  type SectionData,
  type SectionName,
} from "./sections";
import { database } from "./database.mjs";
import { defaults, type Content, type Service, type Work } from "./services";

export function getSection(id: SectionName): SectionData {
  const row = database()
    .prepare("SELECT data, revision FROM sections WHERE id=?")
    .get(id);
  if (!row) return sectionDefaults[id];
  return { ...JSON.parse(String(row.data)), revision: Number(row.revision) };
}

export function updateSection(id: SectionName, data: SectionData) {
  const { revision, ...content } = data;
  const value = JSON.stringify(content);
  const db = database();
  const change = revision
    ? db
        .prepare(
          "UPDATE sections SET data=?,revision=revision+1 WHERE id=? AND revision=?",
        )
        .run(value, id, revision)
    : db
        .prepare(
          "INSERT OR IGNORE INTO sections(id,data,revision) VALUES (?,?,1)",
        )
        .run(id, value);
  return change.changes === 1;
}

const concepts: Work[] = [
  ["glass", "Glass Portal", "Web"],
  ["play", "Day & Night", "Desain grafis"],
  ["mobile", "Brief Studio", "UI/UX"],
].map(([id, name, category], index) => ({
  id,
  name,
  category,
  summary: "Eksplorasi visual",
  url: "",
  image: "/" + id + ".png",
  position: index + 1,
  revision: 0,
  published: true,
}));

function byPosition(a: Content, b: Content) {
  return a.position - b.position || a.name.localeCompare(b.name, "id");
}

// Unsaved defaults have revision 0. Edited records override them by stable id.
export function getServices(): Service[] {
  const items = new Map(defaults.map((item) => [item.id, item]));
  for (const row of database().prepare("SELECT * FROM services").all()) {
    const id = String(row.id);
    const original = items.get(id);
    items.set(id, {
      id,
      name: String(row.name ?? original?.name),
      category: String(row.category ?? original?.category),
      prompt: String(row.prompt ?? original?.prompt),
      position: Number(row.position ?? original?.position),
      summary: String(row.summary),
      min: Number(row.min),
      max: Number(row.max),
      confirmed: Boolean(row.confirmed),
      published: Boolean(row.published),
      revision: Number(row.revision),
    });
  }
  return Array.from(items.values()).sort(byPosition);
}

export function getWorks(): Work[] {
  const items = new Map(concepts.map((item) => [item.id, item]));
  const rows = database()
    .prepare(
      `
    SELECT id,name,category,summary,url,position,published,revision, cover IS NOT NULL AS uploaded
    FROM works
  `,
    )
    .all();
  for (const row of rows) {
    const id = String(row.id);
    items.set(id, {
      id,
      name: String(row.name),
      category: String(row.category),
      summary: String(row.summary),
      url: String(row.url),
      position: Number(row.position),
      published: Boolean(row.published),
      revision: Number(row.revision),
      image: row.uploaded
        ? `/karya/${id}?v=${row.revision}`
        : "/" + id + ".png",
    });
  }
  return Array.from(items.values()).sort(byPosition);
}

export function updateService(service: Service) {
  const {
    id,
    name,
    category,
    summary,
    min,
    max,
    confirmed,
    revision,
    prompt,
    published,
    position,
  } = service;
  const db = database();
  const args = [
    name,
    category,
    summary,
    min,
    max,
    Number(confirmed),
    prompt,
    Number(published),
    position,
    id,
  ];
  const result = revision
    ? db
        .prepare(
          `UPDATE services SET name=?,category=?,summary=?,min=?,max=?,confirmed=?,prompt=?,published=?,position=?,revision=revision+1
        WHERE id=? AND revision=?`,
        )
        .run(...args, revision)
    : db
        .prepare(
          `INSERT OR IGNORE INTO services (name,category,summary,min,max,confirmed,prompt,published,position,id,revision)
        VALUES (?,?,?,?,?,?,?,?,?,?,1)`,
        )
        .run(...args);
  return result.changes === 1;
}

export function updateWork(work: Work, cover: Buffer | null) {
  const { id, name, category, summary, url, position, published, revision } =
    work;
  const args = [
    name,
    category,
    summary,
    url,
    position,
    Number(published),
    cover,
    id,
  ];
  const db = database();
  const result = revision
    ? db
        .prepare(
          `UPDATE works SET name=?,category=?,summary=?,url=?,position=?,published=?,cover=coalesce(?,cover),revision=revision+1
        WHERE id=? AND revision=?`,
        )
        .run(...args, revision)
    : db
        .prepare(
          `INSERT OR IGNORE INTO works (name,category,summary,url,position,published,cover,id,revision)
        VALUES (?,?,?,?,?,?,?,?,1)`,
        )
        .run(...args);
  return result.changes === 1;
}
