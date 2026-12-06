# Indie Stack

[![check](https://github.com/shreepalgoyal/indiestack/actions/workflows/check.yml/badge.svg)](https://github.com/shreepalgoyal/indiestack/actions/workflows/check.yml)

**Live: [indiestack.pages.dev](https://indiestack.pages.dev)** — a licence-audited catalogue of 112 open-source tools, and a checker that answers one question: *can you legally charge money for what you built with this?*

![The catalogue: 112 tools, filtered by commercial safety](docs/catalogue.png)

Every one of the **112 entries** was checked against the GitHub API for licence, stars, archive status and last push on **2026-12-02**. Where GitHub reported `NOASSERTION`, the LICENSE file was read by hand. Each repo carries a verdict — *ship it*, *keep the notices*, *run it as a service but don't fork it*, *read the grant*, or *don't resell it* — instead of a licence name with no consequence attached.

Licences are the whole game. Read [`00-licensing.md`](00-licensing.md) before you build anything commercial.

The checker takes a repo, a licence id, or a whole stack of up to 20 repos and returns the same verdict, live from the GitHub API. When GitHub cannot name the licence it reads the LICENSE text and matches it; when there is no licence at all it says so, rather than guessing.

![The checker: cal.com resolved live from GitHub](docs/checker.png)

## How it is built

No framework, no bundler, no dependencies — plain HTML, CSS and JavaScript served as static files. `catalog.json` is the only source of truth; the site, the CSV and all 112 pages are generated from it.

| Command | Output |
|---|---|
| `./scripts/build-data.sh` | `app/data.js`, `catalog.csv` |
| `node scripts/build-pages.js --base=https://…` | 112 tool pages, `sitemap.xml`, `robots.txt` |
| `cd app && python3 -m http.server 4321` | local preview |
| `npm run check` | integrity: links, ids, h1, alt, sitemap, licence consistency |
| `npm run check:build` | the same, plus "is the committed output still in sync with `catalog.json`" |
| `npm test` | 68 assertions on the licence engine: families, aliases, SPDX expressions, composites, text detection, typo recovery |
| `npm run verify` | what CI runs — tests plus the integrity check |

Pushing to `main` deploys to Cloudflare Pages. There is no build step on the host: `app/` is committed already generated.

Also in [`docs/`](docs): the index view and a generated tool page.

---

## The one thing to understand first

"Open source" does not mean "free to rebrand and sell." It means you get a specific set of permissions and a specific set of obligations.

| License | Can I sell a product built on it? | Do I have to publish my code? | Verdict for a paid SaaS |
|---|---|---|---|
| **MIT / ISC / BSD** | Yes | No (keep the notice) | ✅ Safe |
| **Apache-2.0** | Yes | No (keep notice + NOTICE file) | ✅ Safe, best for patent-sensitive |
| **MPL-2.0** | Yes | Only the files you modified | ✅ Safe if you don't touch their files |
| **LGPL** | Yes | Only changes to the library | ⚠️ Safe if dynamically linked |
| **GPL-3.0** | Yes | Yes, if you *distribute* | ⚠️ Avoid in shipped products |
| **AGPL-3.0** | Yes | Yes, even over the network | 🚫 Avoid modifying inside a SaaS |
| **BSL / SSPL / FSL / Elastic** | Restricted | Depends | 🚫 Not open source. Read the use grant. |
| **Custom / NOASSERTION** | Unknown | Unknown | 🚨 Read the LICENSE file yourself |

**The AGPL trap:** if you modify AGPL software and let users touch it over the network, you must publish your modified source. Plausible, Documenso, DocuSeal, Firecrawl, and Swetrix are AGPL. You can *run* them unmodified and talk to them as separate services. You cannot fork them into your SaaS and keep your changes closed.

**The NOASSERTION trap:** GitHub could not match a standard license. That does not mean "no license" — it usually means a custom or dual license. This is true for n8n (Sustainable Use License), Twenty, NocoDB, Chatwoot, Dub, Formbricks, Medusa, and PostHog. Each of these has a carve-out you must read.

---

## What's in here

| File | What it covers |
|---|---|
| `00-licensing.md` | **Start here.** The commercial rules, the traps, the compliance checklist |
| `01-discovery-directories.md` | Every directory, awesome-list, and launch board worth knowing |
| `02-saas-starters.md` | Boilerplates with auth, billing, multi-tenancy already wired |
| `03-ai-agents-mcp-skills.md` | Agent skills, MCP servers, agent frameworks, registries |
| `04-ui-brand-design.md` | Component systems, icons, fonts, design corpora, brand assets |
| `05-growth-launch-marketing.md` | Launch platforms, SEO, analytics, email, A/B testing |
| `06-backend-infra-ops.md` | Auth, database, payments, docs, support, CRM, workflow |
| `07-content-x-creator.md` | Writing, scheduling, repurposing, and audience tooling |
| `08-automation-scraping-data.md` | Scrapers, browsers, pipelines, data collection |
| `09-productization-playbook.md` | **The business part.** Five legal ways to monetize this |
| `10-app-building-blocks.md` | Auth, payments, search, storage, CMS, flags, forms, commerce — with verdicts |
| `catalog.csv` | Machine-readable mirror: name, category, url, license, stars, commercial status, archived, last push, notes |
| `catalog.json` | **Canonical source.** Same data, structured for the app and your own tooling |
| `DESIGN.md` | The design contract: tokens, type scale, spacing, motion, anti-slop rules |
| `app/` | The zero-dependency web app: catalogue, tool pages, checker, stack verdict, light/dark |
| `app/tool/` | 112 generated static tool pages — one per repo, each with its own URL and verdict |
| `app/check/` | The licence checker: any repo or SPDX id → the same verdict, no signup |
| `app/about/` | Who makes it, how it stays honest, what it is not |
| `app/method/` | The full chain from licence string to verdict, the five groups, the audit, the refusals |
| `app/config.js` | Site config: contact, analytics, email endpoint — edit before deploying |
| `app/site.js` | Config-driven identity, counts, analytics and the optional drift-alert form |
| `app/licensing.js` | The single rule engine behind the tool pages and the checker, so they cannot disagree |
| `scripts/build-data.sh` | Regenerate `app/data.js` + `catalog.csv` from `catalog.json` |
| `scripts/build-pages.js` | Generate the 112 tool pages, `robots.txt` and `sitemap.xml` from `app/data.js` |
| `scripts/refresh-metadata.py` | Refresh stars, archive flag and last-push date for all 112 entries via `gh` |
| `scripts/fetch-license-urls.py` | Store the exact LICENSE file URL per repo, so every tool page can link to the evidence |
| `LICENSE` / `LICENSE-DATA` | MIT for the code, CC BY 4.0 for the catalogue data |
| `scripts/audit.sh` | Re-check every repo's license and maintenance status against GitHub |

---

## The web app

`app/` is a static, no-build, no-dependency app. Open `app/index.html` directly, or serve it:

```bash
cd app && python3 -m http.server 4321
# http://localhost:4321
```

What it does:

- **Commercial-safety filters** — Permissive / Apache / Copyleft / Verify / Restricted, with live counts.
- **Search and sort** — full-text across repo, license and notes; sort by stars, recency, name, safety or category.
- **Two readings of the same list** — **Cards** for browsing, **Index** for comparing: one 39px row per tool with licence, verdict, stars and last update, sortable from the column headers. The choice persists and travels in the URL.
- **Command palette** — `⌘K` (or `Ctrl K`) opens one field over the whole product: type to jump to any of the 112 tools, apply a safety or category filter, or run an action (open the stack, copy notices, switch theme or layout). Arrow keys and `↵`; no mouse needed.
- **Maintenance signal** — real `pushed_at` dates for all 112 entries: archived flag, a "3mo ago" recency line, and a stale marker past 12 months. 3 archived, 6 stale.
- **Stack builder** — hit `+` on any card; the **Stack** button in the header counts what you picked and opens a drawer with each tool's licence, the combined verdict (*Clear to ship*, *Review needed*, *Architecture rule*, *Not clearable*), per-item removal, and export as Markdown, a shareable link, or JSON.
- **Starter recipes** — the empty drawer offers three one-click stacks that each land on a different verdict: *Launch a SaaS* (clears to ship), *Ship an AI feature* (architecture rule), *Measure usage yourself* (review needed). Load one, then swap tools in and out.
- **Collapsible filters on mobile** — under 900px the rail becomes a *Filters* card with an active count: tap to expand. Both chip rows wrap instead of scrolling sideways, the 43 categories preview the ten most-used, and *Show all* reveals the rest without ever hiding a category you already selected.
- **Dismissible filters** — every active filter (search, safety group, category, archived/stale) appears as a chip above the results; click it to drop just that one, or *Clear all*.
- **Deep links** — `#tool=owner-repo` opens a tool, `#stack=id1,id2` restores a shared stack, and the current filter view is in the URL too (`#f=cat=ui&group=safe&q=auth`), so "AGPL MCP servers that are still maintained" is a link you can send.
- **A real page per tool** — every repo has its own URL (`/tool/firecrawl-firecrawl/`) with the verdict, the *You can / You must / You cannot* split, the facts rail, and **safer alternatives in the same category**. Modals do not rank in search engines; these do.
- **The licence checker** (`/check/`) — paste `owner/repo`, a GitHub URL, or an SPDX id like `AGPL-3.0` and get the verdict in plain English. Repo lookups read GitHub's public API straight from your browser, so nothing passes through a server. Switch to **A whole stack** to paste up to 20 repos and get one combined verdict plus a per-row table.
- **Every licence, not just the easy ones** — 139 SPDX ids plus the spellings people actually type (`GPLv3`, `apache 2`, `BSD 3 clause`, `public domain`), SPDX expressions (`MIT OR Apache-2.0` takes the strictest branch), and a text matcher for repos GitHub labels `NOASSERTION`: it reads the LICENSE file and identifies the grant from its wording. A repo with no licence at all is reported as *no grant*, not as *verify*. Typos get a "did you mean" built from edit distance over the same map.
- **Notices export** — the stack drawer writes a `THIRD_PARTY_NOTICES.md` you can commit as-is: grouped by licence, with the source URL, how each tool is used (dependency, separate service, internal only) and the stack verdict.
- **Licence drift detection** — if a repo's current GitHub licence differs from the audited one, the checker says so instead of quietly showing the old label. Re-licensing is the event that breaks launches.
- **Light and dark themes** — follows the OS by default, remembers your choice.
- **Keyboard-first** — skip link to the results, one tab stop per filter group with arrow-key navigation, `/` to search, `⌘K` for the palette, `s` for your stack, `g` to switch cards/index, `t` to switch theme, `Esc` to close. Lighthouse scores 100 for accessibility, best practices and SEO in both themes.

After editing `catalog.json`, regenerate the app data and the static pages:

```bash
./scripts/build-data.sh
node scripts/build-pages.js --base=https://yourdomain.com
```

The second command writes `app/tool/<id>/index.html` for all 112 entries, plus
`app/robots.txt` and `app/sitemap.xml`. Pass `--base` only when you know the
origin — without it the sitemap is skipped rather than pointing at the wrong host.

---

## Top 25 by leverage

Ranked by "how much of a paid product this removes from your to-do list," not by stars.

1. **`shadcn-ui/ui`** — MIT, 129k★. You own the component code. The single best base for any paid UI product.
2. **`nextjs/saas-starter`** — MIT, 16k★. Vercel's own reference implementation. Best thing to learn SaaS structure from.
3. **`ixartz/SaaS-Boilerplate`** — MIT, 7.5k★. Multi-tenancy, RBAC, Clerk, i18n, Playwright. Most complete free starter.
4. **`boxyhq/saas-starter-kit`** — Apache-2.0, 5k★. The only major starter with SAML SSO. Sell to enterprise.
5. **`supabase/supabase`** — Apache-2.0, 115k★. Postgres + auth + storage + realtime. The default backend.
6. **`anthropics/skills`** — Custom license, 200k★. Anthropic's own skill library. *Read the license before reselling.*
7. **`obra/superpowers`** — MIT, 326k★. The highest-signal agent workflow repo on GitHub right now.
8. **`punkpeye/awesome-mcp-servers`** — MIT, 98k★. The canonical MCP index. Your map of the entire tool surface.
9. **`public-apis/public-apis`** — MIT, 501k★. 1,400+ free APIs. Raw material for any data product.
10. **`sindresorhus/awesome`** — CC0-1.0, 542k★. The list of lists. Every niche is already catalogued here.
11. **`lucide-icons/lucide`** — ISC, 26k★. Icons you can ship commercially with zero friction.
12. **`tabler/tabler-icons`** — MIT, 22k★. 6,000+ icons, one grid. Better for dense UIs.
13. **`magicuidesign/magicui`** — MIT, 23k★. Animated landing-page sections. The "premium feel" shortcut.
14. **`assistant-ui/assistant-ui`** — MIT, 13k★. Chat UI primitives for AI products.
15. **`vercel/ai`** — Apache-2.0, 28k★. The AI SDK. Streaming, tools, providers in one abstraction.
16. **`calcom/cal.com`** — MIT, 50k★. Scheduling. A whole product category you don't have to build.
17. **`documenso/documenso`** — AGPL-3.0, 16k★. DocuSign alternative. Run it, don't fork it.
18. **`novnc`-class self-hosted tools via `awesome-selfhosted`** — 340k★. The master index of "SaaS you can replace."
19. **`umami-software/umami`** — MIT, 40k★. Analytics you can self-host and embed.
20. **`plausible/analytics`** — AGPL-3.0, 30k★. Cleanest analytics dashboard in the category. AGPL — read `00`.
21. **`n8n-io/n8n`** — Sustainable Use License, 212k★. Workflow automation. **Not** MIT — read `00`.
22. **`firecrawl/firecrawl`** — AGPL-3.0, 210k★. Web-to-markdown for AI. Best-in-class, license-constrained.
23. **`browser-use/browser-use`** — MIT, 122k★. Agentic browser control. MIT means you can build a product on it.
24. **`medusajs/medusa`** — Custom, 37k★. Commerce backend. Check the license per-package.
25. **`resend/react-email`** — MIT, 20k★. Transactional email as React components. Instantly better onboarding emails.

---

## The five products hiding in this list

Detailed in `09-productization-playbook.md`. Short version:

1. **A verified directory** — curation + freshness + license grading. You cannot copyright facts, but you can own the verification work. This is the highest-margin, lowest-risk option.
2. **A wired-up boilerplate** — take MIT-only pieces and do the integration work nobody wants to do. Sell the wiring, not the code.
3. **A managed service** — host the AGPL/GPL tools your customers don't want to run. Running unmodified software and charging for hosting is always legal.
4. **A brand + template bundle** — design system, landing pages, email sequences, launch assets. Sell taste, not code.
5. **The SaaS itself** — the actual end state. Build on MIT/Apache only. Use AGPL tools as external services, never as forks.

---

## Publishing it

Live at **https://indiestack.pages.dev**. The GitHub repo is connected to the
Cloudflare Pages project, so **a push to `main` is the deploy** — no manual
upload, no CI file to maintain.

| Setting | Value |
|---|---|
| Project | `indiestack` |
| Repo | `shreepalgoyal/indiestack`, branch `main` |
| Build command | *(none — `app/` is committed already built)* |
| Output directory | `app` |

Because there is no build step, **generated files must be regenerated before
you push**. The deploy publishes whatever is in `app/`, so committing a change
to `catalog.json` without rebuilding `app/data.js` ships stale data:

```bash
# after editing catalog.json or scripts/
./scripts/build-data.sh
node scripts/build-pages.js --base=https://indiestack.pages.dev
git add -A && git commit -m "…" && git push      # deploys
```

Preview deployments are enabled: pushing any other branch, or opening a pull
request, produces its own `<hash>.indiestack.pages.dev` URL and a PR comment,
so you can check a change before it reaches production.

Anything else works too, since the output is plain static files:

```bash
cd app && python3 -m http.server 4321   # local
npx vercel --prod                        # or Vercel
```

### Before you go live

Edit `app/config.js` — it is the only file that needs your details:

| Field | What it does | Leave empty? |
|---|---|---|
| `siteUrl` | Canonical URLs and share links | No |
| `author` / `contact` | About page and the correction address | No |
| `analyticsDomain` | Loads Plausible for that domain | Yes — nothing loads |
| `emailEndpoint` | Any URL that accepts `POST {"email": "..."}` (Buttondown, Formspree, a Worker) | Yes — the capture form stays hidden instead of pretending to work |

Then commit and push. Check `/about/`, `/method/`, `/check/` and one `/tool/…/`
page in both themes on the preview URL before merging.

What the static output gives you that the single-page app could not: 116
indexable URLs, `SoftwareSourceCode` structured data per tool, canonical links,
Open Graph tags, and a `robots.txt` that points at the sitemap.

---

## How to keep this current

Refresh stars, archive status and last-push dates for every entry (uses your `gh` login, so 5,000 req/hour):

```bash
gh auth login
./scripts/refresh-metadata.py            # add --dry-run to preview
./scripts/build-data.sh
```

Refresh the exact LICENSE file links (needed once, and after adding entries):

```bash
./scripts/fetch-license-urls.py
```

Full licence re-audit, which also flags any repo whose licence changed:

```bash
GITHUB_TOKEN=ghp_xxx ./scripts/audit.sh   # token lifts the 60 req/hr limit
```

The script writes `audit-YYYY-MM-DD.csv` with the current license, stars, archive flag and last push for every entry. Any single repo can also be checked by hand:

```bash
gh api repos/OWNER/REPO --jq '{license: .license.spdx_id, stars: .stargazers_count, archived: .archived, pushed: .pushed_at}'
```

Re-run it monthly. Licenses change — projects relicense from MIT to BSL all the time (HashiCorp, Elastic, MongoDB all did). The version you audited is the version you can rely on; a `git pull` can silently change your obligations.
