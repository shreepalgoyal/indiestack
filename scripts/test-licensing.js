#!/usr/bin/env node
/* ============================================================
   Tests for app/licensing.js — the only component here with
   real logic, and the one a wrong answer would be expensive on.

     node scripts/test-licensing.js

   No framework. Each case is a claim about what the site would
   tell a reader, so the failure message says what was expected.
   ============================================================ */
"use strict";

const assert = require("node:assert");
const path = require("node:path");
const L = require(path.join(__dirname, "..", "app", "licensing.js"));

let pass = 0;
const failures = [];

function test(name, fn) {
  try {
    fn();
    pass++;
  } catch (e) {
    failures.push(name + "\n      " + (e.message || e));
  }
}

const family = (id) => L.familyOf(id);
const group = (id) => L.judge(id).group;

/* ---------- families: what the licence actually obliges ---------- */
const FAMILIES = [
  ["MIT", "permissive"],
  ["ISC", "permissive"],
  ["BSD-2-Clause", "permissive"],
  ["BSD-3-Clause", "permissive"],
  ["Unlicense", "permissive"],
  ["CC0-1.0", "permissive"],
  ["Apache-2.0", "notice"],
  ["MPL-2.0", "weak"],
  ["LGPL-3.0", "weak"],
  ["EUPL-1.2", "strong"],
  ["GPL-3.0", "strong"],
  ["AGPL-3.0", "strong"],
  ["CC-BY-SA-3.0", "strong"],
  ["BUSL-1.1", "source"],
  ["SSPL-1.0", "source"],
  ["Elastic-2.0", "source"],
  ["", "unknown"],
  ["NOASSERTION", "unknown"],
  ["Something Bespoke", "unknown"],
];
for (const [id, want] of FAMILIES) {
  test("family " + (id || "(empty)") + " -> " + want, () => {
    assert.strictEqual(family(id), want);
  });
}

/* ---------- the spellings people actually type ---------- */
const ALIASES = [
  ["apache 2", "notice"],
  ["GPLv3", "strong"],
  ["gpl v3", "strong"],
  ["BSD 3 clause", "permissive"],
  ["bsd-3", "permissive"],
  ["public domain", "permissive"],
  ["wtfpl", "permissive"],
  ["cc by sa", "strong"],
  ["cc0", "permissive"],
  ["sustainable use", "source"],
  ["BUSL", "source"],
  ["moziLla", "weak"],
];
for (const [id, want] of ALIASES) {
  test('alias "' + id + '" -> ' + want, () => {
    assert.strictEqual(family(id), want);
  });
}

/* ---------- SPDX expressions: the strictest branch decides ---------- */
test("MIT OR Apache-2.0 takes the notice branch", () => {
  assert.strictEqual(family("MIT OR Apache-2.0"), "notice");
});
test("MIT AND GPL-3.0 is copyleft", () => {
  assert.strictEqual(family("MIT AND GPL-3.0"), "strong");
});
test("GPL-3.0 WITH Classpath-exception stays copyleft", () => {
  assert.strictEqual(family("GPL-3.0 WITH Classpath-exception-2.0"), "strong");
});

/* ---------- composites must not be rounded up to their friendly half ---------- */
for (const id of ["MIT core", "AGPL core", "MIT + EE", "Apache-2.0 + EE", "MIT (core) + Enterprise"]) {
  test('composite "' + id + '" is not resolved to a known licence', () => {
    assert.strictEqual(family(id), "unknown", "must stay unknown, not " + family(id));
  });
}

/* ---------- group mapping: the commercial verdict ---------- */
const GROUPS = [
  ["MIT", "safe"],
  ["Apache-2.0", "notice"],
  ["AGPL-3.0", "copy"],
  ["LGPL-3.0", "copy"],
  ["EUPL-1.2", "copy"],
  ["BUSL-1.1", "restrict"],
  ["MIT core", "verify"],
];
for (const [id, want] of GROUPS) {
  test("group " + id + " -> " + want, () => {
    assert.strictEqual(group(id), want);
  });
}

/* ---------- content licences get content advice, not software advice ---------- */
test("CC-BY-SA is share-alike on the text, not an architecture rule", () => {
  const r = L.judge("CC-BY-SA-3.0");
  assert.match(r.title, /share-alike/i);
  assert.doesNotMatch(r.text, /separate service/i);
});
test("CC-BY asks for attribution", () => {
  assert.match(L.judge("CC-BY-4.0").title, /attribution/i);
});
test("CC0 asks for nothing", () => {
  assert.match(L.judge("CC0-1.0").title, /no conditions/i);
});
test("software copyleft still gets the architecture rule", () => {
  assert.match(L.judge("AGPL-3.0").title, /architecture/i);
});

/* ---------- LICENSE text detection, for when GitHub gives up ---------- */
const TEXTS = [
  ["MIT", "Permission is hereby granted, free of charge, to any person obtaining a copy of this software"],
  ["AGPL", "GNU AFFERO GENERAL PUBLIC LICENSE Version 3, 19 November 2007"],
  ["GPL", "GNU GENERAL PUBLIC LICENSE Version 2, June 1991"],
  ["BSD-3", "Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met. Neither the name of the copyright holder nor the names of its contributors may be used to endorse"],
  ["BUSL", "Business Source License 1.1"],
  ["Apache", "Apache License Version 2.0, January 2004"],
];
for (const [want, text] of TEXTS) {
  test("detect " + want + " from its text", () => {
    const got = L.detect(text);
    assert.ok(got, "nothing detected");
    assert.match(String(got), new RegExp(want, "i"), "detected " + got);
  });
}
test("detect refuses a bespoke grant", () => {
  /* "unknown" is the documented no-match sentinel, not a licence id */
  assert.strictEqual(L.detect("All rights reserved. Contact us for a licence."), "unknown");
  assert.strictEqual(L.detect(""), "unknown");
});

test("BSD-2 and BSD-3 are told apart by the endorsement clause", () => {
  const two = "Redistribution and use in source and binary forms, with or without modification, are permitted.";
  assert.strictEqual(L.detect(two), "BSD-2-Clause");
  assert.strictEqual(L.detect(two + " Neither the name of the author may be used to endorse."), "BSD-3-Clause");
});

/* ---------- typo recovery ---------- */
test('suggest("Apche-2.0") recovers Apache-2.0', () => {
  assert.strictEqual(L.suggest("Apche-2.0"), "Apache-2.0");
});
test('suggest("MIT") does not invent a correction', () => {
  const s = L.suggest("MIT");
  assert.ok(!s || s === "MIT", "got " + s);
});

/* ---------- coverage claim in the README ---------- */
test("the id table has at least 130 licences", () => {
  assert.ok(L.ids().length >= 130, "only " + L.ids().length);
});
for (const id of ["MIT", "Apache-2.0", "AGPL-3.0", "BUSL-1.1", "EUPL-1.2", "CC-BY-SA-4.0", "OFL-1.1"]) {
  test("table includes " + id, () => {
    assert.ok(L.ids().indexOf(id) !== -1, id + " missing from ids()");
  });
}

/* ---------- report ---------- */
if (failures.length) {
  console.log("\n" + failures.map((f) => "  FAIL  " + f).join("\n") + "\n");
  console.log(pass + " passed, " + failures.length + " failed");
  process.exit(1);
}
console.log(pass + " passed, 0 failed");
