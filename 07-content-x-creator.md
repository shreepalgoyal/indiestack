# 07 — Content, writing, and audience tooling

For the "X people" half of your goal: the people who build an audience first and monetise second. Almost all the scheduling and analytics tools in this space are closed and expensive. The open-source options are thinner but real.

---

## Writing and publishing

| Tool | License | Note |
|---|---|---|
| `TryGhost/Ghost` | **MIT** | 48k★. The best open-source publishing platform. Memberships, newsletters, Stripe subscriptions built in. A whole paid-product business can sit on Ghost. |
| **Astro** | MIT | Content-first sites. The correct choice for a blog/docs/SEO play. |
| `steven-tey/novel` | **MIT** | Notion-style WYSIWYG editor. Tiptap-based, AI-ready. |
| `ueberdosis/tiptap` | MIT (core) | Headless rich text editor. What most editors are built on. |
| **MDX** | MIT | Markdown + components. Docs and blog in one format. |
| `remarkjs` / `rehype` | MIT | The markdown pipeline. |
| **Obsidian** | closed, free | Not open source, but local-first markdown is the right authoring model. |

---

## Social scheduling and distribution

| Tool | License | Note |
|---|---|---|
| **Postiz** (`gitroomhq/postiz-app`) | AGPL-3.0 (verify) | The main open-source social scheduler. Multi-platform, self-hostable. |
| **Mixpost** | Verify license | Self-hosted social media manager (Laravel). |
| **Listmonk** | AGPL-3.0 | Newsletter delivery. |
| **Typefully / Hypefury / Buffer** | closed | Not open source, but the DX benchmark. Typefully's composer is the one to study. |
| `dubinc/dub` | AGPL-3.0 | Link management + click analytics for distribution. |

**The honest position:** there is no strong MIT social scheduler. That's both a frustration and an opportunity — see the bottom of this file.

---

## Video, audio, and media

| Tool | License | Note |
|---|---|---|
| **FFmpeg** | LGPL/GPL (build-dependent) | The universal media layer. Use the CLI, don't link it. |
| **Remotion** | Custom (free for individuals + small teams) | React → video. **Read the license** — companies above a revenue threshold need a paid license. |
| `ggerganov/whisper.cpp` | **MIT** | Local speech-to-text, runs on a laptop. No API cost. |
| **faster-whisper** | MIT | 4x faster Whisper. |
| `openai/whisper` | MIT | Reference implementation. |
| **Manim** | MIT | Programmatic technical animation (3Blue1Brown style). |
| **Excalidraw** | MIT | Hand-drawn diagrams. |
| `tldraw` | Apache-2.0 + watermark terms | Infinite canvas SDK. Check the commercial terms. |
| **OBS Studio** | GPL-2.0 | Recording/streaming. Fine to *use*, not to embed. |

The content pipeline worth building: `whisper.cpp` (MIT) for transcription → LLM for restructuring → Ghost/Astro for publishing → Postiz for distribution. Every link is permissively licensed except the scheduler.

---

## Audience research and analytics

- **`last30days-skill`** (agent skill) — researches a topic across Reddit, X, YouTube, HN in one pass.
- **Reddit / HN APIs** — free, documented, rate-limited. Better signal than X for product research.
- **Google Trends / Ahrefs free / Bing Webmaster** — demand validation.
- **Plausible / Umami** — own your traffic data (see `05`).
- **`changedetection.io`** — watch competitors' pricing pages and changelogs.

---

## Repurposing workflow (the actual money-maker)

One long piece → many short ones, with near-zero cost:

```
Source (essay, podcast, video)
  → whisper.cpp (MIT)            # transcript
  → LLM (your prompt)            # outline + hooks
  → Ghost / Astro (MIT)          # publish long form
  → Postiz (AGPL) or manual      # distribute
  → Umami (MIT)                  # measure
```

The license-safe version of this pipeline is entirely MIT except Postiz, which you run as a service.

---

## What's missing (and therefore sellable)

1. **A credible open-source Typefully.** The best composers are closed. An MIT scheduler with a great writing surface would get adopted fast — and it's a wedge into a paid hosted tier.
2. **A "content OS" for one person.** Not another scheduler — a system: idea capture → draft → repurpose → schedule → measure, with the LLM prompts baked in. The tools exist; the assembly doesn't.
3. **Ghost + payments + a niche.** Ghost does memberships natively. "Ghost, configured for [niche], with the paywall, the email sequence, and the SEO already done" is a product.
4. **Repurposing as a service.** Transcribe, restructure, schedule. Costs pennies with `whisper.cpp`, sells for $500–$2k/mo.

---

## Brand-building note

The people who win on X are not using better tools. They're publishing more consistently with a clearer point of view. Tooling is a 5% lever. If you're building a product *for* this audience, sell them the consistency (scheduling, prompts, templates), not the creativity — they don't believe you can supply that, and they're right.
