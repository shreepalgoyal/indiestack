# 05 — Growth, launch, and marketing

The category where "open source" saves you the least money and the most time. Most of these replace a $50–$500/mo subscription with a $6/mo VPS.

Verified licenses from GitHub API on **2026-11-26**.

---

## Analytics

| Tool | License | ★ | Self-host weight | Verdict |
|---|---|---|---|---|
| `umami-software/umami` | **MIT** | 40k | Node + Postgres. One container. | **Start here.** MIT means no AGPL worry, ever. |
| `plausible/analytics` | **AGPL-3.0** | 30k | Elixir + ClickHouse, ~2GB RAM | Cleanest dashboard. Run unmodified. |
| `PostHog/posthog` | MIT core + `ee/` | 41k | ClickHouse + Kafka + Redis, 16GB+ | Product analytics + replay + flags. Use cloud under ~300k events/mo. |
| `matomo-org/matomo` | GPL-3.0 | — | PHP + MySQL | GA4 replacement, most feature-complete. Heatmaps are paid plugins. |
| **GoatCounter** | Open source | — | Single Go binary + SQLite | Smallest possible setup. |
| **Swetrix CE** | AGPL-3.0 | — | Docker Compose | Funnels, errors, session replay. |
| **OpenPanel** | Open source | — | — | PostHog-shaped, lighter. |

**The honest read:** Umami is MIT and does 80% of what most indie products need. Plausible is prettier and AGPL. If you're building a product *on top of* analytics, use Umami; if you just want to read numbers, either works.

---

## A/B testing and feature flags

| Tool | License | Self-host | Note |
|---|---|---|---|
| `growthbook/growthbook` | **MIT** core | App + MongoDB, light | Bayesian + frequentist stats engine. Best free option. Sequential/CUPED are Cloud-only. |
| **PostHog** | MIT core | Heavy | Flags + experiments inside analytics. |
| **Unleash** | AGPL-3.0 | App + Postgres, light | Flags-first, limited stats. |
| **Flagsmith** | BSD-3 | 3-Clause | Flags + remote config. Stats left to your analytics. |

GrowthBook is the one to use if experimentation is a real part of your product. For a single "should this be on?" flag, PostHog or a JSON file is enough.

---

## Email

| Tool | License | Use |
|---|---|---|
| `resend/react-email` | **MIT** | Transactional email as React components. 20k★. Immediate upgrade to onboarding. |
| **Listmonk** (`knadh/listmonk`) | AGPL-3.0 | Self-hosted newsletter + mailing lists. Single Go binary + Postgres. |
| **Plunk** | AGPL-3.0 (verify) | Open-source email platform with a decent API. |
| **Postal** | MIT (verify) | Full mail server. Only if you're serious about deliverability. |
| `resend/resend` | hosted | Not open source, but the best DX. Free tier is generous. |

**Deliverability note:** self-hosting email is a trap for most people. Use a hosted sender (Resend, Postmark, SES) and keep `react-email` for the templates. Self-host Listmonk only for bulk newsletters where you control the domain reputation.

---

## Links, referrals, feedback, support

| Tool | License | ★ | Replaces |
|---|---|---|---|
| `dubinc/dub` | AGPL-3.0 (NOASSERTION) | 25k | Bitly + affiliate program |
| `formbricks/formbricks` | AGPL core | 13k | Typeform + surveys |
| `chatwoot/chatwoot` | MIT core + `enterprise/` | 41k | Intercom |
| `calcom/cal.com` | **MIT** | 50k | Calendly |
| `documenso/documenso` | **AGPL-3.0** | 16k | DocuSign |
| `docusealco/docuseal` | **AGPL-3.0** | 19k | DocuSign (lighter) |

`cal.com` being MIT is genuinely notable — a whole category you can build a commercial product around. The rest: run as services, don't fork.

---

## SEO and content infrastructure

- **Sitemap + robots generators** — Next.js `app/sitemap.ts`, `next-sitemap` (MIT).
- **Schema.org / JSON-LD** — hand-write it; generators are worse than 40 lines of TypeScript.
- **OG image generation** — `@vercel/og` (MIT), Satori (MIT).
- **Programmatic SEO** — `public-apis` (MIT) as a data source, Astro or Next static pages, one page per entity.
- **Broken-link / rank tracking** — `changedetection.io` (Apache-2.0) for competitor page diffs.
- **AI search visibility (AEO)** — the 2026 version of SEO. Being cited in ChatGPT/Perplexity answers matters more than rank 3 on Google. Directories are how you get cited (see `01`).

---

## Launch sequence that actually works

Week 1: assets. Week 2: staggered submissions. Never all at once.

| Day | Action |
|---|---|
| −7 | Product page live. Waitlist form. 5 screenshots + 1 demo GIF. |
| −5 | Submit to the free directories that index before launch (AlternativeTo, SaaSHub, SourceForge). |
| −3 | Post the build story on Indie Hackers. Not a launch post — a "here's what I learned" post. |
| 0 | Product Hunt, 12:01am PT. Reply to every comment within 20 min. |
| 0 | Show HN same day, different framing, link the repo/site. |
| +1 | DevHunt (Tuesdays) if it's a dev tool. Peerlist. |
| +3 | Microlaunch, Uneed, Fazier. |
| +7 | Retro post with real numbers. That post is what gets you the *next* launch's audience. |

**What not to do:** 200 submissions with identical copy. It burns your one shot at each listing and produces nothing but low-quality backlinks Google ignores.

---

## The growth product hiding here

Three real gaps:

1. **"Submit my SaaS to 100 directories" as a service.** Abundant proof of demand, ~$99–$299, and the directories are all public. Do it manually first; automate only what hurts.
2. **Programmatic SEO sites from `public-apis` / `awesome-selfhosted`.** Both MIT/CC. Build a verified, tested, fresh directory in a niche nobody has covered. The moat is testing, not listing.
3. **Self-hosted analytics that's actually pleasant.** Umami won on simplicity. There's room for a focused, opinionated fork-with-a-product-around-it — legally, as a separate service, not an AGPL fork.
