/* ============================================================
   Indie Stack — licence checker
   Two inputs, one verdict:
     · owner/repo  -> GitHub public API, read license.spdx_id
     · SPDX id     -> answered locally, no network
   The rules live in ../licensing.js so a tool page and this page
   can never disagree.
   ============================================================ */
(function () {
  "use strict";

  var LIC = window.LICENSING;
  var out = document.getElementById("ckOut");
  var input = document.getElementById("ckInput");
  var form = document.getElementById("ckForm");
  var field = form.querySelector(".ck-field");
  var listBox = document.getElementById("ckList");
  var listInput = document.getElementById("ckListInput");
  var listCount = document.getElementById("ckListCount");
  var hint = document.getElementById("ckHint");
  var mode = "one";
  var themeBtn = document.getElementById("themeBtn");
  var lastVerdict = null;

  /* the input offers every id the engine knows, so nobody has to guess the
     spelling; typing "apa" surfaces Apache-2.0 without a lookup */
  (function fillLicences() {
    var dl = document.getElementById("ckLicences");
    if (!dl || !LIC.ids) return;
    dl.innerHTML = LIC.ids().map(function (id) {
      return '<option value="' + esc(id) + '">';
    }).join("");
  })();

  /* ---------------- theme ---------------- */
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  }
  function paintThemeBtn() {
    themeBtn.setAttribute("aria-label",
      currentTheme() === "light" ? "Switch to dark theme" : "Switch to light theme");
  }
  themeBtn.addEventListener("click", function () {
    var t = currentTheme() === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem("indie-stack-theme", t); } catch (e) {}
    paintThemeBtn();
  });
  paintThemeBtn();

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stars(n) {
    if (n == null) return "—";
    if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(".0", "") + "k";
    return String(n);
  }

  function ago(d) {
    var t = Date.parse(d);
    if (isNaN(t)) return "unknown";
    var m = (Date.now() - t) / 2.628e9;
    if (m < 1) return "this month";
    if (m < 12) return Math.round(m) + " mo ago";
    return Math.round(m / 12) + " y ago";
  }

  function toast(msg) {
    var el = document.getElementById("ckToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "ckToast";
      el.className = "toast";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove("is-on"); }, 2000);
  }

  /* ---------------- parse the input ---------------- */
  function parse(raw) {
    var s = String(raw || "").trim();
    if (!s) return null;

    /* strip a URL or scp-style git address down to owner/repo */
    s = s.replace(/^https?:\/\/(www\.)?github\.com\//i, "")
         .replace(/^git@github\.com:/i, "")
         .replace(/\.git$/i, "")
         .replace(/[?#].*$/, "")
         .replace(/\/+$/, "");

    /* owner/repo, ignoring any deeper path (tree/main, blob/...) */
    var m = s.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/);
    if (m && s.indexOf("/") > -1 && !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(s.split("/")[0])) {
      return { kind: "repo", owner: m[1], name: m[2], full: m[1] + "/" + m[2] };
    }
    return { kind: "lic", id: s };
  }

  /* ---------------- catalogue lookup ---------------- */
  var CATALOG = window.INDIE_STACK || [];
  var byFull = {};
  CATALOG.forEach(function (e) { byFull[String(e.full).toLowerCase()] = e; });

  /* ---------------- verdict block ---------------- */
  function verdictHTML(judge) {
    return '<section class="tp-verdict tone-' + judge.tone + '" aria-labelledby="ckVerdict">' +
      '<p class="tp-label">Commercial verdict</p>' +
      '<h2 id="ckVerdict">' + esc(judge.title) + '</h2>' +
      '<p class="tp-verdict__text">' + esc(judge.text) + '</p>' +
      '<div class="tp-grid3">' +
        '<div><h3>You can</h3><ul>' + judge.can.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul></div>' +
        '<div><h3>You must</h3><ul>' + judge.must.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul></div>' +
        '<div><h3>You cannot</h3><ul>' + judge.cannot.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul></div>' +
      '</div>' +
    '</section>';
  }

  /* ---------------- render: licence id ---------------- */
  function renderLicence(id) {
    var judge = LIC.judge(id);
    lastVerdict = { licence: id, judge: judge };

    /* an id we do not know is not a licence with a custom grant: it is a typo or
       a name we have never seen. The verify ruling would claim GitHub failed to
       match something, which is only true on the repo path. Say what we know. */
    if (judge.family === "unknown") {
      var near = LIC.suggest ? LIC.suggest(id) : "";
      out.innerHTML =
        '<div class="ck-repo"><h2>' + esc(id) + '</h2>' +
          '<span class="ck-repo__full">licence id</span></div>' +
        '<div class="ck-warn"><strong>Not a licence we recognise.</strong> ' +
          'This tool answers from a map of ' + (LIC.ids ? LIC.ids().length : 139) +
          ' identifiers and the spellings people actually type, and refuses to guess. ' +
          (near
            ? 'Did you mean <button type="button" class="ck-suggest" data-lic="' + esc(near) + '">' + esc(near) + '</button>? '
            : 'Check the spelling, ') +
          'Or paste the repo instead, so we can read the LICENSE file GitHub found.</div>';
      out.hidden = false;
      var sug = out.querySelector(".ck-suggest");
      if (sug) sug.addEventListener("click", function () { input.value = sug.dataset.lic; run(sug.dataset.lic); });
      out.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    out.innerHTML =
      '<div class="ck-repo"><h2>' + esc(id) + '</h2>' +
        '<span class="ck-repo__full">licence id</span></div>' +
      '<p class="ck-meta">Family <b>' + esc(judge.family) + '</b> · group <b>' + esc(judge.groupLabel) + '</b></p>' +
      verdictHTML(judge) +
      '<div class="ck-actions">' +
        '<button class="btn" type="button" id="ckCopy">Copy verdict</button>' +
        '<a class="btn btn--ghost" href="../#f=group=' + judge.group + '">Browse ' + esc(judge.groupLabel) + ' tools</a>' +
      '</div>';
    wireCopy();
    out.hidden = false;
    out.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------------- render: repo ---------------- */
  function renderRepo(repo, data, found) {
    var spdx = found.id || "";
    var judge = LIC.judge(spdx || "unknown");
    var cat = byFull[repo.full.toLowerCase()];

    lastVerdict = { repo: repo.full, licence: spdx || "unknown", judge: judge, cat: cat };

    var meta = [];
    if (data.stargazers_count != null) meta.push('<b>' + stars(data.stargazers_count) + '</b> stars');
    if (data.pushed_at) meta.push('last push <b>' + esc(ago(data.pushed_at)) + '</b>');
    if (data.archived) meta.push('<b>archived</b>');
    if (spdx) meta.push('licence <b>' + esc(spdx) + '</b>');

    var notes = "";
    if (found.source === "text") {
      notes += '<p class="ck-note"><strong>GitHub could not name this licence.</strong> ' +
        'We read the LICENSE file and matched <b>' + esc(spdx) + '</b> from its text. ' +
        'A near-match is not a match — open the file and read the carve-outs before you charge money.</p>';
    }
    if (found.source === "none") {
      notes += '<p class="ck-note"><strong>No licence we can identify.</strong> ' +
        'GitHub found no standard licence, and the LICENSE file did not match one either. ' +
        'Without a grant, default copyright applies: you have no right to copy or ship it until the ' +
        'author gives you one in writing.</p>';
    }
    if (data.archived) {
      notes += '<p class="ck-note"><strong>This repo is archived.</strong> It still works, but it will not ' +
        'get security fixes. A dependency you cannot patch is a liability in a paid product.</p>';
    }
    /* the interesting case: catalogue says one licence, GitHub says another now */
    if (cat && spdx && found.source === "github" &&
        String(cat.license).toLowerCase() !== spdx.toLowerCase()) {
      notes += '<p class="ck-note"><strong>Licence changed since the catalogue audit.</strong> ' +
        'We recorded <b>' + esc(cat.license) + '</b> on ' + esc((window.INDIE_STACK_META || {}).generated || "audit day") +
        '; GitHub reports <b>' + esc(spdx) + '</b> now. Re-read the LICENSE file — re-licensing is exactly ' +
        'the event that breaks a launch.</p>';
    }

    var actions = '<div class="ck-actions">' +
      '<button class="btn" type="button" id="ckCopy">Copy verdict</button>';
    if (cat) {
      actions += '<a class="btn btn--ghost" href="../tool/' + encodeURIComponent(cat.id) + '/">Full tool page</a>' +
        '<button class="btn btn--ghost" type="button" id="ckStack">Add to stack</button>';
    } else {
      actions += '<a class="btn btn--ghost" href="../#f=q=' + encodeURIComponent(repo.name) + '">Look for it in the catalogue</a>';
    }
    actions += '</div>';

    out.innerHTML =
      '<div class="ck-repo"><h2>' + esc(repo.name) + '</h2>' +
        '<span class="ck-repo__full">' + esc(repo.full) + '</span></div>' +
      '<p class="ck-meta">' + (meta.length ? meta.join(" · ") : "no metadata") + '</p>' +
      verdictHTML(judge) +
      notes + actions;

    wireCopy();
    var stackBtn = document.getElementById("ckStack");
    if (stackBtn) stackBtn.addEventListener("click", function () { addToStack(cat); });
    out.hidden = false;
    out.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------------- stack ---------------- */
  function addToStack(cat) {
    if (!cat) return;
    var list;
    try { list = JSON.parse(localStorage.getItem("indie-stack-tools") || "[]"); } catch (e) { list = []; }
    if (!Array.isArray(list)) list = [];
    if (list.indexOf(cat.id) === -1) list.push(cat.id);
    try { localStorage.setItem("indie-stack-tools", JSON.stringify(list)); } catch (e) {}
    toast(cat.name + " added to your stack");
  }

  /* ---------------- copy ---------------- */
  function wireCopy() {
    var btn = document.getElementById("ckCopy");
    if (!btn) return;
    btn.addEventListener("click", function () {
      if (!lastVerdict) return;
      var j = lastVerdict.judge;
      var who = lastVerdict.repo ? lastVerdict.repo : lastVerdict.licence;
      var md = "## " + who + "\n\n**" + lastVerdict.licence + " — " + j.title + "**\n\n" + j.text + "\n\n" +
        "- Can: " + j.can.join("; ") + "\n" +
        "- Must: " + j.must.join("; ") + "\n" +
        "- Cannot: " + j.cannot.join("; ") + "\n\n" +
        "_Verdict from Indie Stack. Informational, not legal advice._\n";
      var done = function () { toast("Verdict copied"); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(md).then(done, done);
      } else {
        var ta = document.createElement("textarea");
        ta.value = md; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
        done();
      }
    });
  }

  /* ---------------- loading + errors ---------------- */
  function renderLoading(repo) {
    out.innerHTML = '<div class="ck-status"><span class="ck-spin" aria-hidden="true"></span>' +
      'Reading ' + esc(repo.full) + ' from the GitHub API…</div>';
    out.hidden = false;
  }

  function renderError(title, body) {
    out.innerHTML = '<div class="ck-warn"><strong>' + esc(title) + '</strong>' + body + '</div>';
    out.hidden = false;
  }

  /* ---------------- resolve a licence from a repo ----------------
     Three passes, cheapest first:
       1. GitHub's SPDX match (one request, already in hand)
       2. the name/key GitHub attached, read through the same alias table
       3. the LICENSE file itself, matched against licence text
     A repo with no licence at all ends at "none" — that is not "verify",
     that is "you have no grant". */
  function b64utf8(b64) {
    try {
      var bin = atob(String(b64 || "").replace(/\s/g, ""));
      return decodeURIComponent(Array.prototype.map.call(bin, function (c) {
        return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(""));
    } catch (e) { return ""; }
  }

  function resolveLicence(p, data) {
    var spdx = data.license && data.license.spdx_id ? data.license.spdx_id : "";
    if (spdx && spdx !== "NOASSERTION" && spdx !== "Other" && LIC.judge(spdx).family !== "unknown") {
      return Promise.resolve({ id: spdx, source: "github" });
    }

    /* GitHub sometimes attaches a name it cannot turn into an id */
    var label = [data.license && data.license.name, data.license && data.license.key]
      .filter(Boolean).join(" ");
    if (label) {
      var fromLabel = LIC.detect(label);
      if (fromLabel !== "unknown") return Promise.resolve({ id: fromLabel, source: "text" });
    }

    var url = "https://api.github.com/repos/" +
      encodeURIComponent(p.owner) + "/" + encodeURIComponent(p.name) + "/license";
    return fetch(url, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j) return { id: "", source: "none" };
        var text = b64utf8(j.content);
        var id = LIC.detect(text);
        if (id !== "unknown") return { id: id, source: "text" };
        var inner = j.license && j.license.spdx_id;
        if (inner && inner !== "NOASSERTION" && inner !== "Other") return { id: inner, source: "text" };
        return { id: "", source: "none" };
      })
      .catch(function () { return { id: "", source: "none" }; });
  }

  /* ---------------- one repo ---------------- */
  function fetchRepo(p) {
    var url = "https://api.github.com/repos/" +
      encodeURIComponent(p.owner) + "/" + encodeURIComponent(p.name);
    return fetch(url, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) {
        if (r.status === 404) return { error: "not found" };
        if (r.status === 403 || r.status === 429) return { error: "rate limit" };
        if (!r.ok) return { error: "HTTP " + r.status };
        return r.json();
      })
      .catch(function () { return { error: "network" }; });
  }

  function run(raw) {
    var p = parse(raw);
    if (!p) { input.focus(); return; }
    if (p.kind === "lic") { renderLicence(p.id); return; }

    renderLoading(p);
    fetchRepo(p).then(function (data) {
      if (!data.error) {
        return resolveLicence(p, data).then(function (found) { renderRepo(p, data, found); });
      }
      if (data.error === "not found") {
        renderError("Repo not found",
          "GitHub has no public repo at <b>" + esc(p.full) + "</b>. Check the spelling, or it may be private.");
      } else if (data.error === "rate limit") {
        renderError("GitHub rate limit reached",
          "The public API allows 60 lookups an hour per IP address, and this one is spent. " +
          "Wait a few minutes, or type the licence id directly — that needs no network.");
      } else {
        renderError("Could not reach GitHub",
          "The lookup failed (" + esc(data.error) + "). " +
          "Type the licence id instead and the answer is instant.");
      }
    });
  }

  /* ---------------- a whole stack ---------------- */
  var MAX_LIST = 20;

  function parseList(raw) {
    var seen = {}, items = [];
    String(raw || "").split(/[\n,;]+/).forEach(function (line) {
      var t = line.trim();
      if (!t) return;
      var p = parse(t);
      if (!p) return;
      var key = (p.kind === "repo" ? p.full : p.id).toLowerCase();
      if (seen[key]) return;
      seen[key] = 1;
      items.push(p);
    });
    return items;
  }

  function paintRow(i, lic, judge, err, cat, sub) {
    var subEl = document.getElementById("cklic" + i);
    var licEl = document.getElementById("cklic2" + i);
    var vEl = document.getElementById("ckv" + i);
    var aEl = document.getElementById("cka" + i);
    if (subEl && sub != null) subEl.textContent = sub;
    if (licEl) licEl.textContent = lic;
    if (vEl) {
      if (err) {
        vEl.textContent = err;
        vEl.className = "rowverdict is-err";
      } else {
        vEl.textContent = judge.short;
        vEl.className = "rowverdict is-" + judge.group;
      }
    }
    if (cat && aEl) aEl.href = "../tool/" + encodeURIComponent(cat.id) + "/";
  }

  function runList(raw) {
    var items = parseList(raw);
    if (!items.length) { listInput.focus(); return; }
    if (items.length > MAX_LIST) items = items.slice(0, MAX_LIST);

    var rows = items.map(function (p, i) {
      var label = p.kind === "repo" ? p.full : p.id;
      var sub = p.kind === "repo" ? "reading…" : "licence id";
      return '<tr id="ckr' + i + '">' +
        '<td><a id="cka' + i + '" href="' + (p.kind === "repo"
            ? esc("https://github.com/" + p.full) : "../") + '" target="_blank" rel="noopener">' +
          esc(label) + '</a><span class="lic" id="cklic' + i + '">' + esc(sub) + '</span></td>' +
        '<td><span class="lic" id="cklic2' + i + '">—</span></td>' +
        '<td><span class="rowverdict is-pending" id="ckv' + i + '">…</span></td>' +
      '</tr>';
    }).join("");

    out.innerHTML =
      '<div id="ckSum"></div>' +
      '<table class="ck-table"><thead><tr>' +
        '<th scope="col">Repository</th><th scope="col">Licence</th><th scope="col">Verdict</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="ck-actions">' +
        '<button class="btn" type="button" id="ckCopy">Copy notices</button>' +
        '<a class="btn btn--ghost" href="../">Open the catalogue</a>' +
      '</div>';
    out.hidden = false;

    var results = [];
    var chain = Promise.resolve();

    items.forEach(function (p, i) {
      chain = chain.then(function () {
        if (p.kind === "lic") {
          var j = LIC.judge(p.id);
          results.push({ p: p, judge: j, lic: p.id });
          paintRow(i, p.id, j, null, null, "licence id");
          return null;
        }
        return fetchRepo(p).then(function (data) {
          if (data.error) {
            results.push({ p: p, judge: null, error: data.error });
            paintRow(i, data.error, null, data.error, null, "");
            return;
          }
          var spdx = data.license && data.license.spdx_id;
          var known = spdx && spdx !== "NOASSERTION" && spdx !== "Other";
          var j = LIC.judge(known ? spdx : "unknown");
          var cat = byFull[p.full.toLowerCase()];
          results.push({ p: p, judge: j, lic: known ? spdx : "unknown", cat: cat, data: data });
          paintRow(i, known ? spdx : "no standard licence", j, null, cat,
            data.archived ? "archived" : stars(data.stargazers_count) + " stars");
        });
      });
    });

    chain.then(function () {
      renderSummary(results);
      wireCopyList(results);
    });
  }

  var GROUP_RANK = ["restrict", "verify", "copy", "notice", "safe"];
  var GROUP_TEXT = {
    restrict: { label: "Not clearable", tone: "restrict",
      text: "At least one item restricts commercial or managed-service use. Keep it internal, or replace it before you ship." },
    verify: { label: "Review needed", tone: "verify",
      text: "At least one licence could not be matched. Open those LICENSE files and read the grant before you charge money." },
    copy: { label: "Architecture rule applies", tone: "copy",
      text: "At least one copyleft dependency. Run it unmodified as a separate service, talk to it over HTTP, and never fork it into your app." },
    notice: { label: "Ship with notices", tone: "notice",
      text: "Apache-2.0 in the mix. Ship the LICENSE and NOTICE files and mark the files you changed. Nothing else is required." },
    safe: { label: "Clear to ship", tone: "safe",
      text: "Every licence here is permissive. Build a closed, paid product on this stack; keep the copyright notices and you are done." }
  };

  function renderSummary(results) {
    var counts = {}, errors = 0, resolved = 0;
    results.forEach(function (r) {
      if (!r.judge) { errors++; return; }
      resolved++;
      counts[r.judge.group] = (counts[r.judge.group] || 0) + 1;
    });

    var worst = null;
    for (var i = 0; i < GROUP_RANK.length; i++) {
      if (counts[GROUP_RANK[i]]) { worst = GROUP_RANK[i]; break; }
    }

    var pills = GROUP_RANK.slice().reverse().filter(function (g) { return counts[g]; })
      .map(function (g) {
        return '<span class="pill pill--' + g + '"><span class="pill__dot"></span>' +
          counts[g] + " " + LIC.GROUPS[g].label + '</span>';
      }).join("");

    var sum = document.getElementById("ckSum");
    if (!sum) return;

    if (!worst) {
      sum.innerHTML = '<div class="ck-warn"><strong>Nothing could be read.</strong>' +
        "GitHub returned no licence for any of these. Check the repo names, or wait out the hourly rate limit.</div>";
      return;
    }

    var g = GROUP_TEXT[worst];
    sum.innerHTML =
      '<section class="tp-verdict tone-' + g.tone + '" aria-labelledby="ckSumH">' +
        '<p class="tp-label">Stack verdict · ' + resolved + " of " + results.length + ' read</p>' +
        '<h2 id="ckSumH">' + esc(g.label) + '</h2>' +
        '<p class="tp-verdict__text">' + esc(g.text) + '</p>' +
        '<div class="ck-actions" style="margin:0 0 20px">' + pills + '</div>' +
      '</section>' +
      (errors
        ? '<p class="ck-note"><strong>' + errors + " could not be read.</strong> " +
          "Usually a typo in the repo name, a private repo, or the hourly anonymous rate limit. " +
          "Those rows are marked in red above.</p>"
        : "");

    out.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function wireCopyList(results) {
    var btn = document.getElementById("ckCopy");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var day = (window.INDIE_STACK_META || {}).generated || new Date().toISOString().slice(0, 10);
      var md = "# Third-party notices\n\n";
      md += "Generated from Indie Stack on " + day + ". Licences change between versions — re-check what you ship.\n\n";
      results.forEach(function (r) {
        if (!r.judge) return;
        var name = r.p.kind === "repo" ? r.p.full : r.p.id;
        var g = r.judge.group;
        var use = g === "copy" ? "Run as a separate service. Not linked into this product."
          : g === "restrict" ? "Used internally only. Not offered to third parties as a service."
          : g === "verify" ? "Use pending a manual read of the upstream LICENSE file."
          : "Included as a dependency.";
        md += "## " + name + "\n\n- Licence: " + r.lic + "\n- Use: " + use + "\n\n";
      });
      var done = function () { toast("Notices copied"); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(md).then(done, done);
      } else {
        var ta = document.createElement("textarea");
        ta.value = md; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch (e) {}
        document.body.removeChild(ta);
        done();
      }
    });
  }

  /* ---------------- mode switch ---------------- */
  function setMode(next) {
    mode = next;
    var isList = mode === "list";
    field.hidden = isList;
    listBox.hidden = !isList;
    hint.textContent = isList
      ? "One repo per line, up to " + MAX_LIST + ". GitHub allows 60 anonymous lookups an hour, so very long lists will hit the limit."
      : "Repo lookups read GitHub’s public API from your browser. A licence id is answered instantly and offline.";
    Array.prototype.forEach.call(document.querySelectorAll(".ck-mode button"), function (b) {
      var on = b.getAttribute("data-mode") === mode;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    out.hidden = true;
    (isList ? listInput : input).focus();
  }

  Array.prototype.forEach.call(document.querySelectorAll(".ck-mode button"), function (b) {
    b.addEventListener("click", function () { setMode(b.getAttribute("data-mode")); });
  });

  function syncListCount() {
    var n = parseList(listInput.value).length;
    listCount.textContent = n + (n === 1 ? " repo" : " repos") + (n > MAX_LIST ? " · first " + MAX_LIST + " checked" : "");
  }
  listInput.addEventListener("input", syncListCount);

  /* ---------------- wiring ---------------- */
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (mode === "list") runList(listInput.value);
    else run(input.value);
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-eg]"), function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-eg");
      if (mode === "list") {
        listInput.value = (listInput.value.trim() ? listInput.value.trim() + "\n" : "") + v;
        syncListCount();
        listInput.focus();
        return;
      }
      input.value = v;
      run(v);
    });
  });

  /* ?repo=owner/name  or  #repo=owner/name deep links */
  var qs = new URLSearchParams(location.search);
  var deep = qs.get("repo") || qs.get("q") || (location.hash.match(/repo=([^&]+)/) || [])[1];
  if (deep) {
    input.value = decodeURIComponent(deep);
    run(input.value);
  } else {
    input.focus();
  }
})();
