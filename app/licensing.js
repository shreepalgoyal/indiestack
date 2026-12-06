/* ============================================================
   Indie Stack — licence logic
   One place that turns an SPDX id into a verdict. Used by the
   in-browser checker and by scripts/build-pages.js, so a tool
   page and the checker can never disagree.
   ============================================================ */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LICENSING = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {

  var GROUPS = {
    safe:     { label: "Permissive",  order: 0, tone: "safe" },
    notice:   { label: "Apache",      order: 1, tone: "notice" },
    copy:     { label: "Copyleft",    order: 2, tone: "copy" },
    verify:   { label: "Verify",      order: 3, tone: "verify" },
    restrict: { label: "Restricted",  order: 4, tone: "restrict" }
  };

  /* group -> what the licence actually lets you do */
  var RULING = {
    safe: {
      title: "Safe to ship",
      short: "Ship it",
      text: "Permissive licence. Use it in a closed, paid product at any price. Keep the copyright notice with copies of the code.",
      can: ["Ship it inside a paid, closed-source product", "Modify it however you need", "Sell your own product that depends on it"],
      must: ["Keep the copyright notice and licence text with copies of the code"],
      cannot: ["Use the project's name or logo as your own brand"]
    },
    notice: {
      title: "Safe to ship — keep notices",
      short: "Ship with notices",
      text: "Apache-2.0. Commercially safe, with two obligations: preserve the NOTICE file and mark the files you changed.",
      can: ["Ship it inside a paid, closed-source product", "Modify it and keep your changes private"],
      must: ["Keep the LICENSE file", "Preserve any NOTICE file", "State that you changed the files you changed"],
      cannot: ["Use the project's trademarks", "Claim it is your original work"]
    },
    copy: {
      title: "Architecture rule",
      short: "Run it, don't fork it",
      text: "Copyleft. Run it unmodified as a separate service and talk to it over HTTP. Forking it into your product would oblige you to publish your source.",
      can: ["Run it unmodified as a separate service", "Charge money for access to it", "Modify it if you publish the modified source"],
      must: ["Publish the source of anything you distribute that includes it", "For AGPL: offer that source to network users too"],
      cannot: ["Copy or link it into a closed-source product", "Keep modifications private when you distribute"]
    },
    verify: {
      title: "Read the license first",
      short: "Read the grant",
      text: "GitHub could not match a standard licence. That usually means a custom or dual licence with a carve-out. Open the LICENSE file before you charge money.",
      can: ["Use it internally in most cases"],
      must: ["Read the actual grant, line by line", "Check whether the carve-out covers your business model"],
      cannot: ["Assume it is free to use commercially", "Assume the GitHub label is the whole licence"]
    },
    restrict: {
      title: "Restricted — not open source",
      short: "Read the grant",
      text: "This licence limits commercial or managed-service use. Using it internally is usually fine; reselling it as a service is not.",
      can: ["Use it internally", "Self-host it for your own business in many cases"],
      must: ["Read the use grant and the change date", "Check the revenue or user limits if there are any"],
      cannot: ["Offer it to others as a hosted or managed service", "Rebrand and resell it"]
    }
  };

  /* SPDX id -> family, plus the spellings people actually type. Anything not
     listed resolves to "unknown" on purpose: guessing a licence is the one
     mistake this product cannot make. */
  var FAMILY = {};
  var CANON = {};
  function add(family, ids) {
    ids.forEach(function (id) {
      FAMILY[id.toLowerCase()] = family;
      CANON[id.toLowerCase()] = id;
    });
  }

  add("permissive", [
    /* MIT family */
    "MIT", "MIT-0", "MIT-advertising", "MIT-CMU", "MIT-enna", "MIT-feh",
    "MIT-Modern-Variant", "MIT-open-group", "X11", "X11-distribute-modifications-variant",
    "Xnet", "Expat",
    /* BSD family */
    "BSD-2-Clause", "BSD-2-Clause-Patent", "BSD-2-Clause-Views",
    "BSD-3-Clause", "BSD-3-Clause-Clear", "BSD-3-Clause-Modification", "BSD-4-Clause",
    "0BSD", "ISC", "ISC-Veillard",
    /* public-domain-ish */
    "Unlicense", "CC0-1.0", "CC-BY-3.0", "CC-BY-4.0",
    /* compression / small utilities */
    "Zlib", "zlib-acknowledgement", "libpng", "libpng-2.0", "bzip2-1.0.6",
    "WTFPL", "curl", "JSON", "HPND", "PostgreSQL", "TCL",
    /* permissive corporate / academic */
    "BlueOak-1.0.0", "UPL-1.0", "NCSA", "Python-2.0", "PSF-2.0", "BSL-1.0",
    "AFL-3.0", "APL-1.0", "Apache-1.1", "Artistic-2.0", "MS-PL", "SGI-B-2.0",
    "OLDAP-2.8", "W3C", "OpenSSL", "PHP-3.01", "Ruby", "Unicode-3.0",
    "Unicode-DFS-2016", "Unicode-DFS-2015", "W3C-20150513", "Beerware",
    "OFL-1.1", "OFL-1.1-no-RFN", "OFL-1.1-RFN", "Zed"
  ]);
  add("notice", [
    "Apache-2.0", "Apache-2.0-only", "Apache-2.0-or-later", "ECL-2.0", "LLVM"
  ]);
  add("weak", [
    "MPL-1.0", "MPL-1.1", "MPL-2.0", "MPL-2.0-no-copyleft-exception",
    "EPL-1.0", "EPL-2.0", "CDDL-1.0", "CDDL-1.1", "CPL-1.0", "IPL-1.0",
    "LGPL-2.0", "LGPL-2.0-only", "LGPL-2.0-or-later",
    "LGPL-2.1", "LGPL-2.1-only", "LGPL-2.1-or-later",
    "LGPL-3.0", "LGPL-3.0-only", "LGPL-3.0-or-later",
    "OSL-3.0", "MS-RL", "LPPL-1.3c", "APSL-2.0", "CeCILL-C", "CPAL-1.0"
  ]);
  add("strong", [
    "GPL-1.0", "GPL-1.0-only", "GPL-1.0-or-later",
    "GPL-2.0", "GPL-2.0-only", "GPL-2.0-or-later",
    "GPL-3.0", "GPL-3.0-only", "GPL-3.0-or-later",
    "AGPL-1.0", "AGPL-3.0", "AGPL-3.0-only", "AGPL-3.0-or-later",
    "CC-BY-SA-2.0", "CC-BY-SA-3.0", "CC-BY-SA-4.0",
    "ODbL-1.0", "EUPL-1.1", "EUPL-1.2", "CeCILL-2.1", "GFDL-1.2", "GFDL-1.3",
    "Sleepycat"
  ]);
  add("source", [
    /* source-available: free to read and modify, not free to compete with */
    "BUSL-1.1", "BSL-1.1", "Elastic-2.0", "FSL-1.1", "FSL-1.1-ALv2",
    "SSPL-1.0", "Confluent-Community-2.0", "Redis-Source-Available-2.0",
    "PolyForm-Noncommercial-1.0.0", "PolyForm-Small-Business-1.0.0",
    "PolyForm-Free-Trial-1.0.0", "PolyForm-Shield-1.0.0", "PolyForm-Strict-1.0.0",
    "PolyForm-Internal-Use-1.0.0", "Commons-Clause",
    "CC-BY-NC-2.0", "CC-BY-NC-3.0", "CC-BY-NC-4.0", "CC-BY-NC-SA-4.0",
    "CC-BY-NC-ND-4.0", "CC-BY-ND-4.0",
    "n8n-sustainable-use", "Remotion-License"
  ]);

  /* free-text -> SPDX id. A licence checker that only accepts perfect SPDX
     spelling is a spelling test, not a tool. */
  var ALIAS = {
    "apache": "apache-2.0", "apache 2": "apache-2.0", "apache2": "apache-2.0",
    "apache-2": "apache-2.0", "apache 2.0": "apache-2.0", "asl": "apache-2.0",
    "asl 2.0": "apache-2.0", "apache license 2.0": "apache-2.0",
    "apache licence 2.0": "apache-2.0",
    "expat": "mit",
    "gpl": "gpl-3.0", "gnu gpl": "gpl-3.0", "gplv2": "gpl-2.0", "gpl2": "gpl-2.0",
    "gpl 2": "gpl-2.0", "gpl-2": "gpl-2.0", "gpl 2.0": "gpl-2.0", "gnu gpl v2": "gpl-2.0",
    "gplv3": "gpl-3.0", "gpl3": "gpl-3.0", "gpl 3": "gpl-3.0", "gpl-3": "gpl-3.0",
    "gnu gpl v3": "gpl-3.0",
    "agpl": "agpl-3.0", "agplv3": "agpl-3.0", "agpl3": "agpl-3.0",
    "agpl 3": "agpl-3.0", "agpl-3": "agpl-3.0", "gnu agpl v3": "agpl-3.0",
    "lgpl": "lgpl-3.0", "lgplv3": "lgpl-3.0", "lgpl3": "lgpl-3.0",
    "lgpl 2.1": "lgpl-2.1", "lgplv2.1": "lgpl-2.1",
    "bsd": "bsd-3-clause", "bsd 2": "bsd-2-clause", "bsd2": "bsd-2-clause",
    "bsd-2": "bsd-2-clause", "2-clause": "bsd-2-clause", "simplified bsd": "bsd-2-clause",
    "freebsd": "bsd-2-clause",
    "bsd 3": "bsd-3-clause", "bsd3": "bsd-3-clause", "bsd-3": "bsd-3-clause",
    "3-clause": "bsd-3-clause", "new bsd": "bsd-3-clause", "modified bsd": "bsd-3-clause",
    "mpl": "mpl-2.0", "mpl2": "mpl-2.0", "mpl 2.0": "mpl-2.0", "mozilla": "mpl-2.0",
    "epl": "epl-2.0", "cddl": "cddl-1.0", "osl": "osl-3.0",
    "cc0": "cc0-1.0", "cc-0": "cc0-1.0", "cc zero": "cc0-1.0", "public domain": "cc0-1.0",
    "isc license": "isc", "zlib license": "zlib",
    "sspl": "sspl-1.0", "server side public license": "sspl-1.0",
    "mongodb sspl": "sspl-1.0",
    "bsl": "busl-1.1", "busl": "busl-1.1", "business source": "busl-1.1",
    "business source license": "busl-1.1",
    "elastic": "elastic-2.0", "elastic license": "elastic-2.0", "elv2": "elastic-2.0",
    "fsl": "fsl-1.1", "functional source license": "fsl-1.1",
    "eupl": "eupl-1.2", "artistic": "artistic-2.0", "boost": "bsl-1.0",
    "cc-by": "cc-by-4.0", "cc by": "cc-by-4.0",
    "cc-by-sa": "cc-by-sa-4.0", "cc by sa": "cc-by-sa-4.0",
    "cc-by-nc": "cc-by-nc-4.0", "cc by nc": "cc-by-nc-4.0",
    "cc-by-nd": "cc-by-nd-4.0",
    "psf": "psf-2.0", "python": "psf-2.0", "postgres": "postgresql",
    "odbl": "odbl-1.0", "open database license": "odbl-1.0",
    "ms-pl": "ms-pl", "mspl": "ms-pl", "afl": "afl-3.0",
    "sustainable use": "n8n-sustainable-use",
    "sustainable use license": "n8n-sustainable-use",
    "remotion": "remotion-license", "remotion license": "remotion-license",
    "polyform": "polyform-noncommercial-1.0.0",
    "polyform noncommercial": "polyform-noncommercial-1.0.0",
    "commons clause": "commons-clause"
  };

  var FAMILY_TO_GROUP = {
    permissive: "safe",
    notice: "notice",
    weak: "copy",
    strong: "copy",
    source: "restrict",
    unknown: "verify"
  };

  var STRICTNESS = { unknown: 5, source: 4, strong: 3, weak: 2, notice: 1, permissive: 0 };

  function normalize(id) {
    return String(id == null ? "" : id).trim().toLowerCase();
  }

  function tidy(id) {
    return normalize(id).replace(/[()]/g, " ").replace(/\s+/g, " ").trim();
  }

  /* one key -> a family, trying the alias table before the SPDX table */
  function resolve(key) {
    if (FAMILY[key]) return FAMILY[key];
    if (ALIAS[key]) return FAMILY[ALIAS[key]];

    /* "the MIT License", "GPL version 3", "Apache 2" */
    var k = key.replace(/^the\s+/, "")
               .replace(/\s+(license|licence)$/, "")
               .replace(/\s+version\s+/g, " ")
               .replace(/\s+v(?=\d)/g, " ");
    if (k !== key) {
      if (FAMILY[k]) return FAMILY[k];
      if (ALIAS[k]) return FAMILY[ALIAS[k]];
    }

    var dashed = k.replace(/\s+/g, "-");
    if (FAMILY[dashed]) return FAMILY[dashed];
    if (ALIAS[dashed]) return FAMILY[ALIAS[dashed]];

    /* SPDX exception syntax we have not listed: "GPL-3.0-with-autoconf-exception".
       A space-separated composite ("MIT core", "AGPL core", "MIT + EE") is not a
       licence id — those are dual/custom grants and must stay unknown. */
    var keys = Object.keys(FAMILY);
    for (var i = 0; i < keys.length; i++) {
      if (key.indexOf(keys[i]) === 0 && /^[-+]/.test(key.slice(keys[i].length))) {
        return FAMILY[keys[i]];
      }
    }
    return "unknown";
  }

  function familyOf(id) {
    var key = tidy(id);
    if (!key || key === "noassertion" || key === "other" || key === "unknown") return "unknown";

    /* SPDX expressions: "MIT OR Apache-2.0", "MIT AND Apache-2.0". The strictest
       branch decides what you can promise. */
    if (/\s+(or|and)\s+/.test(key)) {
      var parts = key.split(/\s+(?:or|and)\s+/);
      return parts.map(familyOf).sort(function (a, b) { return STRICTNESS[b] - STRICTNESS[a]; })[0];
    }
    if (/\s+with\s+/.test(key)) key = key.split(/\s+with\s+/)[0];
    key = key.replace(/\++$/, "");
    return resolve(key);
  }

  function ids() {
    return Object.keys(CANON).map(function (k) { return CANON[k]; })
      .sort(function (a, b) { return a.toLowerCase().localeCompare(b.toLowerCase()); });
  }


  /* ---- text detection ----------------------------------------------------
     GitHub's licence API only matches the licences it knows. Plenty of repos
     ship a real licence under a name it cannot place, and a few ship a custom
     grant. This reads the LICENSE file itself and returns the closest SPDX id,
     or "unknown" when the text is genuinely bespoke. Ordered most specific
     first: "Affero" before "General Public", "Lesser" before "General". */
  function detect(text) {
    var t = String(text || "").replace(/\s+/g, " ").toLowerCase();
    if (!t) return "unknown";
    var has = function (re) { return re.test(t); };

    if (has(/affero general public licen[cs]e/)) return "AGPL-3.0";
    if (has(/lesser general public licen[cs]e/)) return "LGPL-3.0";
    if (has(/gnu general public licen[cs]e/)) {
      return /version 2/.test(t) && !/version 3/.test(t) ? "GPL-2.0" : "GPL-3.0";
    }
    if (has(/gnu free documentation licen[cs]e/)) return "GFDL-1.3";
    if (has(/mozilla public licen[cs]e/)) return "MPL-2.0";
    if (has(/eclipse public licen[cs]e/)) return "EPL-2.0";
    if (has(/business source licen[cs]e/)) return "BUSL-1.1";
    if (has(/server side public licen[cs]e/)) return "SSPL-1.0";
    if (has(/elastic licen[cs]e/)) return "Elastic-2.0";
    if (has(/functional source licen[cs]e/)) return "FSL-1.1";
    if (has(/sustainable use licen[cs]e/)) return "n8n-sustainable-use";
    if (has(/remotion licen[cs]e/)) return "Remotion-License";
    if (has(/commons clause/)) return "Commons-Clause";
    if (has(/polyform/)) return "PolyForm-Noncommercial-1.0.0";
    if (has(/european union public licen[cs]e/)) return "EUPL-1.2";
    if (has(/apache licen[cs]e/)) return "Apache-2.0";
    if (has(/cc0 1\.0 universal|creative commons zero/)) return "CC0-1.0";
    if (has(/attribution-noncommercial/)) return "CC-BY-NC-4.0";
    if (has(/attribution-sharealike/)) return "CC-BY-SA-4.0";
    if (has(/creative commons attribution/)) return "CC-BY-4.0";
    if (has(/sil open font licen[cs]e/)) return "OFL-1.1";
    if (has(/do what the fuck you want/)) return "WTFPL";
    if (has(/free and unencumbered software released into the public domain/)) return "Unlicense";
    if (has(/permission to use, copy, modify, and(\/or)? distribute this software/)) return "ISC";
    if (has(/redistribution and use in source and binary forms/)) {
      return /neither the name/.test(t) ? "BSD-3-Clause" : "BSD-2-Clause";
    }
    if (has(/permission is hereby granted, free of charge/)) return "MIT";
    if (has(/postgresql licen[cs]e/)) return "PostgreSQL";
    if (has(/python software foundation licen[cs]e/)) return "PSF-2.0";
    if (has(/boost software licen[cs]e/)) return "BSL-1.0";
    if (has(/artistic licen[cs]e/)) return "Artistic-2.0";
    if (has(/open database licen[cs]e/)) return "ODbL-1.0";
    if (has(/zlib licen[cs]e|altered source versions must be plainly marked/)) return "Zlib";
    return "unknown";
  }


  /* "Apache 2.0" resolves through the alias table, but "Apche-2.0" does not.
     Rather than a dead end, offer the nearest id we know. Edit distance over
     139 keys is free. */
  function distance(a, b) {
    var m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(
          prev[j] + 1,
          cur[j - 1] + 1,
          prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)
        );
      }
      prev = cur.slice();
    }
    return prev[n];
  }

  function suggest(id) {
    var q = normalize(id).replace(/[^a-z0-9.+-]/g, "");
    if (q.length < 3) return "";
    var best = "", bestScore = 0;
    Object.keys(FAMILY).forEach(function (k) {
      var d = distance(q, k);
      var score = 1 - d / Math.max(q.length, k.length);
      if (score > bestScore) { bestScore = score; best = CANON[k] || k; }
    });
    return bestScore >= 0.66 ? best : "";
  }


  /* the ruling for an audited group. A tool page uses this, not the licence
     string: the catalogue's hand audit decides the bucket, the licence only
     decides which obligations are listed. The checker, which has no audit,
     judges the string. */
  function ruling(group) {
    var key = RULING[group] ? group : "verify";
    var r = RULING[key];
    return {
      group: key,
      tone: GROUPS[key].tone,
      title: r.title,
      short: r.short,
      text: r.text,
      can: r.can.slice(),
      must: r.must.slice(),
      cannot: r.cannot.slice()
    };
  }

  /* CC licences are content licences: the obligations attach to the text, not
     to the code a catalogue entry links to, so "run it as a service" is the
     wrong instruction for a page of links. */
  var CONTENT_RULING = {
    safe: {
      tone: "safe", title: "Attribution only", short: "Credit the authors",
      text: "A Creative Commons content licence, not a software licence. Use the list as research, link to it, quote from it — just credit the authors and say whether you changed it.",
      can: ["Read it and use it as research", "Link to it from a paid product", "Quote from it with credit"],
      must: ["Credit the authors and link the licence if you republish it", "Say whether you changed it"],
      cannot: ["Sell a modified copy under a closed licence", "Use their name to endorse your product"]
    },
    pd: {
      tone: "safe", title: "No conditions", short: "Use it freely",
      text: "A public-domain dedication (CC0). There is nothing to comply with: no attribution, no share-alike.",
      can: ["Use it for anything, commercial or not", "Republish or remix it without credit"],
      must: ["Nothing"],
      cannot: ["Use the authors' names to endorse your product"]
    },
    copy: {
      tone: "copy", title: "Share-alike on the text", short: "Credit it, share any copy",
      text: "This is a curated list, not software. You can read it, quote from it and link to it freely; a modified copy you republish has to carry the same licence.",
      can: ["Read it and use it as research", "Link to it from a paid product", "Quote from it with credit"],
      must: ["Credit the authors and link the licence if you republish it", "Licence any modified copy under the same terms"],
      cannot: ["Republish a modified copy under a closed licence"]
    }
  };

  function isContent(id) {
    return /^(?:cc0|cc[- ]by|creative commons)/i.test(String(id == null ? "" : id).trim());
  }

  function contentRuling(group, id) {
    var k = String(id == null ? "" : id).trim();
    if (/^cc0/i.test(k)) return CONTENT_RULING.pd;
    return CONTENT_RULING[group] || RULING[group];
  }

  function judge(id) {
    var family = familyOf(id);
    var group = FAMILY_TO_GROUP[family] || "verify";
    var r = isContent(id) ? contentRuling(group, id) : RULING[group];
    return {
      id: String(id == null ? "" : id),
      family: family,
      group: group,
      groupLabel: GROUPS[group].label,
      tone: GROUPS[group].tone,
      title: r.title,
      short: r.short,
      text: r.text,
      can: r.can.slice(),
      must: r.must.slice(),
      cannot: r.cannot.slice()
    };
  }

  return {
    GROUPS: GROUPS,
    RULING: RULING,
    familyOf: familyOf,
    isContent: isContent,
    contentRuling: contentRuling,
    judge: judge,
    ids: ids,
    detect: detect,
    suggest: suggest,
    ruling: ruling
  };
});
