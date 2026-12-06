/* ============================================================
   Indie Stack — app logic
   No dependencies. No build step. Data comes from data.js.
   ============================================================ */
(function () {
  "use strict";

  var DATA = (window.INDIE_STACK || []).slice();
  var META = window.INDIE_STACK_META || {};
  var NOW = new Date();

  /* ---------- taxonomy ---------- */
  var GROUPS = {
    safe:     { label: "Permissive",  pill: "safe",     dot: "var(--safe)",     order: 0 },
    notice:   { label: "Apache",      pill: "notice",   dot: "var(--notice)",   order: 1 },
    copy:     { label: "Copyleft",    pill: "copy",     dot: "var(--copy)",     order: 2 },
    verify:   { label: "Verify",      pill: "verify",   dot: "var(--verify)",   order: 3 },
    restrict: { label: "Restricted",  pill: "restrict", dot: "var(--restrict)", order: 4 }
  };

  var RULING = {
    safe:     { cls: "safe",     title: "Safe to ship",
      text: "Permissive license. Use it in a closed, paid product, at any price. Keep the copyright notice with copies of the code." },
    notice:   { cls: "notice",   title: "Safe to ship — keep notices",
      text: "Apache-2.0. Keep the LICENSE file, preserve any NOTICE file, and mark the files you changed." },
    copy:     { cls: "copy",     title: "Architecture rule",
      text: "Copyleft. Run it unmodified as a separate service and talk to it over HTTP. Forking it into your product would oblige you to publish your source." },
    verify:   { cls: "verify",   title: "Read the license first",
      text: "GitHub could not match a standard license. That usually means a custom or dual license with a carve-out. Open the LICENSE file before you charge money." },
    restrict: { cls: "restrict", title: "Restricted — not open source",
      text: "This license limits commercial or managed-service use. Read the use grant. Using it internally is usually fine; reselling it is not." }
  };

  var CAT_LABEL = {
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

  function groupOf(entry) {
    var c = entry.commercial || "";
    if (c === "yes") return "safe";
    if (c === "yes+notice") return "notice";
    if (c.indexOf("copyleft") > -1) return "copy";
    if (c === "restricted") return "restrict";
    return "verify";
  }

  function catLabel(c) { return CAT_LABEL[c] || c; }

  function fmtStars(n) {
    if (n == null) return "—";
    if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(".0", "") + "k";
    return String(n);
  }

  /* months since a date string, or null */
  function monthsSince(dateStr) {
    if (!dateStr) return null;
    var d = new Date(dateStr);
    if (isNaN(d.getTime())) return null;
    return (NOW - d) / (1000 * 60 * 60 * 24 * 30.44);
  }

  function freshness(e) {
    var m = monthsSince(e.last_push);
    if (m == null) return { text: "unknown", stale: false };
    if (m < 1) return { text: "this month", stale: false };
    if (m < 12) return { text: Math.round(m) + "mo ago", stale: false };
    return { text: Math.round(m / 12) + "y ago", stale: true };
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- state ---------- */
  var state = {
    q: "",
    cats: new Set(),
    groups: new Set(),
    sort: "stars",
    hideArchived: false,
    hideStale: false,
    stack: new Set(),
    view: "catalog",
    layout: "cards"
  };

  try {
    var savedLayout = localStorage.getItem("indie-stack-layout");
    if (savedLayout === "index" || savedLayout === "cards") state.layout = savedLayout;
  } catch (e) { /* ignore */ }

  /* the one-line commercial verdict used in the index table */
  var SHORT = {
    safe: "Ship it",
    notice: "Ship + notices",
    copy: "Don't fork it",
    verify: "Read licence",
    restrict: "Don't resell"
  };

  try {
    var saved = JSON.parse(localStorage.getItem("indie-stack-tools") || "[]");
    if (Array.isArray(saved)) saved.forEach(function (id) { state.stack.add(id); });
  } catch (e) { /* ignore corrupt storage */ }

  function saveStack() {
    try { localStorage.setItem("indie-stack-tools", JSON.stringify(Array.from(state.stack))); }
    catch (e) { /* quota / private mode */ }
  }

  /* Three starting points that each land on a different verdict. */
  var RECIPES = [
    { id: "saas", name: "Launch a SaaS", note: "Auth, payments, email, database, UI",
      tools: ["nextjs-saas-starter", "better-auth-better-auth", "shadcn-ui-ui",
              "stripe-stripe-node", "resend-react-email", "supabase-supabase"] },
    { id: "ai", name: "Ship an AI feature", note: "SDK, model plumbing, scraping, UI",
      tools: ["vercel-ai", "firecrawl-firecrawl", "shadcn-ui-ui", "lucide-icons-lucide"] },
    { id: "measure", name: "Measure usage yourself", note: "Analytics without a data processor",
      tools: ["plausible-analytics", "posthog-posthog", "umami-software-umami", "calcom-cal-com"] }
  ];

  var byId = {};
  var KNOWN_CAT = {};
  DATA.forEach(function (e) { byId[e.id] = e; KNOWN_CAT[e.category] = true; });

  /* ---------- element refs ---------- */
  var $ = function (id) { return document.getElementById(id); };
  var grid = $("grid"), empty = $("empty"), resultCount = $("resultCount");
  var indexView = $("indexView"), idxBody = $("idxBody");
  var modal = $("modal"), modalBody = $("modalBody");
  var panel = $("panel"), scrim = $("scrim");
  var catalogView = $("catalogView"), guideView = $("guideView");
  var lastFocus = null;

  /* ---------- toast + clipboard ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-on"); }, 1900);
  }

  function copyText(text, msg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(msg); }, function () { legacyCopy(text, msg); });
    } else {
      legacyCopy(text, msg);
    }
  }
  function legacyCopy(text, msg) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); toast(msg); }
    catch (e) { window.prompt("Copy this:", text); }
    document.body.removeChild(ta);
  }

  /* ---------- theme ---------- */
  var THEME_KEY = "indie-stack-theme";
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  }
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    var meta = $("themeColor");
    if (meta) meta.setAttribute("content", t === "light" ? "#f6f6f3" : "#07070a");
    var btn = $("themeBtn");
    if (btn) btn.setAttribute("aria-label", t === "light" ? "Switch to dark theme" : "Switch to light theme");
  }
  function toggleTheme() {
    applyTheme(currentTheme() === "light" ? "dark" : "light");
  }

  /* ---------- URL hash (deep links) ---------- */
  function setHash(str) {
    try {
      var base = location.href.split("#")[0];
      history.replaceState(null, "", str ? base + "#" + str : base);
    } catch (e) { /* file:// edge cases */ }
  }
  function shareURL(str) { return location.href.split("#")[0] + (str ? "#" + str : ""); }

  /* the current filter set, encoded for the URL so a filtered view is a link */
  function filtersQuery() {
    var p = [];
    if (state.cats.size) p.push("cat=" + encodeURIComponent(Array.from(state.cats).join(",")));
    if (state.groups.size) p.push("group=" + encodeURIComponent(Array.from(state.groups).join(",")));
    if (state.q) p.push("q=" + encodeURIComponent(state.q));
    var hide = [];
    if (state.hideArchived) hide.push("archived");
    if (state.hideStale) hide.push("stale");
    if (hide.length) p.push("hide=" + hide.join(","));
    if (state.sort !== "stars") p.push("sort=" + state.sort);
    if (state.layout === "index") p.push("layout=index");
    return p.length ? "f=" + p.join("&") : "";
  }

  var bootDone = false;

  function syncHash() {
    /* the link we were opened with wins until boot has read it */
    if (!bootDone) return;
    /* a tool or stack link owns the hash while an overlay is open */
    if (!modal.hidden || panel.classList.contains("is-open")) return;
    setHash(filtersQuery());
  }

  function applyFilters(str) {
    state.cats.clear(); state.groups.clear();
    state.q = ""; state.hideArchived = false; state.hideStale = false;
    state.layout = "cards";

    str.split("&").forEach(function (pair) {
      var i = pair.indexOf("=");
      if (i < 0) return;
      var k = pair.slice(0, i), v = decodeURIComponent(pair.slice(i + 1));
      if (k === "cat") {
        v.split(",").forEach(function (c) { if (KNOWN_CAT[c]) state.cats.add(c); });
      } else if (k === "group") {
        v.split(",").forEach(function (g) { if (GROUPS[g]) state.groups.add(g); });
      } else if (k === "q") {
        state.q = v;
      } else if (k === "hide") {
        v.split(",").forEach(function (x) {
          if (x === "archived") state.hideArchived = true;
          if (x === "stale") state.hideStale = true;
        });
      } else if (k === "sort" && /^(stars|fresh|name|safety|category)$/.test(v)) {
        state.sort = v;
      } else if (k === "layout" && v === "index") {
        state.layout = "index";
      }
    });

    $("q").value = state.q;
    $("hideArchived").checked = state.hideArchived;
    $("hideStale").checked = state.hideStale;
    $("sort").value = state.sort;
    panelPref = true;          /* arriving with a filter link: show the panel */
    render();
  }

  function readHash() {
    var h = (location.hash || "").replace(/^#/, "");
    if (!h) {
      if (!modal.hidden) closeModal();
      return;
    }
    var m;
    if ((m = h.match(/^tool=(.+)$/))) {
      var id = decodeURIComponent(m[1]);
      if (byId[id]) openModal(id);
    } else if ((m = h.match(/^f=(.*)$/))) {
      applyFilters(m[1]);
    } else if ((m = h.match(/^stack=(.*)$/))) {
      var ids = decodeURIComponent(m[1]).split(",").filter(function (x) { return byId[x]; });
      if (!ids.length) return;
      state.stack = new Set(ids);
      saveStack(); render(); renderPanel(); openPanel();
      /* render() repoints the hash at the filters; put the stack link back */
      setHash("stack=" + ids.join(","));
      toast(ids.length + (ids.length === 1 ? " tool" : " tools") + " loaded from a shared link");
    }
  }

  /* ---------- filters ---------- */
  function buildFilters() {
    var gCounts = {}, cCounts = {};
    DATA.forEach(function (e) {
      var g = groupOf(e);
      gCounts[g] = (gCounts[g] || 0) + 1;
      cCounts[e.category] = (cCounts[e.category] || 0) + 1;
    });

    $("safetyFilters").innerHTML = Object.keys(GROUPS)
      .sort(function (a, b) { return GROUPS[a].order - GROUPS[b].order; })
      .map(function (g) {
        return '<button class="fopt" data-group="' + g + '" aria-pressed="false" style="--tint:' + GROUPS[g].dot + '">' +
          '<span class="fopt__dot"></span>' +
          '<span class="fopt__label">' + GROUPS[g].label + '</span>' +
          '<span class="fopt__n">' + (gCounts[g] || 0) + '</span></button>';
      }).join("");

    $("catFilters").innerHTML = Object.keys(cCounts)
      .sort(function (a, b) { return cCounts[b] - cCounts[a]; })
      .map(function (c) {
        return '<button class="fopt" data-cat="' + esc(c) + '" aria-pressed="false">' +
          '<span class="fopt__label">' + esc(catLabel(c)) + '</span>' +
          '<span class="fopt__n">' + cCounts[c] + '</span></button>';
      }).join("");

    /* Safety mix: proportion of the catalog you can ship, by licence group. */
    var total = DATA.length || 1;
    var ship = (gCounts.safe || 0) + (gCounts.notice || 0);
    $("mixSafe").textContent = Math.round((ship / total) * 100) + "%";
    $("mixBar").innerHTML = Object.keys(GROUPS)
      .sort(function (a, b) { return GROUPS[a].order - GROUPS[b].order; })
      .filter(function (g) { return gCounts[g]; })
      .map(function (g) {
        return '<span class="mixbar__seg" style="flex-grow:' + gCounts[g] +
          ';background:' + GROUPS[g].dot + '"></span>';
      }).join("");

    $("safetyFilters").addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-group]"); if (!b) return;
      var g = b.dataset.group;
      state.groups.has(g) ? state.groups.delete(g) : state.groups.add(g);
      render();
    });

    $("catFilters").addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-cat]"); if (!b) return;
      var c = b.dataset.cat;
      state.cats.has(c) ? state.cats.delete(c) : state.cats.add(c);
      render();
    });

    /* Roving tabindex: each filter group is one tab stop, arrows move inside. */
    [$("safetyFilters"), $("catFilters")].forEach(function (box) {
      var chips = Array.prototype.slice.call(box.querySelectorAll(".fopt"));
      chips.forEach(function (c, i) { c.tabIndex = i === 0 ? 0 : -1; });

      box.addEventListener("keydown", function (ev) {
        var vis = chips.filter(function (c) { return !c.hidden; });
        if (!vis.length) return;
        var i = vis.indexOf(document.activeElement);
        if (i < 0) return;
        var next = null;
        if (ev.key === "ArrowRight" || ev.key === "ArrowDown") next = (i + 1) % vis.length;
        else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") next = (i - 1 + vis.length) % vis.length;
        else if (ev.key === "Home") next = 0;
        else if (ev.key === "End") next = vis.length - 1;
        if (next === null) return;
        ev.preventDefault();
        vis[i].tabIndex = -1;
        vis[next].tabIndex = 0;
        vis[next].focus();
      });
    });
  }

  /* ---------- filter panel (collapsible on small screens) ---------- */
  var narrow = window.matchMedia("(max-width: 900px)");
  var panelPref = null;          /* null = follow the breakpoint */
  var CAT_PREVIEW = 10;          /* categories shown before "Show all" on a phone */
  var showAllCats = false;

  /* 43 categories is a wall of pills on a phone: preview the popular ones,
     but never hide a category the viewer already turned on. */
  function applyCatLimit() {
    var btns = Array.prototype.slice.call(document.querySelectorAll("#catFilters .fopt"));
    var limited = narrow.matches && !showAllCats;
    btns.forEach(function (b, i) {
      b.hidden = limited && i >= CAT_PREVIEW && b.getAttribute("aria-pressed") !== "true";
    });

    var more = $("catMore");
    var hiddenN = btns.filter(function (b) { return b.hidden; }).length;
    more.hidden = hiddenN === 0;
    more.textContent = showAllCats ? "Show fewer" : "Show all " + btns.length;

    var vis = btns.filter(function (b) { return !b.hidden; });
    if (vis.length && !vis.some(function (b) { return b.tabIndex === 0; })) {
      vis.forEach(function (b) { b.tabIndex = -1; });
      vis[0].tabIndex = 0;
    }
    var a = document.activeElement;
    if (a && a.hidden && a.closest && a.closest("#catFilters") && vis.length) {
      vis[0].focus({ preventScroll: true });
    }
  }

  function activeFilterCount() {
    return state.groups.size + state.cats.size + (state.q ? 1 : 0) +
      (state.hideArchived ? 1 : 0) + (state.hideStale ? 1 : 0);
  }

  function setPanelOpen(open) {
    $("filterBody").hidden = !open;
    $("filterToggle").setAttribute("aria-expanded", open ? "true" : "false");
    $("filters").classList.toggle("is-open", open);
  }

  function syncFilterPanel() {
    setPanelOpen(narrow.matches ? panelPref === true : true);
    var n = activeFilterCount();
    var c = $("filterCount");
    c.textContent = n;
    c.hidden = n === 0;
    $("filterToggle").classList.toggle("has-active", n > 0);
    $("filterToggle").setAttribute("aria-label", n ? "Filters, " + n + " active" : "Filters");
  }

  $("filterToggle").addEventListener("click", function () {
    panelPref = $("filterBody").hidden;   /* toggling: closed -> open */
    syncFilterPanel();
    if (!panelPref) applyCatLimit();
  });

  $("catMore").addEventListener("click", function () {
    showAllCats = !showAllCats;
    applyCatLimit();
    if (showAllCats) {
      var first = document.querySelector("#catFilters .fopt[tabindex='0']");
      if (first) first.focus({ preventScroll: true });
    }
  });

  narrow.addEventListener("change", function () {
    syncFilterPanel();
    applyCatLimit();
  });

  /* ---------- filtering ---------- */
  function matches(e) {
    if (state.groups.size && !state.groups.has(groupOf(e))) return false;
    if (state.cats.size && !state.cats.has(e.category)) return false;
    if (state.hideArchived && e.archived) return false;
    if (state.hideStale && freshness(e).stale) return false;
    if (state.q) {
      var hay = (e.full + " " + e.name + " " + e.owner + " " + e.category + " " +
                 e.license + " " + e.note).toLowerCase();
      var terms = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      for (var i = 0; i < terms.length; i++) {
        if (hay.indexOf(terms[i]) === -1) return false;
      }
    }
    return true;
  }

  function sortEntries(list) {
    var s = state.sort;
    return list.sort(function (a, b) {
      if (s === "name") return a.name.localeCompare(b.name);
      if (s === "fresh") {
        var da = a.last_push ? Date.parse(a.last_push) : -1;
        var db = b.last_push ? Date.parse(b.last_push) : -1;
        return db - da;
      }
      if (s === "category") {
        var d = catLabel(a.category).localeCompare(catLabel(b.category));
        return d !== 0 ? d : (b.stars || 0) - (a.stars || 0);
      }
      if (s === "safety") {
        var o = GROUPS[groupOf(a)].order - GROUPS[groupOf(b)].order;
        return o !== 0 ? o : (b.stars || 0) - (a.stars || 0);
      }
      return (b.stars || -1) - (a.stars || -1);
    });
  }

  /* ---------- card ---------- */
  function cardHTML(e) {
    var g = groupOf(e);
    var meta = GROUPS[g];
    var inStack = state.stack.has(e.id);
    var fresh = freshness(e);
    var lic = e.license || "unknown";
    return '<div class="card' + (inStack ? " is-in" : "") + '" data-id="' + e.id + '">' +
      '<div class="card__top">' +
        '<span class="card__cat">' + esc(catLabel(e.category)) + '</span>' +
        '<span class="pill pill--' + meta.pill + '"><span class="pill__dot"></span>' +
          esc(clipLicence(lic)) + '</span>' +
      '</div>' +
      '<h3 class="card__name"><a class="card__open" href="#tool=' + e.id + '">' + esc(e.name) + '</a></h3>' +
      '<p class="card__owner">' + esc(e.owner) + '</p>' +
      '<p class="card__note">' + esc(e.note) + '</p>' +
      '<div class="card__foot">' +
        '<span class="card__stars" title="GitHub stars">' +
          '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 3.5 2.6 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17.4 6.7 20.3l1.1-6.1L3.3 9.9l6.1-.8L12 3.5Z"/></svg>' +
          fmtStars(e.stars) +
        '</span>' +
        '<span class="card__fresh' + (fresh.stale ? " is-stale" : "") + '" title="Last push: ' + esc(e.last_push || "unknown") + '">' +
          fresh.text +
        '</span>' +
        (e.archived ? '<span class="card__flag">Archived</span>' : '') +
        '<button class="card__add" data-add="' + e.id + '" aria-label="' +
          (inStack ? "Remove from stack" : "Add to stack") + '">' +
          (inStack
            ? '<svg viewBox="0 0 24 24" fill="none"><path d="m5 12.5 4.5 4.5L19 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
            : '<svg viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>') +
        '</button>' +
      '</div>' +
    '</div>';
  }

  /* ---------- index (dense) view ---------- */
  function indexRowHTML(e) {
    var g = groupOf(e);
    var meta = GROUPS[g];
    var inStack = state.stack.has(e.id);
    var fresh = freshness(e);
    return '<tr data-id="' + e.id + '"' + (inStack ? ' class="is-in"' : '') +
      (e.note ? ' title="' + esc(e.note) + '"' : '') + '>' +
      '<td class="idx__c-name"><div class="idx__wrap">' +
        '<a class="idx__open" href="#tool=' + e.id + '" title="' + esc(e.full) + '">' + esc(e.name) + '</a>' +
        '<span class="idx__owner">' + esc(String(e.full).split("/")[0]) + '</span>' +
        (e.archived ? '<span class="idx__flag">archived</span>' : '') +
      '</div></td>' +
      '<td class="idx__c-lic"><span class="pill pill--' + meta.pill + '" title="' + esc(e.license || "unknown") + '">' +
        '<span class="pill__dot"></span>' + esc(clipLicence(e.license || "unknown", 20)) + '</span></td>' +
      '<td class="idx__c-group"><span class="idx__group" style="--tint:' + meta.dot + '">' +
        esc(SHORT[g]) + '</span></td>' +
      '<td class="idx__num idx__c-stars">' + fmtStars(e.stars) + '</td>' +
      '<td class="idx__num idx__c-fresh' + (fresh.stale ? " is-stale" : "") + '">' + fresh.text + '</td>' +
      '<td class="idx__c-add"><button class="card__add" data-add="' + e.id + '" aria-label="' +
        (inStack ? "Remove " + esc(e.name) + " from stack" : "Add " + esc(e.name) + " to stack") + '">' +
        (inStack
          ? '<svg viewBox="0 0 24 24" fill="none"><path d="m5 12.5 4.5 4.5L19 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
          : '<svg viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>') +
      '</button></td>' +
    '</tr>';
  }

  function renderIndex(list) {
    idxBody.innerHTML = list.map(indexRowHTML).join("");
    document.querySelectorAll("[data-isort]").forEach(function (b) {
      var key = b.dataset.isort;
      var th = b.parentNode;
      if (state.sort === key) {
        th.setAttribute("aria-sort", key === "name" || key === "safety" ? "ascending" : "descending");
      } else {
        th.removeAttribute("aria-sort");
      }
    });
  }

  function setLayout(next, announce) {
    state.layout = next === "index" ? "index" : "cards";
    try { localStorage.setItem("indie-stack-layout", state.layout); } catch (e) {}
    document.querySelectorAll("[data-layout]").forEach(function (b) {
      var on = b.dataset.layout === state.layout;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    render();
    if (announce) toast(state.layout === "index" ? "Index — one row per tool" : "Cards");
  }

  /* ---------- render ---------- */
  function render() {
    var list = sortEntries(DATA.filter(matches));
    var isIndex = state.layout === "index";

    grid.hidden = isIndex;
    /* an empty table is just a header over nothing: let the empty state speak */
    indexView.hidden = !isIndex || !list.length;
    if (isIndex && list.length) {
      grid.innerHTML = "";
      renderIndex(list);
    } else {
      idxBody.innerHTML = "";
      grid.innerHTML = list.map(cardHTML).join("");
    }
    empty.hidden = list.length > 0;

    var safeCount = list.filter(function (e) { return groupOf(e) === "safe" || groupOf(e) === "notice"; }).length;
    resultCount.textContent = list.length + " of " + DATA.length + " tools" +
      (list.length ? "  ·  " + safeCount + " safe to ship" : "");

    document.querySelectorAll("[data-group]").forEach(function (b) {
      var on = state.groups.has(b.dataset.group);
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    document.querySelectorAll("[data-cat]").forEach(function (b) {
      var on = state.cats.has(b.dataset.cat);
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });

    var skip = document.querySelector(".skip");
    if (skip) skip.setAttribute("href", state.layout === "index" ? "#indexView" : "#grid");

    renderActiveFilters();
    syncFilterPanel();
    applyCatLimit();
    syncHash();
  }

  /* a pill is a label, not a string dump: cut on a word, never mid-word */
  function clipLicence(lic, max) {
    if (lic.length <= (max || 22)) return lic;
    var cut = lic.slice(0, max || 22);
    var space = cut.lastIndexOf(" ");
    return (space > 8 ? cut.slice(0, space) : cut).replace(/[\s\-–—,]+$/, "") + "…";
  }

  /* ---------- modal ---------- */
  function openModal(id) {
    var e = byId[id]; if (!e) return;
    if (panel.classList.contains("is-open")) closePanel();
    var g = groupOf(e);
    var meta = GROUPS[g], ruling = RULING[g];
    var inStack = state.stack.has(e.id);
    var lic = e.license || "unknown";
    var fresh = freshness(e);

    lastFocus = modal.hidden ? document.activeElement : lastFocus;

    modalBody.innerHTML =
      '<div class="m-top">' +
        '<span class="pill pill--' + meta.pill + '"><span class="pill__dot"></span>' + esc(lic) + '</span>' +
        '<span class="card__cat">' + esc(catLabel(e.category)) + '</span>' +
        (e.archived ? '<span class="card__flag">Archived</span>' : '') +
      '</div>' +
      '<h2 class="m-title" id="modalTitle">' + esc(e.name) + '</h2>' +
      '<p class="m-owner">' + esc(e.full) + '</p>' +
      '<p class="m-note">' + esc(e.note) + '</p>' +
      '<div class="m-ruling m-ruling--' + ruling.cls + '">' +
        '<strong>' + ruling.title + '</strong>' + ruling.text +
      '</div>' +
      '<dl class="m-grid">' +
        '<div class="m-cell"><dt>License</dt><dd>' + esc(lic) + '</dd></div>' +
        '<div class="m-cell"><dt>Stars</dt><dd>' + fmtStars(e.stars) + '</dd></div>' +
        '<div class="m-cell"><dt>Category</dt><dd>' + esc(catLabel(e.category)) + '</dd></div>' +
        '<div class="m-cell"><dt>Last push</dt><dd>' + (e.last_push ? esc(e.last_push) : "not checked") +
          (fresh.stale ? " · stale" : "") + '</dd></div>' +
      '</dl>' +
      '<div class="m-actions">' +
        '<a class="btn btn--primary" href="' + esc(e.url) + '" target="_blank" rel="noopener">Open on GitHub ↗</a>' +
        '<button class="btn ' + (inStack ? "btn--in" : "") + '" data-add="' + e.id + '">' +
          (inStack ? "In your stack ✓" : "Add to stack") + '</button>' +
        '<a class="btn btn--ghost" href="tool/' + encodeURIComponent(e.id) + '/">Full page →</a>' +
        '<button class="btn btn--ghost" id="copyLink">Copy link</button>' +
      '</div>';

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    setHash("tool=" + encodeURIComponent(e.id));

    var closeBtn = modal.querySelector(".modal__close");
    if (closeBtn) closeBtn.focus({ preventScroll: true });

    var linkBtn = $("copyLink");
    if (linkBtn) linkBtn.addEventListener("click", function () {
      copyText(shareURL("tool=" + encodeURIComponent(e.id)), "Link copied");
    });
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    setHash(filtersQuery());
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  /* keep Tab inside the open dialog */
  modal.addEventListener("keydown", function (ev) {
    if (ev.key !== "Tab" || modal.hidden) return;
    var nodes = modal.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
    if (!nodes.length) return;
    var first = nodes[0], last = nodes[nodes.length - 1];
    if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
  });

  /* ---------- stack ---------- */
  function stackItems() {
    return Array.from(state.stack).map(function (id) { return byId[id]; }).filter(Boolean);
  }

  function recipeItems(r) {
    return r.tools.map(function (id) { return byId[id]; }).filter(Boolean);
  }

  function verdict() { return verdictFor(stackItems()); }

  function verdictFor(items) {
    if (!items.length) {
      return { cls: "idle", label: "Empty", text: "Add tools to check whether a combination is safe to ship commercially." };
    }
    var n = function (g) { return items.filter(function (e) { return groupOf(e) === g; }).length; };
    var restricted = n("restrict"), verify = n("verify"), copy = n("copy");

    if (restricted) {
      return { cls: "stop", label: "Not clearable",
        text: restricted + " tool" + (restricted > 1 ? "s" : "") + (restricted > 1 ? " restrict" : " restricts") +
          " commercial or managed-service use. Replace " +
          (restricted > 1 ? "them" : "it") + ", or use " + (restricted > 1 ? "them" : "it") +
          " only internally and never ship " + (restricted > 1 ? "them" : "it") + "." };
    }
    if (verify) {
      return { cls: "warn", label: "Review needed",
        text: verify + " tool" + (verify > 1 ? "s have" : " has") + " a custom or dual license. Read the LICENSE file before you charge for anything containing " +
          (verify > 1 ? "them" : "it") + "." };
    }
    if (copy) {
      return { cls: "warn", label: "Architecture rule applies",
        text: copy + " copyleft tool" + (copy > 1 ? "s" : "") + ". Keep " + (copy > 1 ? "them" : "it") +
          " as separate services — never fork into your app — and you can ship the rest as closed source." };
    }
    return { cls: "ok", label: "Clear to ship",
      text: "Every tool here is permissive. Build a closed, paid product on this stack. Keep the copyright notices and you're done." };
  }

  function renderPanel() {
    var items = stackItems();
    var v = verdict();
    var n = items.length;

    $("stackCount").textContent = n;
    $("stackBtn").classList.toggle("has-items", n > 0);
    $("stackBtn").setAttribute("aria-label",
      n ? "Open your stack (" + n + (n === 1 ? " tool" : " tools") + ")" : "Open your stack (empty)");

    $("panelVerdict").hidden = !n;
    $("panelVerdict").innerHTML = n
      ? '<div class="verdict verdict--' + v.cls + '"><div class="verdict__label">' + v.label + '</div><p>' + v.text + '</p></div>'
      : "";

    $("panelList").innerHTML = n
      ? items.map(function (e) {
          return '<div class="pitem">' +
            '<span class="pitem__dot" style="background:' + GROUPS[groupOf(e)].dot + '"></span>' +
            '<span class="pitem__text">' +
              '<a class="pitem__name" href="#tool=' + e.id + '" title="' + esc(e.full) + '">' + esc(e.full) + '</a>' +
              '<span class="pitem__lic">' + esc(e.license || "unknown") + '</span>' +
            '</span>' +
            '<button class="pitem__x" data-remove="' + e.id + '" aria-label="Remove ' + esc(e.full) + ' from stack">✕</button>' +
          '</div>';
        }).join("")
      : '<p class="panel__empty">Nothing here yet. Hit <b>+</b> on a card, or start from a recipe:</p>' +
        '<div class="recipes">' +
          RECIPES.map(function (r) {
            var items = recipeItems(r);
            if (!items.length) return "";
            var rv = verdictFor(items);
            return '<button class="recipe" data-recipe="' + r.id + '">' +
              '<span class="recipe__top">' +
                '<span class="recipe__name">' + esc(r.name) + '</span>' +
                '<span class="recipe__n">' + items.length + ' tools</span>' +
              '</span>' +
              '<span class="recipe__note">' + esc(r.note) + '</span>' +
              '<span class="recipe__verdict recipe__verdict--' + rv.cls + '">' + rv.label + '</span>' +
            '</button>';
          }).join("") +
        '</div>';

    $("panelFoot").hidden = !n;
  }

  function openPanel() {
    if (!modal.hidden) closeModal();
    lastFocus = document.activeElement;
    panel.classList.add("is-open");
    panel.inert = false;
    scrim.hidden = false;
    document.body.style.overflow = "hidden";
    $("stackBtn").setAttribute("aria-expanded", "true");
    $("panelClose").focus({ preventScroll: true });
  }

  function closePanel() {
    if (!panel.classList.contains("is-open")) return;
    panel.classList.remove("is-open");
    panel.inert = true;
    scrim.hidden = true;
    document.body.style.overflow = "";
    $("stackBtn").setAttribute("aria-expanded", "false");
    /* a #stack=... link shouldn't keep re-opening the drawer after it's closed */
    setHash(filtersQuery());
    var back = (lastFocus && lastFocus.focus && lastFocus !== document.body) ? lastFocus : $("stackBtn");
    try { back.focus({ preventScroll: true }); } catch (e) {}
  }

  /* ---------- active filters ---------- */
  function activeFilterChips() {
    var out = [];
    if (state.q) out.push({ k: "q", label: "\u201c" + state.q + "\u201d", title: "Clear the search" });
    Array.from(state.groups).forEach(function (g) {
      out.push({ k: "group:" + g, label: GROUPS[g].label, dot: GROUPS[g].dot,
                 title: "Remove the " + GROUPS[g].label + " filter" });
    });
    Array.from(state.cats).forEach(function (c) {
      out.push({ k: "cat:" + c, label: catLabel(c), title: "Remove the " + catLabel(c) + " filter" });
    });
    if (state.hideArchived) out.push({ k: "archived", label: "No archived", title: "Show archived repos again" });
    if (state.hideStale) out.push({ k: "stale", label: "No stale", title: "Show stale repos again" });
    return out;
  }

  function renderActiveFilters() {
    var chips = activeFilterChips();
    $("activeFilters").hidden = !chips.length;
    if (!chips.length) { $("afChips").innerHTML = ""; return; }
    $("afChips").innerHTML = chips.map(function (c) {
      return '<button class="afchip" data-drop="' + esc(c.k) + '" title="' + esc(c.title) + '" aria-label="' + esc(c.title) + '">' +
        (c.dot ? '<span class="afchip__dot" style="background:' + c.dot + '"></span>' : '') +
        '<span class="afchip__label">' + esc(c.label) + '</span>' +
        '<span class="afchip__x" aria-hidden="true">✕</span></button>';
    }).join("");
    $("afClear").hidden = chips.length < 2;
  }

  function toggleStack(id) {
    var wasIn = state.stack.has(id);
    var hadFocus = document.activeElement && document.activeElement.dataset &&
      document.activeElement.dataset.add === id;
    wasIn ? state.stack.delete(id) : state.stack.add(id);
    saveStack();
    render();
    renderPanel();
    toast(byId[id].name + (wasIn ? " removed" : " added"));
    if (!modal.hidden) openModal(id);
    else if (hadFocus) {
      var again = document.querySelector('[data-add="' + id + '"]');
      if (again) again.focus({ preventScroll: true });
    }
  }

  function clearSelection() {
    if (!state.stack.size) return;
    state.stack.clear();
    saveStack();
    render();
    renderPanel();
    toast("Selection cleared");
  }

  /* A file you can commit as-is. Groups by licence, states how each tool is
     used, and carries the verdict so the reader knows what still needs work. */
  function copyNotices() {
    var items = stackItems();
    if (!items.length) { toast("Add a tool first"); return; }
    var v = verdict();
    var day = META.generated || new Date().toISOString().slice(0, 10);
    var byLic = {};
    items.forEach(function (e) {
      var k = e.license || "unknown";
      (byLic[k] = byLic[k] || []).push(e);
    });

    var out = "# Third-party notices\n\n";
    out += "This product includes the open-source components listed below.\n";
    out += "Generated from Indie Stack on " + day + ". Licences change between versions —\n";
    out += "re-check the version you actually ship.\n\n";

    Object.keys(byLic).sort().forEach(function (lic) {
      out += "## " + lic + "\n\n";
      byLic[lic].forEach(function (e) {
        var g = groupOf(e);
        var use = g === "copy"
          ? "Run as a separate service. Not linked, bundled or copied into this product."
          : g === "restrict"
            ? "Used internally only. Not offered to third parties as a service."
            : g === "verify"
              ? "Use pending a manual read of the upstream LICENSE file."
              : "Included as a dependency.";
        out += "### " + e.name + "\n\n";
        out += "- Source: " + e.url + "\n";
        out += "- Licence: " + lic + "\n";
        out += "- Use: " + use + "\n";
        out += "- Copyright: the " + e.name + " contributors. Full text in the upstream LICENSE file.\n\n";
      });
    });

    out += "---\n\n";
    out += "**Stack verdict — " + v.label + ".** " + v.text + "\n";
    out += "Informational, not legal advice.\n";
    copyText(out, "THIRD_PARTY_NOTICES.md copied");
  }

  function copyStack() {
    var items = stackItems();
    if (!items.length) { toast("Add a tool first"); return; }
    var v = verdict();
    var md = "# My stack\n\n";
    md += "**Verdict:** " + v.label + " — " + v.text + "\n\n";
    items.forEach(function (e) {
      md += "- **" + e.full + "** — " + (e.license || "unknown") + " (" + catLabel(e.category) + ")" +
            (e.note ? "\n  " + e.note : "") + "\n";
    });
    md += "\n---\nVerified " + (META.generated || "") +
          " · licenses change, re-audit before shipping.\n";
    copyText(md, "Markdown copied");
  }

  function shareStack() {
    var ids = Array.from(state.stack);
    if (!ids.length) { toast("Add a tool first"); return; }
    copyText(shareURL("stack=" + encodeURIComponent(ids.join(","))), "Share link copied");
  }

  function exportJSON() {
    var items = stackItems();
    if (!items.length) { toast("Add a tool first"); return; }
    var payload = {
      generated: META.generated || null,
      verdict: verdict().label,
      tools: items.map(function (e) {
        return {
          id: e.id, repo: e.full, url: e.url, category: e.category,
          license: e.license, commercial: e.commercial, stars: e.stars,
          archived: !!e.archived, last_push: e.last_push, note: e.note
        };
      })
    };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "indie-stack.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1200);
    toast("Exported indie-stack.json");
  }

  /* ---------- guide ---------- */
  function buildGuide() {
    guideView.innerHTML = [
      '<h1>What you can actually sell</h1>',
      '<p class="lede">Open source does not mean free to rebrand. It means a specific set of permissions and a specific set of obligations. This is the short version of <code>00-licensing.md</code>.</p>',

      '<h2>How to use the catalog</h2>',
      '<ul>',
      '<li><strong>Filter, don\'t scroll.</strong> Narrow by license family and category in the sidebar. Everything you turn on appears as a chip above the results — click a chip to drop just that filter. The whole filtered view is in the URL, so it is a link you can send or bookmark.</li>',
      '<li><strong>Build a stack.</strong> Hit <b>+</b> on any card, then open <b>Stack</b> in the header (or press <code>s</code>). The drawer rules on the set as a whole — one copyleft tool changes the verdict for everything else in it.</li>',
      '<li><strong>Start from a recipe.</strong> An empty drawer offers three one-click stacks that each land on a different verdict, so you can see what a clearable build looks like next to one that is not.</li>',
      '<li><strong>Open a tool page.</strong> Every card has a full page at <code>/tool/&lt;id&gt;/</code> with the verdict, the can/must/cannot split and safer alternatives in the same category. Link to it instead of screenshotting a modal.</li>',
      '<li><strong>Check anything else.</strong> The <b>Checker</b> takes any GitHub repo or SPDX licence id — or paste twenty repos and get one combined verdict plus a row per tool.</li>',
      '<li><strong>Take it with you.</strong> The drawer writes a commit-ready <code>THIRD_PARTY_NOTICES.md</code>, plus Markdown for a README, JSON for a script, or a share link. Every verdict is a starting point, not a clearance — re-check the version you actually install.</li>',
      '</ul>',

      '<h2>The three questions</h2>',
      '<p>Every license decision reduces to three facts about your product, not about the license:</p>',
      '<ul>',
      '<li><strong>Do you distribute the code?</strong> A download, installer, Docker image or on-prem bundle is distribution. Running it on your servers and serving an API usually is not — except under AGPL.</li>',
      '<li><strong>Did you modify or link it?</strong> Calling an HTTP API is a separate program. Importing a library into your binary is linking, and GPL spreads to your code.</li>',
      '<li><strong>Which family is it?</strong> Permissive, weak copyleft, strong copyleft, or source-available. The family tells you almost everything.</li>',
      '</ul>',

      '<h2>The five families</h2>',
      '<div class="gtable__wrap"><table class="gtable"><thead><tr><th>License</th><th>Ship in a paid product</th><th>Publish your code</th><th>Watch out</th></tr></thead><tbody>',
      '<tr><td>MIT / ISC / BSD</td><td>Yes</td><td>No</td><td>Keep the copyright notice.</td></tr>',
      '<tr><td>Apache-2.0</td><td>Yes</td><td>No</td><td>Keep LICENSE + NOTICE, mark changed files.</td></tr>',
      '<tr><td>MPL-2.0</td><td>Yes</td><td>Only their files you changed</td><td>File-level copyleft.</td></tr>',
      '<tr><td>LGPL</td><td>Yes</td><td>Only the library</td><td>Users must be able to swap the library.</td></tr>',
      '<tr><td>GPL-3.0</td><td>Yes</td><td>Yes, if you distribute</td><td>Your whole derived program becomes GPL.</td></tr>',
      '<tr><td>AGPL-3.0</td><td>Yes</td><td>Yes, even over a network</td><td>The SaaS trap. See below.</td></tr>',
      '<tr><td>BSL / SSPL / FSL / Elastic</td><td>Restricted</td><td>Depends</td><td>Not open source. Read the use grant.</td></tr>',
      '</tbody></table></div>',

      '<h2>The AGPL trap</h2>',
      '<p>If you modify AGPL software and let users reach it over the network, you must offer those users your modified source. Plausible, Documenso, DocuSeal and Firecrawl are AGPL.</p>',
      '<div class="callout"><strong>The rule that keeps you safe:</strong> AGPL tools live in a separate process, separate repo, separate deployment. Your app calls their API. You never copy their code into your monorepo. Running unmodified software and charging for access is always permitted.</div>',

      '<h2>The "Verify" label</h2>',
      '<p>GitHub could not match a standard license. That does not mean no license — it usually means a custom or dual one. In this catalog that includes n8n (Sustainable Use), Twenty, NocoDB, Chatwoot, Dub, Formbricks, Medusa and PostHog. Each has a carve-out worth reading line by line.</p>',

      '<h2>What licenses never give you</h2>',
      '<ul>',
      '<li><strong>Trademarks.</strong> You cannot name your product after the project or use its logo.</li>',
      '<li><strong>Endorsement.</strong> "Built on X" is fine. "Official X" is not.</li>',
      '<li><strong>Database rights.</strong> Bulk-copying a directory\'s data can infringe in the EU/UK even when the code is MIT.</li>',
      '<li><strong>The right to relicense.</strong> You can license your additions however you like; not the original portions.</li>',
      '</ul>',

      '<h2>Five ways to monetise this legally</h2>',
      '<div class="models">',
      '<div class="model"><span class="model__n">01</span><div><h4>Verified directory</h4><p>Curation plus freshness plus your own scoring. You cannot copyright facts, but you can own the verification work.</p><div class="model__meta">2–3 weeks · ~zero risk · 95% margin</div></div></div>',
      '<div class="model"><span class="model__n">02</span><div><h4>Wired boilerplate</h4><p>Take MIT pieces and do the integration nobody wants to do. Sell the wiring, not the code.</p><div class="model__meta">4–6 weeks · low risk · $149–399</div></div></div>',
      '<div class="model"><span class="model__n">03</span><div><h4>Managed hosting</h4><p>Run the AGPL/GPL/BSL tools your customers refuse to operate. Unmodified software, charged for by the month. Always legal.</p><div class="model__meta">2 weeks · low risk · 70–85% margin</div></div></div>',
      '<div class="model"><span class="model__n">04</span><div><h4>Brand + launch kit</h4><p>Design system, landing page, email sequence, launch checklist. The assets are free; the taste is not.</p><div class="model__meta">1–2 weeks · near zero risk · $99–499</div></div></div>',
      '<div class="model"><span class="model__n">05</span><div><h4>The SaaS itself</h4><p>Build on MIT and Apache only. Use AGPL tools as external services. The only model with a real ceiling.</p><div class="model__meta">months · managed risk · compounding</div></div></div>',
      '</div>',

      '<h2>Before you charge anyone</h2>',
      '<ul>',
      '<li>Every dependency\'s license recorded, ideally as an SBOM.</li>',
      '<li>No AGPL or GPL code copied into your application repo.</li>',
      '<li><code>THIRD_PARTY_NOTICES.md</code> generated and shipped.</li>',
      '<li>Apache NOTICE files preserved; modified files marked.</li>',
      '<li>No project names or logos used as your brand.</li>',
      '<li>A CI gate that fails the build on AGPL, GPL and unknown licenses.</li>',
      '</ul>',
      '<div class="callout"><strong>Run it in CI:</strong> <code>npx license-checker --failOn \'AGPL-3.0;GPL-3.0;SSPL-1.0;UNLICENSED\'</code> — the cheapest insurance you can buy.</div>',

      '<h2>The uncomfortable part</h2>',
      '<p>You are not selling code. The code is free and everyone can clone it. You are selling the gap between "this exists" and "this works for me": verification, integration, maintenance, judgment, taste. Every model above sells one of those. None of them sells the code, and that is why none of them has a licensing problem.</p>',
      '<p style="color:var(--dim-2);font-size:12px;margin-top:28px">Informational, not legal advice. Licenses change between versions — re-audit with <code>scripts/audit.sh</code> before shipping.</p>'
    ].join("");
  }

  /* ---------- command palette ---------- */
  var pal = $("palette"), palInput = $("palInput"), palList = $("palList"), palCount = $("palCount");
  var palCmds = [], palResults = [], palIndex = -1, palLastFocus = null;

  var GLYPH = {
    tool: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 12h15M14 6l6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    filter: '<svg viewBox="0 0 24 24" fill="none"><path d="M4 6h16l-6 7v6l-4-2v-4L4 6Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    action: '<svg viewBox="0 0 24 24" fill="none"><path d="M13 3 5 14h5l-1 7 8-11h-5l1-7Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'
  };

  function showCatalog() {
    var tab = document.querySelector('.tab[data-view="catalog"]');
    if (tab && !tab.classList.contains("is-active")) tab.click();
  }

  function buildPalette() {
    palCmds = [];

    DATA.forEach(function (e) {
      palCmds.push({
        kind: "tool", label: e.name,
        hint: e.full + " · " + (e.license || "unknown"),
        hay: (e.full + " " + e.owner + " " + e.category + " " + (e.license || "") + " " + e.note).toLowerCase(),
        run: function () { openModal(e.id); }
      });
    });

    Object.keys(GROUPS).forEach(function (g) {
      palCmds.push({
        kind: "filter", label: GROUPS[g].label,
        hint: RULING[g].title,
        hay: ("safety group commercial " + g + " " + RULING[g].title + " " + SHORT[g]).toLowerCase(),
        run: function () {
          showCatalog();
          state.groups = new Set([g]);
          state.cats.clear();
          render();
          toast("Showing " + GROUPS[g].label);
        }
      });
    });

    Object.keys(KNOWN_CAT).forEach(function (c) {
      palCmds.push({
        kind: "filter", label: catLabel(c),
        hint: "category",
        hay: ("category " + c + " " + catLabel(c)).toLowerCase(),
        run: function () {
          showCatalog();
          state.cats = new Set([c]);
          state.groups.clear();
          render();
          toast("Showing " + catLabel(c));
        }
      });
    });

    var actions = [
      { label: "Open your stack", hint: "s", hay: "stack drawer selection commercial check",
        run: openPanel },
      { label: "Paste a repo into the checker", hint: "checker", hay: "checker licence github repo verdict",
        run: function () { location.href = "check/"; } },
      { label: "Toggle light / dark", hint: "t", hay: "theme dark light appearance",
        run: toggleTheme },
      { label: "Copy THIRD_PARTY_NOTICES.md", hint: "notices", hay: "copy notices attribution markdown file",
        run: copyNotices },
      { label: "Clear filters", hint: "reset", hay: "clear reset filters search",
        run: resetFilters },
      { label: "Open the guide", hint: "guide", hay: "guide how to monetise licence explainer",
        run: function () { document.querySelector('.tab[data-view="guide"]').click(); } },
      { label: "Open a random tool", hint: "surprise", hay: "random surprise tool pick",
        run: function () { $("randomBtn").click(); } }
    ];

    actions.push(state.layout === "index"
      ? { label: "Switch to card view", hint: "g", hay: "cards grid layout view",
          run: function () { showCatalog(); setLayout("cards", true); } }
      : { label: "Switch to index view", hint: "g", hay: "index table dense rows list layout view",
          run: function () { showCatalog(); setLayout("index", true); } });

    actions.forEach(function (a) {
      palCmds.push({ kind: "action", glyph: "action", label: a.label, hint: a.hint,
        hay: (a.label + " " + a.hay).toLowerCase(), run: a.run });
    });
  }

  function palScoreOne(c, term) {
    var label = c.label.toLowerCase();
    var at = label.indexOf(term);
    if (at === 0) return 120;
    if (at > 0) return 80 - at * 0.4;
    var h = c.hay.indexOf(term);
    if (h > -1) return 50 - Math.min(h, 40) * 0.5;
    var j = 0, s = 0;
    for (var k = 0; k < label.length && j < term.length; k++) {
      if (label[k] === term[j]) { s += 1; j++; } else { s -= 0.05; }
    }
    return j === term.length ? 10 + s : 0;
  }

  function palScore(c, q) {
    var terms = q.split(/\s+/).filter(Boolean);
    if (!terms.length) return 1;
    var total = 0;
    for (var i = 0; i < terms.length; i++) {
      var s = palScoreOne(c, terms[i]);
      if (!s) return 0;
      total += s;
    }
    /* a verb beats an incidental mention: "theme" should offer the theme
       toggle before a UI kit that happens to talk about themes */
    return total / terms.length + (c.kind === "action" ? 12 : 0);
  }

  function palMark(label, q) {
    if (!q) return esc(label);
    var low = label.toLowerCase();
    var at = low.indexOf(q), len = q.length;
    if (at < 0) {
      var terms = q.split(/\s+/).filter(Boolean);
      for (var i = 0; i < terms.length; i++) {
        var k = low.indexOf(terms[i]);
        if (k > -1) { at = k; len = terms[i].length; break; }
      }
    }
    if (at < 0) return esc(label);
    return esc(label.slice(0, at)) + "<mark>" + esc(label.slice(at, at + len)) + "</mark>" +
      esc(label.slice(at + len));
  }

  function palSync(scroll) {
    var opts = palList.querySelectorAll(".palette__opt");
    for (var i = 0; i < opts.length; i++) {
      opts[i].setAttribute("aria-selected", i === palIndex ? "true" : "false");
    }
    if (palIndex < 0) { palInput.setAttribute("aria-activedescendant", ""); return; }
    palInput.setAttribute("aria-activedescendant", "pal-o-" + palIndex);
    if (scroll && opts[palIndex] && opts[palIndex].scrollIntoView) {
      opts[palIndex].scrollIntoView({ block: "nearest" });
    }
  }

  function palRender() {
    var raw = palInput.value.trim();
    var q = raw.toLowerCase();
    var buckets = { tool: [], filter: [], action: [] };
    palCmds.forEach(function (c) {
      var s = palScore(c, q);
      if (!s) return;
      c._s = s;
      buckets[c.kind].push(c);
    });

    /* an empty field is not a search: offer the verbs, not a wall of tools */
    var empty = !q;
    var cap = empty ? { action: 8, filter: 5 } : { tool: 7, filter: 3, action: 3 };
    var head = { tool: "Tools", filter: "Filters", action: "Actions" };
    var rank = { tool: 0, filter: 1, action: 2 };
    var html = "", flat = [];

    ["tool", "filter", "action"].forEach(function (k) {
      buckets[k].sort(function (a, b) { return b._s - a._s; });
    });

    /* groups follow their best hit, so "theme" surfaces the theme action above
       a tool that merely mentions themes; ties keep the reading order */
    var order = empty ? ["action", "filter"] : ["tool", "filter", "action"].sort(function (a, b) {
      var ba = buckets[a].length ? buckets[a][0]._s : -1;
      var bb = buckets[b].length ? buckets[b][0]._s : -1;
      return bb !== ba ? bb - ba : rank[a] - rank[b];
    });

    order.forEach(function (k) {
      var take = buckets[k].slice(0, cap[k]);
      if (!take.length) return;
      html += '<p class="palette__group" role="presentation">' + head[k] + "</p>";
      take.forEach(function (c) {
        var i = flat.length;
        flat.push(c);
        html += '<button class="palette__opt" type="button" role="option" tabindex="-1" ' +
            'data-i="' + i + '" id="pal-o-' + i + '" aria-selected="false">' +
          '<span class="palette__glyph" aria-hidden="true">' + (GLYPH[c.glyph || c.kind] || GLYPH.action) + "</span>" +
          '<span class="palette__label">' + palMark(c.label, q) + "</span>" +
          (c.hint ? '<span class="palette__hint">' + esc(c.hint) + "</span>" : "") +
        "</button>";
      });
    });

    palResults = flat;
    if (!flat.length) {
      html = '<p class="palette__none">Nothing matches <b>' + esc(raw) +
        "</b>. Try a tool name, a licence like <b>AGPL</b>, or an action.</p>";
    }
    palList.innerHTML = html;
    palCount.textContent = flat.length
      ? flat.length + (flat.length === 1 ? " result" : " results") : "";
    palIndex = flat.length ? 0 : -1;
    palSync(false);
  }

  function openPalette() {
    if (!pal.hidden) return;
    if (!modal.hidden) closeModal();
    if (panel.classList.contains("is-open")) closePanel();
    palLastFocus = document.activeElement;
    buildPalette();
    pal.hidden = false;
    document.body.style.overflow = "hidden";
    palInput.value = "";
    palRender();
    palInput.focus();
  }

  function closePalette() {
    if (pal.hidden) return;
    pal.hidden = true;
    document.body.style.overflow = "";
    palIndex = -1;
    if (palLastFocus && palLastFocus.focus) {
      try { palLastFocus.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function palRun(i) {
    var c = palResults[i];
    if (!c) return;
    closePalette();
    c.run();
  }

  palInput.addEventListener("input", palRender);

  palInput.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      ev.preventDefault();
      if (!palResults.length) return;
      palIndex = ev.key === "ArrowDown"
        ? (palIndex + 1) % palResults.length
        : (palIndex - 1 + palResults.length) % palResults.length;
      palSync(true);
    } else if (ev.key === "Enter") {
      ev.preventDefault();
      palRun(palIndex);
    } else if (ev.key === "Escape") {
      ev.preventDefault();
      closePalette();
    } else if (ev.key === "Tab") {
      ev.preventDefault();   /* one control owns the keyboard while it is open */
    }
  });

  palList.addEventListener("click", function (ev) {
    var opt = ev.target.closest("[data-i]");
    if (!opt) return;
    palRun(parseInt(opt.dataset.i, 10));
  });

  pal.addEventListener("click", function (ev) {
    if (ev.target.closest("[data-pal-close]")) closePalette();
  });

  /* ---------- events ---------- */
  grid.addEventListener("click", function (ev) {
    var addBtn = ev.target.closest("[data-add]");
    if (addBtn) {
      ev.preventDefault(); ev.stopPropagation();
      /* Safari doesn't focus buttons on click; doing it here keeps focus on the
         same card after the grid re-renders */
      addBtn.focus({ preventScroll: true });
      toggleStack(addBtn.dataset.add);
    }
  });

  indexView.addEventListener("click", function (ev) {
    var addBtn = ev.target.closest("[data-add]");
    if (addBtn) {
      ev.preventDefault(); ev.stopPropagation();
      addBtn.focus({ preventScroll: true });
      toggleStack(addBtn.dataset.add);
      return;
    }
    if (ev.target.closest("a")) return;
    var row = ev.target.closest("tr[data-id]");
    if (row) openModal(row.dataset.id);
  });

  document.querySelectorAll("[data-layout]").forEach(function (b) {
    b.addEventListener("click", function () {
      showCatalog();
      setLayout(b.dataset.layout, false);
    });
  });

  /* column headers sort; the select above stays the labelled control */
  document.querySelectorAll("[data-isort]").forEach(function (b) {
    b.addEventListener("click", function () {
      state.sort = b.dataset.isort;
      $("sort").value = state.sort;
      render();
    });
  });

  $("palBtn").addEventListener("click", openPalette);

  modal.addEventListener("click", function (ev) {
    var addBtn = ev.target.closest("[data-add]");
    if (addBtn) { toggleStack(addBtn.dataset.add); return; }
    if (ev.target.closest("[data-close]")) closeModal();
  });

  $("panelList").addEventListener("click", function (ev) {
    var r = ev.target.closest("[data-recipe]");
    if (r) {
      var recipe = RECIPES.filter(function (x) { return x.id === r.dataset.recipe; })[0];
      if (!recipe) return;
      state.stack = new Set(recipeItems(recipe).map(function (e) { return e.id; }));
      saveStack();
      render();
      renderPanel();
      toast(recipe.name + " loaded");
      var first = $("panelList").querySelector("[data-remove]");
      if (first) first.focus({ preventScroll: true });
      return;
    }
    var b = ev.target.closest("[data-remove]");
    if (!b) return;
    ev.preventDefault();
    var rows = Array.prototype.slice.call($("panelList").querySelectorAll("[data-remove]"));
    var at = rows.indexOf(b);
    toggleStack(b.dataset.remove);
    /* keep keyboard focus in the list instead of dropping it to <body> */
    var left = $("panelList").querySelectorAll("[data-remove]");
    if (left.length) left[Math.min(at, left.length - 1)].focus({ preventScroll: true });
    else $("panelClose").focus({ preventScroll: true });
  });

  /* dismiss one filter, keep focus on the chip row */
  $("afChips").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-drop]");
    if (!b) return;
    var chips = Array.prototype.slice.call($("afChips").querySelectorAll("[data-drop]"));
    var at = chips.indexOf(b);
    var k = b.dataset.drop;

    if (k === "q") { state.q = ""; $("q").value = ""; }
    else if (k === "archived") { state.hideArchived = false; $("hideArchived").checked = false; }
    else if (k === "stale") { state.hideStale = false; $("hideStale").checked = false; }
    else if (k.indexOf("group:") === 0) state.groups.delete(k.slice(6));
    else if (k.indexOf("cat:") === 0) state.cats.delete(k.slice(4));

    render();
    var left = $("afChips").querySelectorAll("[data-drop]");
    if (left.length) left[Math.min(at, left.length - 1)].focus({ preventScroll: true });
    else $("grid").focus({ preventScroll: true });
  });

  $("afClear").addEventListener("click", function () {
    resetFilters();
    $("q").focus({ preventScroll: true });
  });

  $("q").addEventListener("input", function (ev) {
    state.q = ev.target.value.trim();
    render();
  });

  $("sort").addEventListener("change", function (ev) {
    state.sort = ev.target.value;
    render();
  });

  $("hideArchived").addEventListener("change", function (ev) {
    state.hideArchived = ev.target.checked;
    render();
  });

  $("hideStale").addEventListener("change", function (ev) {
    state.hideStale = ev.target.checked;
    render();
  });

  $("resetFilters").addEventListener("click", resetFilters);
  $("emptyReset").addEventListener("click", resetFilters);

  empty.addEventListener("click", function (ev) {
    var chip = ev.target.closest("[data-suggest]");
    if (!chip) return;
    state.q = chip.dataset.suggest;
    $("q").value = state.q;
    state.cats.clear(); state.groups.clear();
    state.hideArchived = false; state.hideStale = false;
    $("hideArchived").checked = false; $("hideStale").checked = false;
    render();
    $("q").focus();
  });

  function resetFilters() {
    state.q = ""; state.cats.clear(); state.groups.clear();
    state.hideArchived = false; state.hideStale = false;
    $("q").value = "";
    $("hideArchived").checked = false;
    $("hideStale").checked = false;
    render();
  }

  $("copyNotices").addEventListener("click", copyNotices);
  $("copyStack").addEventListener("click", copyStack);
  $("shareStack").addEventListener("click", shareStack);
  $("exportJSON").addEventListener("click", exportJSON);
  $("clearStack").addEventListener("click", clearSelection);

  $("stackBtn").addEventListener("click", openPanel);
  $("panelClose").addEventListener("click", closePanel);
  scrim.addEventListener("click", closePanel);

  /* keep Tab inside the open drawer */
  panel.addEventListener("keydown", function (ev) {
    if (ev.key !== "Tab" || !panel.classList.contains("is-open")) return;
    var nodes = panel.querySelectorAll('a[href], button, [tabindex]:not([tabindex="-1"])');
    if (!nodes.length) return;
    var first = nodes[0], last = nodes[nodes.length - 1];
    if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
  });

  $("randomBtn").addEventListener("click", function () {
    var list = DATA.filter(matches);
    if (!list.length) list = DATA;
    if (!list.length) return;
    var pick = list[Math.floor(Math.random() * list.length)];
    openModal(pick.id);
  });

  $("themeBtn").addEventListener("click", toggleTheme);

  document.querySelectorAll(".tab").forEach(function (t) {
    t.addEventListener("click", function () {
      state.view = t.dataset.view;
      if (!modal.hidden) closeModal();
      if (panel.classList.contains("is-open")) closePanel();
      document.querySelectorAll(".tab").forEach(function (x) {
        var on = x === t;
        x.classList.toggle("is-active", on);
        x.setAttribute("aria-selected", on ? "true" : "false");
      });
      catalogView.hidden = state.view !== "catalog";
      guideView.hidden = state.view !== "guide";
      $("filters").hidden = state.view !== "catalog";
      window.scrollTo(0, 0);
    });
  });

  $("brandHome").addEventListener("click", function (ev) {
    ev.preventDefault();
    document.querySelector('.tab[data-view="catalog"]').click();
  });

  document.addEventListener("keydown", function (ev) {
    var cmdK = (ev.key === "k" || ev.key === "K") && (ev.metaKey || ev.ctrlKey);
    if (cmdK) {
      ev.preventDefault();
      if (pal.hidden) openPalette(); else closePalette();
      return;
    }

    /* the palette owns the keyboard while it is open */
    if (!pal.hidden) {
      if (ev.key === "Escape") { ev.preventDefault(); closePalette(); }
      return;
    }

    var typing = /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName) ||
      document.activeElement.isContentEditable;

    if (ev.key === "Escape") {
      if (!modal.hidden) closeModal();
      else if (panel.classList.contains("is-open")) closePanel();
    }
    if (ev.key === "/" && !typing) {
      ev.preventDefault();
      $("q").focus();
    }
    if (ev.key === "s" && !ev.metaKey && !ev.ctrlKey && !ev.altKey && !typing) {
      ev.preventDefault();
      if (panel.classList.contains("is-open")) closePanel(); else openPanel();
    }
    if (ev.key === "t" && !ev.metaKey && !ev.ctrlKey && !ev.altKey && !typing) {
      toggleTheme();
    }
    if (ev.key === "g" && !ev.metaKey && !ev.ctrlKey && !ev.altKey && !typing) {
      showCatalog();
      setLayout(state.layout === "index" ? "cards" : "index", true);
    }
  });

  /* ---------- boot ---------- */
  applyTheme(currentTheme());
  buildFilters();
  syncFilterPanel();
  buildGuide();
  render();
  renderPanel();

  document.querySelectorAll("[data-layout]").forEach(function (b) {
    var on = b.dataset.layout === state.layout;
    b.classList.toggle("is-on", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  });
  if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) {
    $("palKbd").textContent = "Ctrl K";
  }
  palInput.placeholder = window.matchMedia("(max-width: 640px)").matches
    ? "Search tools, licences, actions…"
    : "Search " + DATA.length + " tools, licences, filters, actions…";

  $("q").placeholder = "Search " + DATA.length + " tools, licenses, notes…";
  $("footCount").textContent = DATA.length;
  $("auditDate").textContent = META.generated || "recently";

  readHash();
  bootDone = true;
  window.addEventListener("hashchange", readHash);
})();
