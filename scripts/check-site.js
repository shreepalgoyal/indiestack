#!/usr/bin/env node
/* ============================================================
   Site integrity check. No dependencies, no network.

     node scripts/check-site.js
     node scripts/check-site.js --build    also verify generated files are in sync

   Catches the failures that a static site hides until a reader
   hits them:

     · a link that 404s on the deployed host
     · a licence verdict that understates the obligations
     · a tool page missing from the sitemap
     · duplicate element ids, a second <h1>, an image with no alt
     · generated files that were not rebuilt before a push

   Exit code 1 means at least one error. Warnings do not fail.
   ============================================================ */
"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const APP = path.join(ROOT, "app");
const OUT = path.join(APP, "tool");

const errors = [];
const warnings = [];
const err = (file, msg) => errors.push(file + ": " + msg);
const warn = (file, msg) => warnings.push(file + ": " + msg);

/* ---------- walk ---------- */
function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}
const files = walk(APP);
const pages = files.filter((f) => f.endsWith(".html"));

/* ---------- 1. internal links ---------- */
const MISSING = new Set();
for (const page of pages) {
  const html = fs.readFileSync(page, "utf8");
  const rel = path.relative(ROOT, page);
  for (const m of html.matchAll(/(?:href|src)\s*=\s*"([^"]*)"/g)) {
    const raw = m[1].trim();
    if (!raw || raw.startsWith("#")) continue;
    if (/^(?:[a-z]+:|\/\/)/i.test(raw)) continue; // http:, mailto:, data:, //
    const clean = raw.split("#")[0].split("?")[0];
    if (!clean) continue;
    const fromRoot = clean.startsWith("/");
    const base = fromRoot ? APP : path.dirname(page);
    let target = fromRoot ? path.join(APP, clean) : path.resolve(base, clean);
    if (clean.endsWith("/")) target = path.join(target, "index.html");
    else if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
      if (fs.existsSync(path.join(target, "index.html"))) target = path.join(target, "index.html");
      else if (fs.existsSync(target + ".html")) target += ".html";
    }
    if (!fs.existsSync(target)) MISSING.add(rel + " -> " + raw);
  }
}
MISSING.forEach((m) => err("link", m));

/* ---------- 2. per-page markup ---------- */
for (const page of pages) {
  const html = fs.readFileSync(page, "utf8");
  const rel = path.relative(ROOT, page);

  const ids = [...html.matchAll(/\sid\s*=\s*"([^"]+)"/g)].map((m) => m[1]);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  [...new Set(dupes)].forEach((id) => err(rel, 'duplicate id "' + id + '"'));

  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) err(rel, h1 + " <h1> elements (expected exactly 1)");

  for (const img of html.match(/<img\b[^>]*>/g) || []) {
    if (!/\balt\s*=/.test(img)) err(rel, "img without alt: " + img.slice(0, 80));
  }

  /* a control needs a name that survives its label being hidden at narrow
     widths — which is exactly what happened to the sort select on phones */
  for (const m of html.matchAll(/<(select|input)\b[^>]*>/g)) {
    const kind = m[1], tag = m[0];
    if (/type\s*=\s*"(?:hidden|submit|button|reset|image)"/.test(tag)) continue;
    if (/\b(?:aria-label|aria-labelledby|title)\s*=/.test(tag)) continue;
    const id = (tag.match(/\bid\s*=\s*"([^"]+)"/) || [])[1];
    if (id && new RegExp('<label[^>]*\\bfor\\s*=\\s*"' + id + '"').test(html)) continue;
    /* implicit label: <label><input></label> needs no for= */
    const before = html.slice(0, m.index);
    if (before.lastIndexOf("<label") > before.lastIndexOf("</label>")) continue;
    err(rel, "unnamed <" + kind + "> control: " + tag.slice(0, 70));
  }

  const title = html.match(/<title>([^<]*)<\/title>/);
  if (!title || !title[1].trim()) err(rel, "missing or empty <title>");
}

/* ---------- 3. licence consistency ---------- */
const LIC = require(path.join(APP, "licensing.js"));
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, "catalog.json"), "utf8"));
const entries = catalog.entries || catalog;

const FAMILY_TO_GROUP = {
  permissive: "safe", notice: "notice", weak: "copy",
  strong: "copy", source: "restrict", unknown: "verify",
};
const GROUP_OF = {
  yes: "safe", "yes+notice": "notice",
  "caution:strong-copyleft": "copy", "caution:weak-copyleft": "copy",
  "verify:custom": "verify", restricted: "restrict",
};
const SEVERITY = { safe: 0, notice: 1, copy: 2, verify: 3, restrict: 4 };

const slug = (v) => String(v).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const idOf = (e) => e.id || slug(e.name);

const seen = new Set();
for (const e of entries) {
  if (!e.name || !e.category || !e.commercial) {
    err("catalog.json", "incomplete entry: " + (e.name || "(no name)"));
    continue;
  }
  if (seen.has(e.name)) err("catalog.json", "duplicate entry " + e.name);
  seen.add(e.name);

  const filed = GROUP_OF[e.commercial];
  if (!filed) {
    err("catalog.json", "unknown commercial value for " + e.name + ": " + e.commercial);
    continue;
  }

  const family = LIC.familyOf(e.license || "");
  const engine = FAMILY_TO_GROUP[family] || "verify";
  const label = e.name + " (" + (e.license || "none") + ")";

  if (SEVERITY[engine] > SEVERITY[filed]) {
    err("licence", label + " filed as " + filed + " but the licence reads as " + engine + " [" + family + "]");
  } else if (SEVERITY[engine] < SEVERITY[filed]) {
    warn("licence", label + " filed as " + filed + ", licence reads as " + engine + " — conservative, fine");
  }

  const page = path.join(OUT, idOf(e), "index.html");
  if (!fs.existsSync(page)) err("pages", "no tool page for " + e.name + " (" + idOf(e) + ")");
}

/* ---------- 4. sitemap ---------- */
const sitemapPath = path.join(APP, "sitemap.xml");
if (fs.existsSync(sitemapPath)) {
  const xml = fs.readFileSync(sitemapPath, "utf8");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const seenUrl = new Set();
  for (const loc of locs) {
    if (seenUrl.has(loc)) err("sitemap.xml", "duplicate url " + loc);
    seenUrl.add(loc);
    const p = loc.replace(/^https?:\/\/[^/]+/, "");
    let target = path.join(APP, p);
    if (p.endsWith("/")) target = path.join(target, "index.html");
    else if (!fs.existsSync(target) && fs.existsSync(target + ".html")) target += ".html";
    if (!fs.existsSync(target)) err("sitemap.xml", "url has no page: " + loc);
  }
  for (const e of entries) {
    const want = "/tool/" + idOf(e) + "/";
    if (!locs.some((l) => l.endsWith(want))) err("sitemap.xml", "missing " + want);
  }
  for (const p of ["/", "/check/", "/about/", "/method/"]) {
    if (!locs.some((l) => l.endsWith(p))) err("sitemap.xml", "missing " + p);
  }
}

/* ---------- 5. generated files in sync ----------
   Rebuild into a hash snapshot instead of staging anything: this must be
   safe to run on a dirty working tree while someone is mid-edit. */
if (process.argv.includes("--build")) {
  const crypto = require("crypto");
  const targets = () => {
    const list = [
      path.join(APP, "data.js"), path.join(ROOT, "catalog.csv"),
      path.join(APP, "sitemap.xml"), path.join(APP, "robots.txt"),
    ];
    if (fs.existsSync(OUT)) list.push(...walk(OUT).filter((f) => f.endsWith(".html")));
    return list;
  };
  const snapshot = () => {
    const map = new Map();
    for (const f of targets()) {
      map.set(path.relative(ROOT, f),
        fs.existsSync(f) ? crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex") : "missing");
    }
    return map;
  };

  const before = snapshot();
  try {
    execFileSync("bash", [path.join(ROOT, "scripts/build-data.sh")], { cwd: ROOT, stdio: "pipe" });
    execFileSync("node", [path.join(ROOT, "scripts/build-pages.js"), "--base=https://indiestack.pages.dev"],
      { cwd: ROOT, stdio: "pipe" });
  } catch (e) {
    err("generated", "rebuild failed: " + (e.stderr ? String(e.stderr).trim().split("\n")[0] : e.message));
  }

  const after = snapshot();
  const stale = [];
  for (const [f, h] of after) if (before.get(f) !== h) stale.push(f);
  for (const f of before.keys()) if (!after.has(f)) stale.push(f + " (orphaned)");
  if (stale.length) {
    err("generated", "committed output was stale, rebuild changed: " + stale.slice(0, 6).join(", ") +
      (stale.length > 6 ? " (+" + (stale.length - 6) + " more)" : ""));
  }
}

/* ---------- report ---------- */
for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);

const lc = entries.reduce((acc, e) => {
  const k = GROUP_OF[e.commercial] || "?";
  acc[k] = (acc[k] || 0) + 1;
  return acc;
}, {});

console.log("");
console.log("pages   " + pages.length + "   entries " + entries.length + "   " + JSON.stringify(lc));
console.log(errors.length + " error(s), " + warnings.length + " warning(s)");
process.exit(errors.length ? 1 : 0);
