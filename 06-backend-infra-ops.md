# 06 — Backend, infra, and operations

Everything you need to run a SaaS without a platform team. This is where license differences cost the most money, so the flags here are deliberate.

Verified licenses from GitHub API on **2026-11-26**.

---

## Database and backend-as-a-service

| Tool | License | ★ | Database | Verdict |
|---|---|---|---|---|
| `supabase/supabase` | **Apache-2.0** | 115k | Postgres | **Default.** Real Postgres, so you can always leave. |
| `appwrite/appwrite` | **BSD-3-Clause** | 59k | MariaDB (own API) | Best all-in-one for web + mobile + Flutter. |
| `pocketbase/pocketbase` | **MIT** | 62k | SQLite | Single binary. **⚠️ Repo archived 2026-10 — check maintenance before building.** |
| `nhost/nhost` | MIT | — | Postgres + Hasura | GraphQL-first. |
| `parse-community/parse-server` | Apache-2.0 | — | Mongo/Postgres | Legacy but battle-tested. |
| `directus/directus` | BSL-1.1 (verify) | — | Wraps existing SQL | Great admin UI. **BSL — read the use grant.** |
| `convex` | FSL | — | SQLite/Postgres | Reactive TypeScript. FSL → Apache after 2 years. |

**Practical guidance:** Supabase unless you have a specific reason not to. Apache-2.0, standard Postgres, and the largest ecosystem. Appwrite if you're shipping to mobile and want one SDK. PocketBase's archive status is a real risk signal — it was the darling of "simplest self-host" and this is exactly why you check `archived` before committing a business to a dependency.

---

## Auth

- `supabase/auth` — comes with Supabase (GoTrue), Apache-2.0.
- `better-auth/better-auth` — MIT (verify). TypeScript-first, framework-agnostic, the modern replacement for NextAuth.
- `nextauthjs/next-auth` — ISC. Still works; v5 (Auth.js) is the current line.
- `boxyhq/jackson` — Apache-2.0. SAML/OIDC bridge. This is how you sell to enterprises without rebuilding auth.
- `clerk`, `workos` — hosted, not open source, but the fastest path to SSO + passkeys.

**B2B reality:** if you're charging companies >$5k/yr, SAML SSO is not optional. `boxyhq/jackson` + `saas-starter-kit` is the cheapest legitimate path.

---

## Payments and billing

- **Stripe** — not open source, but there is no serious alternative. Every starter wires it.
- **Lemon Squeezy / Paddle** — merchant of record; they handle VAT/sales tax for you. Worth the fee at low volume.
- `stripe/stripe-node` — MIT.
- **Usage metering** — Stripe metered billing + your own event log. No good open-source billing engine exists; this is a genuine product gap.

**The tax point:** selling internationally means VAT/GST registration in dozens of jurisdictions. A merchant of record solves this for ~5% of revenue. Most indie founders pay it, and it's usually the right call.

---

## Workflow automation

| Tool | License | ★ | Note |
|---|---|---|---|
| `n8n-io/n8n` | **Sustainable Use License** | 212k | **Not MIT.** Free to use and self-host; restricts reselling as a service. Read it. |
| **Activepieces** | MIT (verify) | — | Friendlier license, similar shape. |
| **Windmill** | AGPL-3.0 | — | Scripts → workflows → UIs. Very good for internal tools. |
| **Huginn** | MIT | — | Classic agent-based automation. Old but stable. |
| `triggerdotdev/trigger.dev` | **Apache-2.0** | 17k | Background jobs and long-running tasks with real DX. |

n8n's Sustainable Use License is fine for "I use it in my business." It is **not** fine for "I host n8n and sell it as my automation product." That's the exact use it forbids.

---

## Internal tools, CRM, docs, commerce

| Tool | License | ★ | Replaces |
|---|---|---|---|
| `nocodb/nocodb` | AGPL-3.0 core | 66k | Airtable |
| `appsmithorg/appsmith` | **Apache-2.0** | 41k | Retool |
| `twentyhq/twenty` | AGPL + commercial | 61k | Salesforce/HubSpot |
| `medusajs/medusa` | MIT core (verify per package) | 37k | Shopify backend |
| `documenso` / `docuseal` | **AGPL-3.0** | 16k / 19k | DocuSign |
| `calcom/cal.com` | **MIT** | 50k | Calendly |
| `plane` | AGPL-3.0 | — | Jira/Linear |
| `hoppscotch` | MIT | — | Postman |
| **Outline** | BSL-1.1 | — | Notion/wiki |

The pattern worth internalising: **the tools you'd use internally can be AGPL/BSL, because you're not distributing them.** The tools you *embed in your product* must be MIT/Apache. Keep that boundary.

---

## Deploy and hosting

| Tool | License | What |
|---|---|---|
| **Coolify** (`coollabsio/coolify`) | Apache-2.0 | Self-hosted Vercel/Heroku replacement. 200+ one-click services. |
| **Dokploy** | Apache-2.0 | Similar, simpler. |
| `basecamp/kamal` | MIT | Deploy any container to any VPS with Docker. Rails-native, framework-agnostic. |
| `docker/compose` | Apache-2.0 | The boring, correct default. |
| **Caddy** | Apache-2.0 | Automatic HTTPS in one line. |
| **Traefik** | MIT | Reverse proxy with service discovery. |
| `minio/minio` | AGPL-3.0 | S3-compatible object storage. |

A $6/mo Hetzner VPS running Coolify + Caddy replaces roughly $200/mo of managed services. That's the single highest-ROI infra decision available to an indie developer.

---

## Observability and support

| Tool | License | Note |
|---|---|---|
| **Sentry** | BSL (source-available) | Error tracking. Self-host is heavy; the free hosted tier is fine to start. |
| **Grafana** | AGPL-3.0 | Dashboards. |
| `prometheus` | Apache-2.0 | Metrics. |
| `grafana/loki` | AGPL-3.0 | Logs. |
| **Uptime Kuma** | MIT | Self-hosted uptime monitoring. Better UX than most paid tools. |
| **Langfuse** | MIT core | LLM tracing. See `03`. |
| `chatwoot/chatwoot` | MIT core | Support inbox. |

Uptime Kuma is the highest value-to-effort tool in this entire vault. Install it before you launch.

---

## The infra product opportunities

1. **"Self-hosted but managed"** — Coolify, Umami, Uptime Kuma, and Cal.com running correctly for people who don't want to run them. Pure hosting, always legal, recurring revenue.
2. **A compliance-ready base** — audit logs, SSO, DPA templates, subprocessor list, data export/delete. Every B2B buyer asks; almost no starter provides it.
3. **Usage billing** — genuinely unsolved in open source. If you build a clean metering + credits + dunning layer, that's a product.
4. **The $6 VPS playbook** — a documented, tested stack (Hetzner + Coolify + Caddy + Postgres + backups) sold as a guide/template. Low ticket, high volume, near-zero risk.
