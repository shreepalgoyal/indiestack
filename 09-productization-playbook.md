# 09 — Productization playbook

Five ways to turn this vault into revenue, ordered by how fast they pay and how much legal exposure they carry. Pick one. Doing all five at once is how indie founders spend a year and ship nothing.

---

## The core insight

You are not selling code. The code is free and everyone can `git clone` it.

You are selling **the gap between "this exists" and "this works for me."** That gap is made of:

- **Verification** — does it still work, is it maintained, is it safe?
- **Integration** — does it fit with the other four things I use?
- **Maintenance** — will it still work in six months?
- **Judgment** — which of 400 options should I actually pick?
- **Taste** — does it look like a product or a prototype?

Every model below sells one or more of those. None of them sells the code, and that's why none of them has a licensing problem.

---

## Model A — The verified directory

**What:** a searchable, tested, scored index of tools in one niche. Not a list — a *tested* list.

**Why it works:** directories fail on freshness. `public-apis` is MIT and excellent and still lists dead APIs. `awesome-selfhosted` removes unmaintained projects but only after months. Nobody runs nightly health checks and publishes the result.

**What you build (all MIT/CC0 base):**
```
public-apis (MIT) or awesome-selfhosted (CC)     → seed data
+ nightly link/health check                      → freshness moat
+ license + maintenance + safety grade           → the actual product
+ search, filters, comparison                    → UX
+ free tier (browse) + paid tier (API, alerts)   → monetisation
```

**Pricing:** free browse; $9–$29/mo for API access, alerts on changes, and CSV export. $99 one-time for the full dataset snapshot.

**Effort:** 2–3 weeks. **Legal exposure:** very low — you're publishing facts and your own assessments. **Defensibility:** medium — the moat is your testing cadence, which competitors won't copy.

**Risk:** you must actually test. A directory of stale links is worse than no directory, and the community will tell you so loudly.

---

## Model B — The wired boilerplate

**What:** take permissive-licensed pieces and do the integration work nobody wants to do.

**The specific gap** (from `02-saas-starters.md`): every free starter is missing usage metering, dunning, onboarding, and audit logs. Here's the product:

```
nextjs/saas-starter (MIT)  +  your four modules  =  a differentiated starter
```

**What you add:**
1. Usage metering + credits (Stripe metered billing + event log)
2. Dunning + failed-payment recovery (the highest-ROI thing in SaaS billing)
3. Onboarding + activation flow (empty states, first-run checklist)
4. Audit log + admin/impersonation panel

**Pricing:** $149–$399 one-time, or $19/mo for updates. The market has proven people pay $200–$500 for a good boilerplate.

**Effort:** 4–6 weeks. **Legal exposure:** low, *if* you keep the MIT notice and mark what you changed. **Defensibility:** low-medium — boilerplates get copied. Your moat is updates and support, so price for a subscription.

**Risk:** crowded market. Your only edge is the four missing modules and a better landing page. Don't compete on "more features"; compete on "the four things you'll need in month two."

---

## Model C — Managed hosting ("we run it for you")

**What:** host the AGPL/GPL/BSL tools your customers don't want to operate.

**Why it's the safest money in this vault:** running unmodified software and charging for access is explicitly permitted by every license discussed here — AGPL included. You're not distributing code, and you're not modifying it. You're selling uptime.

**Candidates, ranked by "people hate running this":**
| Tool | License | Why people pay |
|---|---|---|
| Umami / Plausible | MIT / AGPL | They want analytics, not a Postgres cluster |
| Cal.com | MIT | Scheduling is a commodity they don't want to own |
| n8n | Sustainable Use | Powerful, fiddly, and they need it to just work |
| Documenso | AGPL | E-signature is a compliance conversation |
| Chatwoot | MIT core | Support inbox, but they don't want to run Rails |
| Coolify stack | Apache | The whole "my own Vercel" thing, done properly |

**Pricing:** $19–$99/mo per instance. Cost to serve: $5–$15/mo on a Hetzner VPS. Gross margin 70–85%.

**Effort:** 2 weeks to first customer. **Legal exposure:** low *if* you stay unmodified. Modify the AGPL code and you must publish the changes. **Defensibility:** medium — switching cost is real once their data lives with you.

**Risk:** you are now on call. Uptime is a promise, and a bad week costs you the account. Automate backups and monitoring before your first customer, not after.

---

## Model D — The brand and launch kit

**What:** design system + landing page + email sequence + launch checklist. No novel code at all.

**Why it sells:** the assets are free (MIT icons, OFL fonts, MIT components), and the *taste* is not. Founders can clone a repo in a minute and still ship something that looks like a prototype.

**What's in the box** (all permissive, from `04-ui-brand-design.md`):
- `DESIGN.md` — tokens, type scale, spacing, rules
- Landing page built from MIT blocks, custom copy
- 6-email sequence in `react-email` (MIT)
- OG image + social templates
- Logo + Lucide (ISC) icon set
- Launch checklist wired to `01-discovery-directories.md`

**Pricing:** $99–$499. Bundle with Model B for $499–$799.

**Effort:** 1–2 weeks. **Legal exposure:** near zero. **Defensibility:** low — this is the most copyable model. Sell it as a bundle, not standalone.

**Risk:** design taste is the whole product. If you can't tell the difference between good and generic, this model will not work, and no amount of MIT assets fixes it.

---

## Model E — The SaaS

**What:** the end state. A real product with real users.

**The rule that keeps you clean:** build on **MIT / Apache-2.0 only**. Use AGPL and BSL tools as *external services you call over HTTP*, in separate repos and separate deployments.

```
Your app (MIT/Apache deps only)
   ├── calls → Firecrawl (AGPL, separate service)
   ├── calls → n8n (SUL, separate service)
   └── calls → Plausible (AGPL, separate service)
```

That architecture is legal under every license in this vault. Forking any of them into your monorepo is not.

**Effort:** months. **Legal exposure:** manageable with the CI gate in `00-licensing.md`. **Defensibility:** highest — proprietary data, workflow lock-in, brand.

**Risk:** the obvious one. It's also the only model with a real ceiling.

---

## Sequencing

Do not start with E. Do this instead:

| Phase | Model | Time | Goal |
|---|---|---|---|
| 1 | **A** (directory) | 2–3 wks | Learn the niche. Build an audience. Zero legal risk. |
| 2 | **D** (brand kit) | 1–2 wks | Monetise the audience immediately. Cash to fund phase 3. |
| 3 | **B** (boilerplate) | 4–6 wks | Higher ticket, same audience. |
| 4 | **C** (managed) | 2 wks | Recurring revenue. This is what makes it a business. |
| 5 | **E** (SaaS) | ongoing | Build the thing your phase-1 audience asked for. |

Each phase funds the next and teaches you what the audience will actually pay for. By phase 5, you're not guessing.

---

## Unit economics, realistically

| Model | Price | Cost to serve | Gross margin | Time to first $ |
|---|---|---|---|---|
| A. Directory | $19/mo | ~$10/mo total | 95%+ | 3 weeks |
| B. Boilerplate | $249 one-time | ~$0 | ~100% | 6 weeks |
| C. Managed | $49/mo | ~$10/mo | 80% | 2 weeks |
| D. Brand kit | $199 one-time | ~$0 | ~100% | 2 weeks |
| E. SaaS | varies | varies | 60–80% | months |

The uncomfortable truth: A and D are the fastest to revenue and the least defensible. C is the best margin-to-effort ratio for a solo founder. E is the only one that compounds.

Most successful indie products are **C with an E inside it** — a managed service that gradually becomes a real product.

---

## Positioning — how not to get flamed

The developer community forgives almost anything except pretending you built something you didn't.

**Do:**
- Say plainly what's built on what. "Built on Next.js's starter, plus usage billing and audit logs."
- Keep the MIT/Apache notices visible. It costs nothing and signals competence.
- Contribute one merged PR to each project you build on. It's the cheapest credibility available.
- Price the *work*, not the *code*.

**Don't:**
- Rebrand MIT code and claim authorship. The notice requirement means the original author's name is in your shipped product — someone will grep for it.
- Use project names or logos in your branding. Trademark isn't granted by MIT.
- Strip license headers. It's the one thing that turns a legal grey area into a clear violation.
- Call something "open source" when it's BSL/SSPL/FSL. It's not, and people know.

---

## What's actually defensible

Ranked, because this determines whether you have a business or a weekend project:

1. **Proprietary data** — your own users' data, your own testing results, your own logs. Cannot be cloned.
2. **Workflow lock-in** — their data, their team, their integrations live with you.
3. **Brand** — the only thing a competitor can't `git clone`.
4. **Maintenance cadence** — the boring, reliable, unglamorous moat.
5. **Community** — contributors, users, and the people who defend you in a thread.
6. ~~Features~~ — cloned in a week.
7. ~~The code~~ — free.

---

## The 30-day version

If you want one concrete path, take this:

**Week 1 — pick the niche.**
Choose a vertical where you have an unfair advantage (an industry you've worked in, a community you're in, a problem you've personally paid to solve). Build the directory for *that* vertical, not for developers. Developer directories are saturated; vertical ones aren't.

**Week 2 — build the verified index.**
Seed from `public-apis` or `awesome-selfhosted`. Add nightly health checks. Add your own score. Ship it free, in public. Post the build thread.

**Week 3 — monetise the audience.**
Ship a brand+launch kit at $99 for the people who showed up. First revenue, zero risk.

**Week 4 — find the product.**
Ask everyone who bought: "what did you still have to do yourself?" That answer is Model C or E. Build that.

---

## Risks, honestly

| Risk | Likelihood | Mitigation |
|---|---|---|
| You build a directory nobody needs | High | Validate with 10 conversations before week 2 |
| A dependency relicenses to BSL | Medium | Pin versions, record audits, keep the CI gate |
| AGPL violation in your SaaS | Low if disciplined | Separate services, never fork |
| Trademark complaint | Low | Never use project names as your brand |
| Scraping letter | Medium if data-led | Prefer computed insight over raw republication |
| Someone clones your product | Certain | Don't compete on code. Compete on data, brand, and cadence. |
| You ship nothing | Highest of all | Pick one model. One. |
