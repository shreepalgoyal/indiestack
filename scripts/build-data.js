#!/usr/bin/env node
/* ============================================================
   catalog.json  ->  app/data.js + catalog.csv
   Run through scripts/build-data.sh. No dependencies.
   ============================================================ */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalogPath = path.join(root, "catalog.json");
const dataPath = path.join(root, "app", "data.js");
const csvPath = path.join(root, "catalog.csv");

const COMMERCIAL = new Set([
  "yes", "yes+notice",
  "caution:strong-copyleft", "caution:weak-copyleft",
  "verify:custom", "restricted"
]);

const slug = (s) =>
  String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const csvCell = (v) => {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

/* ---------- read + validate ---------- */
let catalog;
try {
  catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
} catch (err) {
  console.error("Could not read catalog.json: " + err.message);
  process.exit(1);
}

const source = Array.isArray(catalog) ? catalog : catalog.entries;
if (!Array.isArray(source) || !source.length) {
  console.error("catalog.json has no entries array.");
  process.exit(1);
}

const errors = [];
const seenName = new Set();
const seenId = new Set();

const rows = source.map((e, i) => {
  const where = "entry " + i + " (" + (e.name || "?") + ")";
  if (!e.name || !/^[^/\s]+\/[^/\s]+$/.test(e.name)) errors.push(where + ": name must be owner/repo");
  if (!e.category) errors.push(where + ": missing category");
  if (!e.license) errors.push(where + ": missing license");
  if (!COMMERCIAL.has(e.commercial)) errors.push(where + ': bad commercial "' + e.commercial + '"');
  if (!e.note) errors.push(where + ": missing note");
  if (e.stars != null && typeof e.stars !== "number") errors.push(where + ": stars must be a number");
  if (e.archived != null && typeof e.archived !== "boolean") errors.push(where + ": archived must be boolean");

  const id = slug(e.name || "");
  if (seenName.has(e.name)) errors.push(where + ": duplicate name");
  if (seenId.has(id)) errors.push(where + ": duplicate id " + id);
  seenName.add(e.name);
  seenId.add(id);

  const [owner, repo] = (e.name || "/").split("/");
  return {
    id,
    name: repo,
    owner,
    full: e.name,
    category: e.category,
    license: e.license,
    stars: e.stars == null ? null : e.stars,
    commercial: e.commercial,
    note: e.note,
    archived: !!e.archived,
    last_push: e.last_push || null,
    license_url: e.license_url || null,
    license_path: e.license_path || null,
    url: "https://github.com/" + e.name
  };
});

if (errors.length) {
  console.error("catalog.json failed validation:");
  errors.forEach((e) => console.error("  - " + e));
  process.exit(1);
}

/* ---------- app/data.js ---------- */
const meta = catalog._meta || {};
const counts = rows.reduce((acc, r) => {
  acc[r.commercial] = (acc[r.commercial] || 0) + 1;
  return acc;
}, {});

const header =
  "// Generated from catalog.json by scripts/build-data.sh — do not edit by hand.\n" +
  "// " + rows.length + " entries · audited " + (meta.generated || "undated") +
  " · " + JSON.stringify(counts) + "\n";

const out =
  header +
  "window.INDIE_STACK_META = " + JSON.stringify(meta, null, 2) + ";\n\n" +
  "window.INDIE_STACK = " + JSON.stringify(rows, null, 2) + ";\n";

fs.mkdirSync(path.dirname(dataPath), { recursive: true });
fs.writeFileSync(dataPath, out);

/* ---------- catalog.csv ---------- */
const cols = ["name", "category", "url", "license", "stars", "commercial_use", "archived", "last_push", "notes"];
const csv = [cols.join(",")]
  .concat(rows.map((r) => [
    r.full, r.category, r.url, r.license, r.stars == null ? "" : r.stars, r.commercial,
    r.archived ? "yes" : "no", r.last_push || "", r.note
  ].map(csvCell).join(",")))
  .join("\n") + "\n";
fs.writeFileSync(csvPath, csv);

/* ---------- summary ---------- */
const group = (c) =>
  c === "yes" ? "safe" :
  c === "yes+notice" ? "notice" :
  c.includes("copyleft") ? "copyleft" :
  c === "restricted" ? "restricted" : "verify";
const g = rows.reduce((acc, r) => {
  const k = group(r.commercial);
  acc[k] = (acc[k] || 0) + 1;
  return acc;
}, {});

console.log("wrote " + path.relative(root, dataPath) + "  (" + rows.length + " entries)");
console.log("wrote " + path.relative(root, csvPath));
console.log("groups:", JSON.stringify(g));
console.log("archived:", rows.filter((r) => r.archived).length);
