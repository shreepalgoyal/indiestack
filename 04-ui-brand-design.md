# 04 — UI, brand, and design assets

The category where licenses are cleanest and the commercial upside is highest, because **design is the one thing you can't get for free just by cloning a repo.**

Verified licenses from GitHub API on **2026-11-26**.

---

## Component systems

| Repo / product | License | ★ | Use it when |
|---|---|---|---|
| `shadcn-ui/ui` | **MIT** | 129k | Always. Copy-paste React components you own as source. The default in 2026. |
| `tailwindlabs/tailwindcss` | **MIT** | 99k | The styling substrate. Stays MIT. |
| `saadeghi/daisyui` | **MIT** | 43k | You want short class names (`btn`, `card`) and 35 themes. |
| `heroui-inc/heroui` | **Apache-2.0** | 31k | Accessible React components on React Aria + Tailwind v4. Formerly NextUI — v3 changed a lot. |
| `magicuidesign/magicui` | **MIT** | 24k | Animated landing sections: marquees, shiny buttons, bento grids. The "premium" shortcut. |
| `assistant-ui/assistant-ui` | **MIT** | 13k | Chat UI primitives for AI products. Streaming, tool calls, attachments. |
| `tremorlabs/tremor` | **Apache-2.0** | 3.7k | Dashboard charts and KPI cards. |
| `radix-ui/primitives` | MIT | — | Unstyled accessible primitives. shadcn is built on these. |
| `tailwindlabs/headlessui` | MIT | — | Unstyled accessible components for Tailwind. |
| `steven-tey/precedent` | **MIT** | 5.1k | Aesthetic Next.js starter (last push 2024). Steal the taste, not the deps. |

### Community blocks (per-author licensing — read each)
- **Aceternity UI** — animated hero/marquee/spotlight blocks.
- **21st.dev** — marketplace; licences set by each author. Free tier gives 2 copies/day.
- **Tailark**, **Shadcnblocks**, **Origin UI**, **Preline**, **HyperUI**, **MVP Blocks** — section libraries.
- **ReUI**, **Kibo UI**, **Coss UI** (Cal.com's system) — shadcn registries.

**Rule:** copy-paste component libraries are MIT *code*, but the visual design is not copyrightable in most jurisdictions and not trademarked here. Still — don't lift a competitor's exact page composition. Build from blocks, don't reproduce a site.

---

## Icons — the safest assets you can ship

| Set | License | Count | Note |
|---|---|---|---|
| **Lucide** | **ISC** | 2,000+ | The default for web UI. React/Vue/Svelte packages. |
| **Tabler Icons** | **MIT** | 6,000+ | One 24px grid, 2px stroke. Best for dense dashboards. |
| **Phosphor** | MIT | 9,000+ | Multiple weights (thin → fill). Great for consumer UI. |
| **Heroicons** | MIT | 450+ | Tailwind team. Small, beautiful, complete. |
| **Iconoir** | MIT | 1,500+ | Rounder, friendlier. |
| **Simple Icons** | **CC0-1.0** | 3,000+ | Brand logos. Zero obligations. |
| **Iconify** | mixed (per set) | 200k+ | One API over 150+ open sets. Check the source set's license. |
| **Material Symbols** | Apache-2.0 | — | Google's variable icon system. |

ISC, MIT, and CC0 all permit commercial use with no meaningful friction. Icons are the one asset category where you can bundle freely into a paid product.

---

## Fonts

| Source | License | Note |
|---|---|---|
| **Google Fonts** | SIL OFL / Apache-2.0 | 1,900+ families. Commercial use, no attribution. Inter, DM Sans, Plus Jakarta Sans, Manrope, Bricolage Grotesque are the workhorses. |
| **Fontshare** | Free commercial | Higher average quality than Google. Satoshi, Cabinet Grotesk, Clash Display. |
| **Fontsource** | MIT (code) + OFL (fonts) | Self-host as npm packages. `@fontsource-variable/inter`. |
| **The League of Moveable Type** | OFL | Raleway, League Spartan, Ostrich Sans. |
| **Collletttivo** | Free | Distinctive, independent. Good for not looking like everyone else. |
| **Font Squirrel** | Varies, filtered | Every font manually vetted for commercial use. |

**SIL OFL caveat:** you can use and embed OFL fonts commercially, including in a paid product. You may **not sell the font files themselves** as a standalone product, and you must not use the Reserved Font Name if you modify it. So: bundle Inter in your SaaS — fine. Sell "The Inter Font Pack" — not fine.

---

## Illustration, photography, avatars

| Resource | License | Note |
|---|---|---|
| **unDraw** | Free commercial, no attribution | Customisable SVG illustrations, one accent colour. |
| **DrawKit** | Free tier, commercial ok | Higher-quality, more distinctive. |
| **Humaaans** | Free commercial (check terms) | Mix-and-match people illustrations. |
| **Storyset** | Free w/ attribution (paid to remove) | Animated illustration sets. |
| **Unsplash / Pexels** | Unsplash/Pexels license | Free commercial, no attribution required, no reselling unmodified. |
| **DiceBear** | **MIT** | 10k★. Procedural avatars — perfect for placeholder users. |
| **Boring Avatars** | MIT | Deterministic SVG avatars from a string. |
| **Maple Font / JetBrains Mono / Fira Code** | OFL | Coding fonts for docs and dev tools. |

**Warning on "free with attribution":** Storyset, Flaticon, and The Noun Project require visible credit. That's awkward inside a paid product's UI. Prefer CC0/MIT sources where attribution would be ugly.

---

## Colour, texture, and motion

- **Coolors** — palette generation, contrast checker, Tailwind export.
- **fffuel** — 67 free browser generators for SVG backgrounds, gradients, patterns, grain.
- **Grabient** — cosine gradients with CSS/SVG/PNG export.
- **Mesher** — mesh gradients as pure CSS.
- **OKLCH colour picker** (Evil Martians) — perceptually uniform palettes. What modern design systems use.
- **WebAIM Contrast Checker** — non-negotiable for accessibility claims.
- **GSAP** — now free for commercial use, including the previously-paid plugins. Big deal for scroll animation.
- **Motion** (`motion`/Framer Motion) — MIT. The React animation default.

---

## Design corpora and references

These are research tools, not assets — you read them for taste, you don't ship them.

- **Index** (`index.chele.bi`) — 741 design resources, structured as a corpus an agent can read. Genuinely useful with an LLM.
- **Branding Style Guides** (`brandingstyleguides.com`) — ~3,840 real brand guideline PDFs, filterable by year/region/industry. The best way to learn how brand systems are documented.
- **Land-book / Godly / Lapa Ninja** — landing page galleries.
- **Mobbin** — real app flows (paid).
- **Awwwards / One Page Love** — award-level web design.
- **Refactoring UI** — the concrete rules (spacing scales, hierarchy via weight not size, depth via light).

---

## The brand layer — where your actual margin lives

Everything above is free. That means **the assets are not the product; the assembly is.**

The commercially defensible move:

1. **Pick one visual direction and commit.** One font pair, one 8px spacing scale, one 5-step colour ramp, one shadow system. Write it in a `DESIGN.md`.
2. **Build tokens, not pages.** Primitive → semantic → component tokens. Then every page is consistent by construction.
3. **Ship the taste.** A landing page that looks like it cost $10k, built from MIT blocks, is a legitimate paid deliverable. Nobody is buying the blocks.
4. **Never ship the default.** The shadcn default look is now so common it signals "AI-generated." Change the radius, the shadow, the type scale, and the accent colour before you show anyone.

Concretely, what a paid "brand + launch kit" contains — all assembly, all MIT/OFL:
- `DESIGN.md` (tokens, rules, do/don't)
- Landing page built from MIT blocks with custom copy
- Email sequence in `react-email` (MIT)
- OG image templates
- Icon set (Lucide, ISC) + logo
- Social templates
- A launch checklist wired to `01-discovery-directories.md`

That's a $99–$499 product with near-zero legal exposure and near-zero marginal cost.
