# 10 — App building blocks

The pieces you bolt onto a starter: auth, payments, search, storage, CMS, flags, forms, maps, commerce, support. This is the layer where "just use the open-source one" turns into a licence problem, so every entry carries a verdict, not just a link.

Verified against the GitHub API on **2026-12-02**. Where GitHub reported `NOASSERTION`, the repository's LICENSE file was read directly and the entry shows a composite label such as `MIT + EE`.

Read `00-licensing.md` first. The short version: permissive licences let you build a closed product, AGPL/GPL let you run the tool as a separate service but not absorb it into your codebase, and `restricted` means the licence is not open source at all.

---

## Auth and identity

| Repo | License | ★ | Verdict |
|---|---|---|---|
| `better-auth/better-auth` | MIT | 24k | **Default for new TypeScript projects.** Framework-agnostic, sessions, passkeys, orgs. |
| `nextauthjs/next-auth` | ISC | 28k | Still fine, but you're maintaining a v4→v5 migration eventually. |
| `supertokens/supertokens-core` | Apache-2.0 + EE | 15k | Sessions, MFA, SSO, passwordless. **The `ee/` folder is separately licensed** — self-host the core, don't ship the enterprise code. |
| `boxyhq/jackson` | Apache-2.0 | — | SAML/OIDC bridge. The cheap path to selling to companies that demand SSO. |

**Rule:** auth is the one block you should not rewrite. Pick better-auth for greenfield, Supabase Auth if you already run Supabase, and add Jackson the day a customer asks for SAML.

---

## Payments and billing

| Repo | License | ★ | Verdict |
|---|---|---|---|
| `stripe/stripe-node` | MIT | 4.6k | The SDK is MIT. You still pay Stripe's processing fee — that's the real cost, not the licence. |
| `juspay/hyperswitch` | Apache-2.0 | 46k | Open payments switch: route across PSPs, retry failed charges, fall back when a provider is down. Genuine leverage once you have volume. Keep the NOTICE file. |
| `polarsource/polar` | Apache-2.0 | 11k | Merchant-of-record billing built for developers. Handles VAT/sales tax — the thing that quietly kills indie launches. |
| `stripe/stripe-node` alternatives | — | — | Lemon Squeezy and Paddle are hosted MoRs. Not open source, but they solve tax compliance for ~5% of revenue. |

**Rule:** start with Stripe direct. Add Polar or Paddle the moment you sell into the EU/UK and don't want to register for VAT. Add Hyperswitch only when a single PSP's failure rate is costing you real money.

---

## Search

| Repo | License | ★ | Verdict |
|---|---|---|---|
| `meilisearch/meilisearch` | MIT + BUSL-1.1 | 60k | Fast, typo-tolerant, great DX. **MIT core, but some enterprise features are BUSL-1.1** — check which build you deploy. |
| `typesense/typesense` | GPL-3.0 | 27k | Excellent, but **GPL-3.0**. Run it as a separate service behind HTTP; never link it into your binary. |
| `pgvector/pgvector` | PostgreSQL | — | If you already have Postgres and fewer than ~5M rows, you may not need a search engine at all. |

**Rule:** Postgres full-text first, `pgvector` when you need semantic search, Meilisearch when users complain about search quality. Skip Typesense unless you're comfortable with the GPL boundary.

---

## Storage and files

| Repo | License | ★ | Verdict |
|---|---|---|---|
| `minio/minio` | AGPL-3.0 | 61k | **Archived 2026-04 — do not build on it.** S3-compatible object storage, but the repo is frozen. |
| `garage` / `seaweedfs` | AGPL-3.0 / Apache-2.0 | — | The realistic forks to evaluate now that MinIO is archived. SeaweedFS is Apache-2.0 and the safer licence. |

**Rule:** use S3/R2 in production and stop thinking about it. Self-host object storage only when data residency or egress cost forces you to, and pick an actively maintained Apache-2.0 option.

---

## Content, CMS, and docs

| Repo | License | ★ | Verdict |
|---|---|---|---|
| `payloadcms/payload` | MIT | 46k | **Best MIT CMS right now.** Next.js-native, code-first config, real admin UI. |
| `strapi/strapi` | MIT + EE | 74k | MIT community edition; `ee/` is under a separate enterprise licence. Mature, plugin-heavy. |
| `facebook/docusaurus` | MIT | 67k | Static docs from Markdown. The default for product documentation and SEO-friendly content. |
| `TryGhost/Ghost` | MIT | — | Publishing and newsletters. MIT core; managed hosting is the paid part. |

**Rule:** Payload if your app already is Next.js. Strapi if you want a plugin ecosystem and a separate admin service. Docusaurus for docs, always.

---

## Commerce

| Repo | License | ★ | Verdict |
|---|---|---|---|
| `saleor/saleor` | BSD-3-Clause | 24k | Headless, GraphQL-first commerce. BSD is genuinely permissive — the friendliest licence in this table. |
| `vendure-ecommerce/vendure` | GPL-3.0 / commercial | 8.6k | **Dual-licensed.** GPLv3 by default, or buy the Vendure Commercial Licence. Decide before you build, not after. |
| `medusajs/medusa` | MIT | — | Already in `06`. The MIT default for JS commerce. |

**Rule:** Medusa or Saleor for a real store. Vendure only if you're willing to either open-source your storefront or pay for the commercial licence.

---

## Flags, forms, and experiments

| Repo | License | ★ | Verdict |
|---|---|---|---|
| `Unleash/unleash` | AGPL-3.0 | 14k | Feature flags, progressive rollout, kill switches. **AGPL — separate service only.** |
| `growthbook/growthbook` | MIT | — | Flags *and* A/B testing with a stats engine. MIT, already in `05`. Better licence than Unleash. |
| `heyform/heyform` | AGPL-3.0 | 9.1k | Self-hosted form builder with logic and payments. **AGPL — don't fork it into your app.** |

**Rule:** GrowthBook over Unleash if licence risk matters to you — same job, MIT instead of AGPL. For forms, a hosted Tally/Typeform is usually cheaper than self-hosting HeyForm plus the AGPL discipline.

---

## Notifications

| Repo | License | ★ | Verdict |
|---|---|---|---|
| `novuhq/novu` | MIT + EE | 40k | Email, SMS, push, and in-app from one API with workflows and digests. **MIT core, `ee/` is separate.** |
| `resend/resend-node` | MIT | 1k | Transactional email SDK. MIT; the sending service is paid and worth it. |
| `knadh/listmonk` | AGPL-3.0 | 25k | Newsletters and mailing lists. **AGPL — run it as its own service**, never embed it. |

**Rule:** Resend for transactional, listmonk for broadcasts if you want to own the list, Novu once you have more than two channels and start writing your own retry logic.

---

## Support and internal tools

| Repo | License | ★ | Verdict |
|---|---|---|---|
| `zammad/zammad` | AGPL-3.0 | 6.2k | Helpdesk and ticketing. **AGPL — separate service.** |
| `refinedev/refine` | MIT | 36k | React framework for admin panels and internal tools. MIT, and the fastest way to build the back office you'll need on day 30. |
| `appsmithorg/appsmith` | Apache-2.0 | — | Drag-and-drop internal tools. Already in `06`. |

**Rule:** Refine for anything you'll maintain; Appsmith for throwaway admin screens. Don't run Zammad until you have real ticket volume — email plus a shared inbox is enough early.

---

## Maps, media, and documents

| Repo | License | ★ | Verdict |
|---|---|---|---|
| `maplibre/maplibre-gl-js` | BSD-3-Clause | 12k | The open fork of Mapbox GL JS after the licence change. BSD, no token required, no per-map-load bill. |
| `remotion-dev/remotion` | Remotion License | 77k | React video rendering. **Restricted:** free for individuals and small teams, but larger for-profit companies need a paid licence. Read it before you ship. |
| `tesseract-ocr/tesseract` | Apache-2.0 | 78k | The standard OCR engine. Keep the NOTICE file. |
| `yt-dlp/yt-dlp` | Unlicense | — | Public domain. Already in `08`. |

**Rule:** MapLibre over Google Maps for cost, unless you need Google's POI data. Remotion is fine to prototype with and needs a licence conversation the day you monetise at scale.

---

## Developer plumbing

| Repo | License | ★ | Verdict |
|---|---|---|---|
| `vitest-dev/vitest` | MIT | 18k | Vite-native test runner, Jest-compatible API. MIT. |
| `usebruno/bruno` | MIT | 49k | Offline-first API client, a Postman alternative with no cloud account. MIT. |
| `hoppscotch/hoppscotch` | MIT | 81k | API client and collaboration platform. MIT. |
| `expo/expo` | MIT | 54k | React Native toolchain and OTA updates. MIT; EAS cloud builds are the paid part. |
| `i18next/i18next` | MIT | 8.7k | The de-facto JS i18n framework. MIT. |

**Rule:** all five are MIT and safe to embed. The only cost is the hosted service each one sells on top.

---

## MCP servers

| Repo | License | ★ | Verdict |
|---|---|---|---|
| `mendableai/firecrawl-mcp-server` | MIT | 8k | MCP server for crawling and scraping. MIT — safe to ship inside an agent product. |
| `modelcontextprotocol/servers` | MIT | — | The reference servers. Already in `03`. Check each server's own folder for extra terms. |

**Rule:** MCP servers are MIT almost across the board, but they wrap paid APIs. The licence is free; the crawl budget is not.

---

## What changed in this pass

Worth knowing, because each one invalidates advice you'll find in older blog posts:

- **`minio/minio` is archived (2026-04-24).** Every "self-host S3" tutorial still recommends it. Don't.
- **`remotion-dev/remotion` is not open source.** It's source-available under a company-size licence. It sits in the `restricted` group for a reason.
- **`meilisearch` is not plain MIT.** The core is MIT; enterprise features are BUSL-1.1. The composite label matters if you resell search.
- **`vendure` is GPL-3.0 unless you pay.** That's a business decision disguised as a licence field.
- **`supertokens`, `strapi`, `novu`, and `activepieces` all ship an `ee/` folder** under a separate licence. The open core is safe; the enterprise code is not.

---

## The decision that actually matters

You need roughly eight blocks to ship a paid SaaS: auth, payments, email, storage, database, deploy, analytics, and support. Of those:

- **Safe to embed:** better-auth, stripe-node, resend, Payload, Docusaurus, MapLibre, Refine, Vitest.
- **Safe as a separate service:** Meilisearch, Typesense, listmonk, Zammad, Unleash, HeyForm, Grafana.
- **Needs a licence decision first:** Remotion, Vendure, SuperTokens EE, Strapi EE, Novu EE.

Everything else is a nice-to-have you can add after revenue. The trap is spending three weeks wiring an AGPL tool into your core app and discovering the problem at diligence.
