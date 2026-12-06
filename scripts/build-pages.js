#!/usr/bin/env node
/* ============================================================
   Build static tool pages + sitemap from catalog.json.

   Why static pages: the catalogue is a single page with a modal.
   Modals do not rank, cannot be shared, and cannot be read by a
   crawler that does not run your JavaScript. One real page per
   tool fixes all three.

     node scripts/build-pages.js
     node scripts/build-pages.js --base https://yourdomain.com
   ============================================================ */
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const APP = path.join(ROOT, "app");
const OUT = path.join(APP, "tool");

/* Read app/data.js rather than catalog.json: it is the file the browser
   uses, so a page can never disagree with the catalogue. build-data.sh
   regenerates it from catalog.json first. */
const DATA = path.join(APP, "data.js");
if (!fs.existsSync(DATA)) {
  console.error("app/data.js is missing — run ./scripts/build-data.sh first.");
  process.exit(1);
}
const sandbox = { window: {} };
new Function("window", fs.readFileSync(DATA, "utf8"))(sandbox.window);
const catalog = { entries: sandbox.window.INDIE_STACK || [], _meta: sandbox.window.INDIE_STACK_META || {} };
if (!catalog.entries.length) {
  console.error("app/data.js exported no entries — run ./scripts/build-data.sh first.");
  process.exit(1);
}
const LIC = require(path.join(APP, "licensing.js"));

const baseArg = process.argv.find((a) => a.startsWith("--base="));
const BASE = (baseArg ? baseArg.slice(7) : process.env.SITE_URL || "").replace(/\/$/, "");

const CAT_LABEL = {
  "directory": "Directories", "saas-starter": "SaaS starters", "ai-skills": "Agent skills",
  "ai-mcp": "MCP servers", "ai-sdk": "AI SDKs", "ui": "UI components", "icons": "Icons",
  "backend": "Backend", "analytics": "Analytics", "automation": "Automation",
  "scheduling": "Scheduling", "docs": "Documents", "surveys": "Surveys", "links": "Links",
  "support": "Support", "crm": "CRM", "internal-tools": "Internal tools",
  "commerce": "Commerce", "jobs": "Jobs", "email": "Email", "experiments": "Experiments",
  "deploy": "Deploy", "monitoring": "Monitoring", "scraping": "Scraping", "data": "Data",
  "media": "Media", "publishing": "Publishing", "social": "Social", "auth": "Auth",
  "payments": "Payments", "search": "Search", "storage": "Storage", "testing": "Testing",
  "mobile": "Mobile", "i18n": "Localisation", "flags": "Feature flags", "cms": "CMS",
  "forms": "Forms", "video": "Video", "maps": "Maps", "notifications": "Notifications",
  "pdf": "PDF & OCR", "chat": "Chat", "devtools": "Dev tools"
};

function catLabel(c) { return CAT_LABEL[c] || c; }

function groupOf(e) {
  const c = e.commercial || "";
  if (c === "yes") return "safe";
  if (c === "yes+notice") return "notice";
  if (c.indexOf("copyleft") > -1) return "copy";
  if (c === "restricted") return "restrict";
  return "verify";
}

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtStars(n) {
  if (n == null) return "—";
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(".0", "") + "k";
  return String(n);
}

function freshText(d) {
  if (!d) return "unknown";
  const t = Date.parse(d);
  if (isNaN(t)) return "unknown";
  const m = (Date.now() - t) / (1000 * 60 * 60 * 24 * 30.44);
  if (m < 1) return "this month";
  if (m < 12) return Math.round(m) + " mo ago";
  return Math.round(m / 12) + " y ago";
}

const entries = catalog.entries;
const byId = new Map(entries.map((e) => [e.id, e]));
const meta = catalog._meta || {};

/* alternatives: same category, permissive first, never the tool itself */
function alternativesFor(e) {
  const rank = { safe: 0, notice: 1, verify: 2, copy: 3, restrict: 4 };
  return entries
    .filter((x) => x.id !== e.id && x.category === e.category)
    .filter((x) => groupOf(x) === "safe" || groupOf(x) === "notice")
    .sort((a, b) => (rank[groupOf(a)] - rank[groupOf(b)]) || ((b.stars || 0) - (a.stars || 0)))
    .slice(0, 4);
}

function factRow(label, value, extra) {
  return '<div class="fact"><dt>' + label + '</dt><dd' + (extra ? ' class="' + extra + '"' : "") + ">" + value + "</dd></div>";
}

function pageFor(e) {
  const g = groupOf(e);
  const ruling = LIC.isContent(e.license) ? LIC.contentRuling(g, e.license) : LIC.ruling(g);
  const tone = ruling.tone;
  const title = ruling.title;
  const alts = alternativesFor(e);
  /* repo names like "ui" or "analytics" are useless in a search result:
     the title carries owner/repo, the h1 stays the short name */
  const desc = (e.full + " is licensed " + (e.license || "under an unknown licence") + ". " + e.note)
    .replace(/\s+/g, " ").slice(0, 154);
  const canonical = BASE ? BASE + "/tool/" + e.id + "/" : "";

  const altList = alts.length
    ? '<section class="tp-alt">' +
        '<h2 class="tp-h2">Safer in ' + esc(catLabel(e.category)) + "</h2>" +
        '<p class="tp-sub">Same category, licences you can ship without an architecture rule.</p>' +
        '<ul class="altlist">' +
        alts.map((a) => {
          const ag = LIC.ruling(groupOf(a));
          return '<li><a class="alt" href="../' + a.id + '/">' +
            '<span class="alt__dot tone-' + ag.tone + '"></span>' +
            '<span class="alt__body"><span class="alt__name">' + esc(a.name) + "</span>" +
            '<span class="alt__lic">' + esc(a.license || "unknown") + " · " + fmtStars(a.stars) + " stars</span></span>" +
            '<span class="alt__go" aria-hidden="true">→</span></a></li>';
        }).join("") +
        "</ul></section>"
    : "";

  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(e.full)} — ${esc(e.license || "licence unknown")} — can you ship it?</title>
<meta name="description" content="${esc(desc)}">
<meta name="color-scheme" content="dark light">
${canonical ? '<link rel="canonical" href="' + esc(canonical) + '">' : ""}
<meta property="og:type" content="article">
<meta property="og:site_name" content="Indie Stack">
<meta property="og:title" content="${esc(e.full)} — can you ship it?">
<meta property="og:description" content="${esc(desc)}">
${canonical ? '<meta property="og:url" content="' + esc(canonical) + '">' : ""}
<meta name="twitter:card" content="summary">
<script>
  try {
    var t = localStorage.getItem("indie-stack-theme");
    if (t === "light" || (!t && matchMedia("(prefers-color-scheme: light)").matches)) {
      document.documentElement.setAttribute("data-theme", t || "light");
    }
  } catch (e) {}
</script>
<link rel="stylesheet" href="../../styles.css">
<link rel="stylesheet" href="../../tool.css">
<script type="application/ld+json">
${JSON.stringify({
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: e.full,
  codeRepository: e.url,
  license: e.license && e.license !== "NOASSERTION" ? e.license : undefined,
  description: e.note,
  isAccessibleForFree: true
}, null, 2)}
</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>

<header class="topbar">
  <div class="topbar__inner">
    <a class="brand" href="../../" aria-label="indiestack — home">
      <span class="brand__mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" stroke-width="1.5"/><path d="M8 9.5h8M8 13h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></span>
      <span class="brand__text">indie<b>stack</b></span>
    </a>
    <nav class="tp-nav" aria-label="Sections">
      <a class="tab" href="../../">Catalogue</a>
      <a class="tab" href="../../check/">Checker</a>
    </nav>
    <button class="themebtn" id="themeBtn" type="button" aria-label="Switch theme" title="Toggle light / dark">
      <svg class="i-moon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
      <svg class="i-sun" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.5"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
    </button>
    <a class="ghbtn" href="https://github.com/shreepalgoyal/indiestack" target="_blank" rel="noopener" aria-label="Source on GitHub" title="Source on GitHub">
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" fill="currentColor"/></svg>
    </a>
  </div>
</header>

<main class="tp" id="main">
  <nav class="tp-crumb" aria-label="Breadcrumb">
    <a href="../../">Catalogue</a><span aria-hidden="true">/</span>
    <a href="../../#f=cat=${encodeURIComponent(e.category)}">${esc(catLabel(e.category))}</a><span aria-hidden="true">/</span>
    <span aria-current="page">${esc(e.name)}</span>
  </nav>

  <header class="tp-hero">
    <div class="tp-pills">
      <span class="pill pill--${tone}"><span class="pill__dot"></span>${esc(e.license || "unknown")}</span>
      <span class="card__cat">${esc(catLabel(e.category))}</span>
      ${e.archived ? '<span class="card__flag">Archived</span>' : ""}
    </div>
    <h1>${esc(e.name)}</h1>
    <p class="tp-repo">${esc(e.full)}</p>
    <p class="tp-note">${esc(e.note)}</p>
  </header>

  <section class="tp-verdict tone-${tone}" aria-labelledby="verdict-h">
    <p class="tp-label">Commercial verdict</p>
    <h2 id="verdict-h">${esc(title)}</h2>
    <p class="tp-verdict__text">${esc(ruling.text)}</p>
    <div class="tp-grid3">
      <div><h3>You can</h3><ul>${ruling.can.map((x) => "<li>" + esc(x) + "</li>").join("")}</ul></div>
      <div><h3>You must</h3><ul>${ruling.must.map((x) => "<li>" + esc(x) + "</li>").join("")}</ul></div>
      <div><h3>You cannot</h3><ul>${ruling.cannot.map((x) => "<li>" + esc(x) + "</li>").join("")}</ul></div>
    </div>
  </section>

  <div class="tp-cols">
    <div class="tp-main">
      <h2 class="tp-h2">If you are building a paid product</h2>
      <p>${esc(advice(e, g))}</p>

      ${altList}

      <section class="tp-cta">
        <p class="tp-label">Before you ship</p>
        <p>Paste the repo into the checker to get this verdict for any licence, or open the catalogue and add this tool to a stack to see whether the whole set is safe.</p>
        <div class="tp-cta__row">
          <a class="btn btn--primary" href="../../check/?repo=${encodeURIComponent(e.full)}">Check a repo</a>
          <a class="btn" href="../../#tool=${encodeURIComponent(e.id)}">Open in catalogue</a>
        </div>
      </section>
    </div>

    <aside class="tp-facts" aria-label="Repository facts">
      <dl>
        ${factRow("Licence", esc(e.license || "unknown"))}
        ${e.license_url ? factRow("Licence file", '<a href="' + esc(e.license_url) + '" target="_blank" rel="noopener">' + esc(e.license_path || "LICENSE") + " ↗</a>") : ""}
        ${factRow("Category", esc(catLabel(e.category)))}
        ${factRow("Stars", fmtStars(e.stars))}
        ${factRow("Last push", e.last_push ? esc(freshText(e.last_push)) : "not checked", freshText(e.last_push).indexOf("y ") > -1 ? "is-stale" : "")}
        ${factRow("Verified", esc(meta.generated || "recently"))}
      </dl>
      <a class="btn btn--ghost tp-gh" href="${esc(e.url)}" target="_blank" rel="noopener">Open on GitHub ↗</a>
      <button class="btn btn--ghost" id="copyLink" type="button">Copy link</button>
    </aside>
  </div>

  <footer class="tp-foot">
    <p>Informational, not legal advice. Licences change between versions — check the version you install.</p>
    <p><a href="../../">Indie Stack</a> · <a href="../../about/">About</a> · <a href="../../method/">Method</a> · <a href="https://github.com/shreepalgoyal/indiestack" target="_blank" rel="noopener">Source</a> · ${entries.length} audited tools · ${esc(meta.generated || "")}</p>
  </footer>
</main>

<script src="../../config.js"></script>
<script src="../../site.js"></script>
<script>
(function () {
  var btn = document.getElementById("themeBtn");
  function theme() { return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark"; }
  btn.addEventListener("click", function () {
    var t = theme() === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem("indie-stack-theme", t); } catch (e) {}
    btn.setAttribute("aria-label", t === "light" ? "Switch to dark theme" : "Switch to light theme");
  });
  var copy = document.getElementById("copyLink");
  copy.addEventListener("click", function () {
    var url = location.href;
    if (navigator.clipboard) navigator.clipboard.writeText(url);
    copy.textContent = "Copied";
    setTimeout(function () { copy.textContent = "Copy link"; }, 1500);
  });
})();
</script>
</body>
</html>
`;
}

/* one sentence of specific advice per licence family */
function advice(e, g) {
  const lic = e.license || "unknown";
  if (g === "safe") {
    return "Keep the " + lic + " notice in your repository and in any bundle you distribute. Nothing else is required. This is the cheapest kind of dependency you can have, and it is why permissive tools are the default building blocks for paid products.";
  }
  if (g === "notice") {
    return "Apache-2.0 is commercially safe but not obligation-free: ship the LICENSE and NOTICE files, and add a line to your changelog for every file you modify. A generated THIRD_PARTY_NOTICES.md covers the first two.";
  }
  if (g === "copy") {
    return "Treat it as infrastructure, not as a library. Deploy it as its own service, keep it in its own repository, and call it over HTTP. Never copy its source into your product repo, and never modify it without publishing the change.";
  }
  if (g === "restrict") {
    return "This is source-available, not open source. The grant usually allows internal use and forbids offering the software to third parties as a service. Read the exact wording before you build a business on it.";
  }
  return "GitHub could not match a standard licence, which usually means a custom or dual licence with a carve-out. Open the LICENSE file and read the grant line by line before you charge money for anything that includes it.";
}

/* ---------- write ---------- */
fs.mkdirSync(OUT, { recursive: true });
entries.forEach((e) => {
  const dir = path.join(OUT, e.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), pageFor(e));
});

/* robots */
const robots = ["User-agent: *", "Allow: /", BASE ? "Sitemap: " + BASE + "/sitemap.xml" : ""]
  .filter(Boolean).join("\n") + "\n";
fs.writeFileSync(path.join(APP, "robots.txt"), robots);

/* sitemap only makes sense with a real origin */
if (BASE) {
  const urls = [BASE + "/", BASE + "/check/", BASE + "/about/", BASE + "/method/"]
    .concat(entries.map((e) => BASE + "/tool/" + e.id + "/"));
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((u) => "  <url><loc>" + u + "</loc></url>").join("\n") +
    "\n</urlset>\n";
  fs.writeFileSync(path.join(APP, "sitemap.xml"), xml);

  /* the hand-written pages (about, method, checker) carry a canonical too — keep
     them on the same origin as the generated ones, so changing the domain is a
     one-flag change instead of a hunt through three files */
  ["about", "method", "check"].forEach((dir) => {
    const file = path.join(APP, dir, "index.html");
    if (!fs.existsSync(file)) return;
    const html = fs.readFileSync(file, "utf8");
    const fixed = html.replace(
      /<link rel="canonical" href="[^"]*">/,
      '<link rel="canonical" href="' + BASE + "/" + dir + '/">'
    );
    if (fixed !== html) fs.writeFileSync(file, fixed);
  });
}

console.log("pages:   " + entries.length + " tool pages");
console.log("robots:  app/robots.txt");
console.log(BASE ? "sitemap: app/sitemap.xml (" + (entries.length + 4) + " urls)" : "sitemap: skipped (pass --base=https://yourdomain.com)");
