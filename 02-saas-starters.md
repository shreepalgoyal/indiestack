# 02 — SaaS starters and boilerplates

The highest-leverage category in this vault. A week of setup done correctly, for free, under a license that lets you sell the result.

All star counts and license values verified via GitHub API on **2026-11-26**.

---

## The verified table

| Repo | License | ★ | Last push | Auth | Billing | Multi-tenant | Verdict |
|---|---|---|---|---|---|---|---|
| `nextjs/saas-starter` | **MIT** | 16.3k | 2025-12 | custom JWT | Stripe subs | ✗ | Cleanest reference. Learn from it. |
| `ixartz/SaaS-Boilerplate` | **MIT** | 7.5k | 2026-11 | Clerk (passkeys, MFA) | Stripe | ✅ RBAC | Most complete free option. |
| `boxyhq/saas-starter-kit` | **Apache-2.0** | 5.0k | 2026-07 | NextAuth + **SAML SSO** | Stripe | ✅ teams | Only one with real enterprise SSO. |
| `mickasmt/next-saas-stripe-starter` | **MIT** | 3.0k | 2026-09 | Auth.js v5 | Stripe | ✗ | Best balance of clean + complete. |
| `async-labs/saas` | **MIT** | 4.5k | 2025-03 | Google + passwordless | Stripe | ✅ | MongoDB/MUI. Older stack, still solid. |
| `advantailabs/kostra-boilerplate` | **NOASSERTION** | 31 | 2026-10 | JWT + Google | Stripe + **usage-based** | partial | Only free one with credit/usage billing. Verify license first. |
| `vercel/nextjs-subscription-payments` | MIT | 7.7k | 2025-01 | Supabase | Stripe | ✗ | **Archived.** Read it, don't build on it. |

### Notes that actually matter

**`nextjs/saas-starter`** — Vercel's own. Deliberately minimal: auth, Stripe checkout, customer portal, RBAC (owner/member), activity log, Drizzle + Postgres, shadcn/ui. What it *lacks* is the point: no multi-tenancy, no transactional email, no i18n, no tests. Two caveats: last push was December 2025, and it pins a Next.js 15 canary. Treat it as a textbook, not a foundation.

**`ixartz/SaaS-Boilerplate`** — the one to clone if you want the most for free. Multi-tenancy with org switching, RBAC, Clerk with passkeys and MFA, Drizzle (Postgres/SQLite/MySQL), Stripe webhooks, next-intl, Vitest + Playwright, GitHub Actions, Sentry. On Next.js 16 + Tailwind v4. The free repo doesn't include Stripe in some recent revisions — check before you assume. A paid Pro version exists; the MIT core is complete enough.

**`boxyhq/saas-starter-kit`** — the only mainstream starter with SAML SSO and directory sync. If you're selling to companies with an IT department, this saves you the single most annoying integration in B2B. Apache-2.0 means you keep the NOTICE file and mark modified files. Worth it.

**`mickasmt/next-saas-stripe-starter`** — Auth.js v5, Prisma + Neon, Stripe, Resend + React Email, shadcn, admin dashboard with roles. Sits neatly between Vercel's minimalism and ixartz's kitchen sink.

---

## What every free starter is missing

This list is your actual to-do list, and it's also the gap a paid product fills:

1. **Transactional email flows** — welcome, trial-ending, dunning, receipt. Templates exist (`resend/react-email`), the *sequences* don't.
2. **Onboarding** — empty states, first-run checklists, activation events. Almost never included.
3. **Usage metering** — only Kostra has credits. Everyone else is subscription-only, and usage-based pricing is where AI products live.
4. **Dunning / failed payment recovery** — the highest-ROI thing in SaaS billing, and nobody ships it.
5. **Admin/impersonation panel** — support can't debug without it.
6. **Audit logs** — required for any B2B sale above ~$5k/yr.
7. **Legal surface** — ToS, privacy policy, DPA, cookie consent, subprocessor list.
8. **SEO + programmatic pages** — sitemap, OG images, schema.org, blog. The growth layer.
9. **Tests that matter** — auth flows and billing webhooks, not button rendering.
10. **A deploy story** — migrations on deploy, preview environments, rollback.

If you ship a starter that nails 1, 3, 4, and 6, you have a product people will pay for. That's a real gap in the market, not a hypothetical one.

---

## How to choose (decision table)

| You are… | Use | Why |
|---|---|---|
| Learning SaaS structure | `nextjs/saas-starter` | Small enough to read end to end, and an AI agent can hold it all in context. |
| Shipping fast, solo | `mickasmt/next-saas-stripe-starter` | Prettiest default, least to delete. |
| Building multi-tenant B2B | `ixartz/SaaS-Boilerplate` | RBAC, org switching, i18n, tests already wired. |
| Selling to enterprise | `boxyhq/saas-starter-kit` | SAML SSO is table stakes and it's the only free option with it. |
| AI product with credits | `advantailabs/kostra-boilerplate` (verify license) | Usage-based billing out of the box. |
| Non-Next.js stack | see below | |

---

## Non-Next.js equivalents

Worth knowing so you're not locked into one ecosystem:

- **Django** — `cookiecutter-django` (BSD). The most battle-tested Python SaaS base that exists.
- **Rails** — `jumpstart` is paid; the free path is Rails 8's built-in auth + Solid Queue + Kamal deploy, which in 2026 covers most of what a starter used to do.
- **Laravel** — `laravel/react-starter-kit` and `laravel/vue-starter-kit` (MIT), first-party, with auth + Inertia + Tailwind.
- **SvelteKit** — `svictor/sveltekit-saas` variants; Supabase + Stripe patterns port cleanly.
- **Go** — no dominant full starter; compose from `chi`/`echo` + `sqlc` + `stripe-go`.
- **T3 stack** — `create-t3-app` (MIT). Auth + Prisma + tRPC + Tailwind, no billing.

---

## The license position, plainly

All the recommended starters are **MIT or Apache-2.0**. That means:

- You can build a commercial, closed-source product on them. ✅
- You must keep the copyright + license notice. ✅ (bundlers do this; add `THIRD_PARTY_NOTICES.md` anyway)
- You can sell the resulting product for any price. ✅
- You **cannot** rebrand the starter itself and sell it as "your" boilerplate without attribution. ⚠️ Legal under MIT, reputationally fatal, and the notice requirement exposes it anyway.
- `advantailabs/kostra-boilerplate` is NOASSERTION — **open the LICENSE file before you build a business on it.** Its own README says MIT, but GitHub could not match the text, which often means a modified or appended license.

What you *can* legitimately sell: your integration work, your extra modules, your docs, your updates, and your support. That's a real product. "I downloaded this and put my logo on it" is not.

---

## A pattern that works commercially

Take `nextjs/saas-starter` (MIT, minimal, trustworthy lineage) and build the four missing pieces yourself:

1. Usage metering + credits (port the idea from Kostra)
2. Dunning + failed-payment recovery
3. Onboarding/activation flow
4. Audit log + admin panel

That's a differentiated boilerplate you own the copyright to, built on a permissive base, with a clean story: *"Vercel's structure, plus the four things every SaaS needs and no starter includes."* The original's MIT notice stays in `THIRD_PARTY_NOTICES.md` and nobody can accuse you of anything.
