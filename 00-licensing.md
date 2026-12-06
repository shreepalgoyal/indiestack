# Licensing: what you can actually sell

This is the file that decides whether your product is a business or a lawsuit. Everything else in this vault is downstream of it.

Not legal advice. If your revenue depends on it, pay a lawyer for one hour. But 95% of the decisions here are mechanical, and you can make them yourself.

---

## 1. The three questions that determine everything

Every license question reduces to three facts about **your** product:

**Q1. Do you distribute the code?**
- Shipping a downloadable app, installer, Docker image, on-prem bundle, or SDK → **yes**, you distribute.
- Running it on your own servers and letting users hit an API → **no** (except AGPL).
- This single distinction is why SaaS is license-friendly and desktop/on-prem is not.

**Q2. Did you modify it, or link it into your own code?**
- Calling an HTTP API = separate program. No obligation.
- `import`ing a library into your binary = linked. GPL would spread to your code.
- Copying files into your repo = derived work.

**Q3. Which family is it?**
- Permissive → near-zero obligations.
- Weak copyleft → obligations scoped to *their* files.
- Strong copyleft → obligations scoped to *your whole program*.
- Source-available → not open source at all; read the custom terms.

---

## 2. License-by-license

### MIT / ISC / BSD-2 / BSD-3
**Sell it? Yes. Publish your code? No.**

One obligation: keep the copyright notice and permission text in copies or substantial portions. In practice, `npm`/bundlers handle this automatically, and a `THIRD_PARTY_NOTICES.md` covers the rest.

You can ship proprietary software built on MIT libraries, charge anything, and close your source. This is the license you want for anything you resell.

> BSD-3 adds a "don't use our name to endorse your product" clause. That's also true under trademark law regardless.

### Apache-2.0
**Sell it? Yes. Publish your code? No.**

Same as MIT, plus:
- An express **patent grant** from contributors to you (why enterprises prefer it).
- A **NOTICE** file must be preserved if one exists.
- Modified files must be **marked as changed**.

Best choice when the underlying tech might be patent-sensitive (databases, protocols, ML).

### MPL-2.0
**Sell it? Yes. Publish your code? Only the MPL files you modified.**

File-level copyleft. You can put MPL code in a proprietary product as long as changes to *those specific files* stay MPL. Excellent for "I want to use this one component in my closed app."

### LGPL-2.1 / 3.0
**Sell it? Yes. Publish? Only the library's changes, and users must be able to swap the library.**

The "swap" requirement means dynamic linking, not static. In JS/Python this is usually moot; in C/C++/Go static builds it becomes real.

### GPL-2.0 / 3.0
**Sell it? Yes. Publish? Yes — the entire derived program, if you distribute.**

- Running GPL software internally, unmodified, for your own business: **no obligations**.
- Shipping GPL inside your product: your whole product becomes GPL. Not compatible with a closed paid app.
- Sending GPL JavaScript to a browser counts as distribution.

Avoid in shipped products. Fine as a self-hosted service you don't modify.

### AGPL-3.0
**Sell it? Yes. Publish? Yes — including to users who only reach it over a network.**

This is the one that bites SaaS founders:

| What you do | Obligation |
|---|---|
| Run AGPL software unmodified, users hit it over HTTP | None |
| Modify AGPL software and host it for users | **Offer your modified source to those users** |
| Fork AGPL into your product's codebase | Your product is AGPL |
| Talk to an AGPL service from your separate app | None — it's a separate program |

**The rule that keeps you safe:** AGPL tools go in a *separate process, separate repo, separate deployment*. Your app calls their API. You never copy their code into your monorepo.

AGPL in this vault: `plausible/analytics`, `documenso/documenso`, `docusealco/docuseal`, `firecrawl/firecrawl`, Swetrix, and (usually) `dubinc/dub`.

### BSL-1.1 / SSPL / Elastic-2.0 / FSL / PolyForm
**Not open source.** OSI does not recognize them. They look open, they read restrictive.

- **BSL-1.1** — public source, one restriction (usually "no competing managed service"), auto-converts to Apache-2.0 after at most 4 years.
- **SSPL** — if you offer the software as a service, you must release the source of *everything that makes the service work*. MongoDB's license.
- **Elastic-2.0** — no managed service, no stripping license keys, no removing notices. No expiry.
- **FSL** — no competing product; converts to Apache-2.0 after 2 years. Convex uses this.

The pattern: every restriction targets exactly one actor — a hyperscaler reselling the software as a managed service. A small SaaS that *uses* the tool is almost always fine. A SaaS that *is* the tool, hosted, is not.

### "NOASSERTION" on GitHub
GitHub's detector couldn't match a standard text. This is the most dangerous label because people assume it means "no license" (which would actually mean all rights reserved — even worse).

Real examples from this vault, all flagged for manual review:

| Repo | Actual situation |
|---|---|
| `n8n-io/n8n` | Sustainable Use License — free to use, restrict reselling as a service |
| `twentyhq/twenty` | AGPL core + separate commercial terms for some parts |
| `nocodb/nocodb` | AGPL-3.0 core |
| `chatwoot/chatwoot` | MIT core + `enterprise/` directory under a commercial license |
| `dubinc/dub` | AGPL-3.0 |
| `formbricks/formbricks` | AGPL core + enterprise |
| `medusajs/medusa` | MIT core, but check individual packages |
| `PostHog/posthog` | MIT core + `ee/` under a proprietary license |
| `modelcontextprotocol/servers` | MIT, but individual servers vary |
| `lucide-icons/lucide` | ISC for icons, MIT for code |
| `anthropics/skills` | Per-skill; many Apache-2.0, some restricted |
| `mezod/awesome-indie` | List content, CC-style; attribution expected |

**Always open the `LICENSE` file.** It takes 90 seconds and it is the difference between a company and a takedown.

---

## 3. The four things licenses never give you

1. **Trademarks.** MIT grants copyright and patent rights, not brand rights. You cannot call your product "Supabase Cloud" or use their logo. Rename everything.
2. **The right to imply endorsement.** "Built on X" is usually fine. "Official X" is not.
3. **Database rights** (EU/UK). Bulk-copying a directory's data can infringe even when the code is MIT.
4. **The right to relicense.** You can't take MIT code and put your own restrictive license on the *original* portions. You can license *your additions* however you like.

---

## 4. Compliance checklist for a paid product

Run this before you charge anyone:

- [ ] Every dependency's license recorded in `catalog.csv` or an SBOM (`syft`, `cdxgen`, `npm sbom`).
- [ ] No AGPL/GPL code *copied into* your application repo. Separate services only.
- [ ] `THIRD_PARTY_NOTICES.md` generated and shipped.
- [ ] Apache-2.0 NOTICE files preserved; modified files marked.
- [ ] No project names or logos used as your product name.
- [ ] Custom/NOASSERTION licenses read line-by-line, decision written down.
- [ ] License check in CI (`license-checker`, `pip-licenses`, `go-licenses`) that fails the build on AGPL/GPL/unknown.
- [ ] A record of *which version* you audited, per dependency.
- [ ] If you host AGPL software for customers: it's unmodified, or you publish your changes.

A minimal CI gate that catches the expensive mistakes:

```bash
# Node
npx license-checker --failOn 'AGPL-3.0;GPL-3.0;SSPL-1.0;UNLICENSED' --summary

# Python
pip-licenses --fail-on "AGPL;GPL;SSPL" --format=markdown
```

---

## 5. How to sell open source without being a parasite

Being blunt, because it matters for whether your brand survives contact with the developer community:

**Don't** rebrand MIT code, close it, and market it as your own invention. It's legal under MIT, and it will get you destroyed on Hacker News and X the moment someone greps for a class name. The MIT notice requirement means the original author's name is *in your shipped product* anyway.

**Do** one of these instead:

1. **Sell integration.** Ten MIT tools, correctly wired, is a product. The value is the wiring, the docs, and the maintenance.
2. **Sell verification.** Any list of 500 tools is worthless without "which of these still work, are maintained, and are safe to use." Freshness is the product.
3. **Sell hosting.** Running software for people who don't want to run software is a legitimate, durable business.
4. **Sell design.** The code is free; the taste, the copy, and the brand are not.
5. **Contribute back.** A merged PR is the cheapest brand-building move available to you, and it makes the "you just copied it" accusation impossible.

The founder-friendly version: **be the person who made the free thing usable.** That's a real job, and people pay for it.
