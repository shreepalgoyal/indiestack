# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary reader is a dev-tool builder, indie hacker, or SaaS founder who is **already mid-build** and is about to put a specific open-source repo into something they intend to charge for. They arrive with one `owner/repo` (or a short list) and one question — *can I ship this?* — and they want the decision before the next commit, not a lesson in copyright.

Confirmed by the surfaces that exist, not by interview: the checker takes one repo and returns one verdict; the drift detection exists because the failure case is shipping on a stale label; the notices export exists because the reader is at the point of packaging.

Two secondary audiences are supported by the same artifacts: the founder comparing options for one layer (auth, payments, analytics, agent tooling) via the catalogue, and the team evaluator who needs a `THIRD_PARTY_NOTICES.md` they can commit without reading eleven licence files.

*(Primary-user framing chosen on delegated authority — see "Inferred facts" below.)*

## Product Purpose

Indie Stack answers the licence question in one screen: what this repo lets you do, what it obliges you to keep, and whether it can go into a paid product. It exists because "open source" and "free to rebrand and sell" are different facts, and the gap between them is where launches break.

Success means the reader can act — include the repo, replace it, or go read one specific LICENSE file — without leaving the page and without asking a lawyer to interpret MIT.

## Positioning

The verification work, not the list.

The inventory of 112 repos could be copied in an afternoon. What cannot be copied cheaply is: a dated audit pass (2026-12-02) against the GitHub API for licence, stars, archive status and last push; hand-reading of every `NOASSERTION` LICENSE file and a composite label (`MIT + EE`) where GitHub could not classify; and one rule engine shared by the tool pages, the checker and the stack verdict so the three can never disagree. A neighbouring directory can match the rows; it cannot match the audit without doing the audit.

## Operating Context

- The reader usually has the candidate repo open in another tab, on a laptop mid-build, sometimes on a phone between commits.
- The recurring questions are short: *can I sell this?*, *is this safe to fork?*, *what goes in my notices file?*, *has this relicensed since I adopted it?*
- The app is used as a **link**: `#tool=owner-repo`, a filter view like "AGPL MCP servers that are still maintained", or a shared stack. Pages that only exist inside a modal cannot be sent.
- Freshness is a ritual, not a feature: monthly metadata refresh, periodic full re-audit, and re-audit when a project relicenses (HashiCorp, Elastic, MongoDB all did).
- The reader's work product is a `THIRD_PARTY_NOTICES.md` committed to their own repo.

## Capabilities and Constraints

Confirmed functionality:

- Catalogue of 112 entries across 43 categories, grouped by five commercial-safety families: 56 permissive, 19 Apache (notice), 17 custom (verify), 17 copyleft, 3 restricted.
- Search, sort, dismissible filters, deep-linkable filter state, mobile filter disclosure.
- Maintenance signal from real `pushed_at` dates: 3 archived, 5 stale past 12 months.
- Stack builder: per-item licence, combined verdict (*Clear to ship / Review needed / Architecture rule / Not clearable*), removal, and export as Markdown, shareable link, or JSON; notices export.
- 112 static per-tool pages with canonical URLs, sitemap, robots, structured data.
- Checker for `owner/repo`, GitHub URL, or SPDX id, including a whole-stack mode of up to 20 repos; licence-drift detection against the audited label.
- Light/dark following the OS, remembered choice.

Durable constraints (inferred as binding on delegated authority — the user did not confirm them):

- Static files, no build step, no backend, no signup; any folder host serves it.
- GitHub API is called from the reader's browser only; repo lookups never pass through a server.
- `catalog.json` is canonical; `app/data.js` and `catalog.csv` are generated from it.
- `app/licensing.js` is the single rule engine for tool pages, checker and stack verdict.

Open decisions, recorded rather than invented:

- **Commercial model.** Settled: free, no signup, no product ambition. It is a portfolio piece — the five playbook products in `09-productization-playbook.md` are analysis of the space, not a roadmap.
- **Domain.** `indiestack.pages.dev` is the committed origin (`app/config.js`). A custom domain is optional and would need `siteUrl` plus a rebuild with `--base`.
- **Audit cadence.** Monthly refresh is documented as the habit; whether it is enforced is undecided.

## Brand Commitments

- **Name:** Indie Stack, used consistently across the app, pages, and docs.
- **Voice:** second person, present tense, concrete; name the obligation, not the vibe — "Keep the copyright notice with copies of the code", not "respect the licence".
- **Stance:** never frames itself as legal advice, and never uses that as an escape hatch. It says what the licence does and tells the reader to verify the version they install.

## Evidence on Hand

- `catalog.json` / `catalog.csv` — 112 audited entries: licence, stars, commercial status, archived flag, last push, notes.
- `app/data.js` — generated mirror with audit date and method recorded in `INDIE_STACK_META`.
- Eleven markdown chapters (`00-licensing.md` … `10-app-building-blocks.md`), including the trap list (AGPL, NOASSERTION, BSL/SSPL/FSL) and the five monetization paths.
- 112 generated tool pages; `app/check/`; real verdict and notice copy.
- Scripts: `build-data.sh`, `build-pages.js`, `refresh-metadata.py`, `audit.sh`.

Absences future work must not fill in: no users, traffic figures, testimonials, case studies, pricing, or revenue. No claim that any listed project endorses or uses Indie Stack.

## Product Principles

1. **The audit is the product.** A list without a dated verification pass is a weaker, different thing; never present rows as verified once the pass is stale.
2. **Answer in the reader's units.** What they can ship, must keep, cannot do — a licence name alone is not an answer.
3. **One rule engine.** Tool page, checker, and stack verdict must never disagree; divergence is a bug of the highest severity.
4. **Freshness announces itself.** Stale, archived, or re-licensed data must say so rather than quietly mislead.
5. **State the obligation and stop.** No hedging, no "consult a lawyer" as the answer, no invented certainty where the licence is custom.

## Accessibility & Inclusion

- Keyboard-first by design: skip link to results, one tab stop per filter group with arrow-key navigation, `/` to search, `s` for the stack, `t` for theme, `Esc` to close overlays.
- Reduced-motion is respected; theme follows the OS with a remembered override.
- Text contrast and focus-ring requirements are specified in `DESIGN.md`; the README records Lighthouse 100 for accessibility, best practices and SEO in both themes.
