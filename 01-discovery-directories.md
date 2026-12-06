# 01 — Directories, discovery, and launch surfaces

Directories do three jobs at once, which is why they matter more than they look:

1. **Research** — they tell you what already exists, so you don't rebuild it.
2. **Distribution** — they are where your first 100 users come from.
3. **Product** — a directory is itself one of the easiest things to sell.

---

## The meta-lists (start here, every time)

These are lists of lists. Everything else is a subset.

| Repo | License | Stars | Why |
|---|---|---|---|
| `sindresorhus/awesome` | CC0-1.0 | 542k | The canonical index of ~400 awesome lists. Find your niche here. |
| `public-apis/public-apis` | MIT | 501k | 1,400+ free APIs, categorised. Raw material for any data product. |
| `awesome-selfhosted/awesome-selfhosted` | CC-style | 340k | Every self-hostable app. The "SaaS you can replace" map. |
| `bradtraversy/design-resources-for-developers` | MIT | 67k | Design/UI/stock/font resources, developer-oriented. |
| `mezod/awesome-indie` | CC-style | 12k | Indie hacker canon: communities, newsletters, revenue stories. |
| `goabstract/Awesome-Design-Tools` | MIT | 42k | Design tooling, broader than dev. |

**CC0-1.0 is the most permissive possible.** No attribution, no conditions, commercial use fine. `sindresorhus/awesome` is CC0 — you can legally take its structure and build a paid product on it. Do still credit; it's cheap and it buys goodwill.

---

## Launch platforms (ranked by what they actually do for you)

The honest version: most directories send you ~zero traffic. A handful send a spike. The real value is the backlink and the chance an AI answer cites you.

| Platform | Domain rating | Link | Cost | Real value |
|---|---|---|---|---|
| **Product Hunt** | 91 | nofollow | free | Still the single biggest spike. Plan it, don't fire it off. |
| **Peerlist Launchpad** | ~70 | dofollow | free | Best signal-to-noise among newer boards. |
| **Indie Hackers** | 82 | nofollow | free | The audience is exactly the buyer. Product page + build story. |
| **AlternativeTo** | 82 | dofollow | free | List as an alternative to your competitor. High intent traffic. |
| **SaaSHub** | 81 | dofollow | free | Same play as AlternativeTo, smaller. |
| **DevHunt** | 71 | nofollow free / dofollow paid | free / $19 | Dev-tool-only. If engineers are the buyer, this beats PH. |
| **SourceForge** | 92–93 | dofollow | free | Slow and bureaucratic, but the DR is real. |
| **OpenAlternative** | — | dofollow | free / $97+ | For open-source projects specifically. |
| **BetaList** | 77 | — | free | Pre-launch waitlist. Good for B2C-ish. |
| **Uneed** | 77 | — | free/paid | Curated tool directory. |
| **Microlaunch** | 64 | — | free | Indie maker audience. |
| **Fazier** | 82 | — | free | Active launch platform, decent launch-day traffic. |
| **G2 / Capterra** | 92–93 | nofollow | free + paid | Only worth it for B2B with verified reviews. |
| **Show HN** | — | — | free | Rewards open source and technical depth. Link the repo, not the sales page. |

### Bulk lists you can mine
- `andrew-whitefield/saas-directories-list` — **CC0-1.0**, 320+ SaaS/AI directories A–Z. Legally the cleanest bulk source.
- `theshubh77/awesome-saas-directories` — curated with domain ratings.
- `paulboguta/awesome-saas-directories` — 61 SaaS-specific, tagged by DR, follow type, and price.
- `soGeneri/awesome-launch` — launch-site list.
- `best-of-ai/ai-directories` — AI-tool-specific submission sites.

**The strategy that works:** submit to 10–20 that fit you over two weeks, staggered, each with its own copy. Submitting to 200 identical places is a waste of a week and looks spammy.

---

## MCP directories (the 2026 discovery layer)

MCP went from a spec to a 100k+ server ecosystem. This is where dev tooling discovery now happens.

| Directory | Scale | Best for |
|---|---|---|
| **Official MCP Registry** (`registry.modelcontextprotocol.io`) | ~48k | The source of record. Publish once, propagate everywhere. |
| **Glama** (`glama.ai/mcp/servers`) | ~108–124k | Biggest index. Grades each server for license, quality, maintenance. Start here. |
| **mcp.so** | ~21k | Community marketplace. Feeds the Cline in-editor marketplace. |
| **Smithery** | ~27k (now Arcade) | Was hosted endpoints; hosting closed 31 Oct 2026. Now a directory. |
| **PulseMCP** (`pulsemcp.com`) | ~21k | Hand-reviewed, usage estimates. Editorial quality. |
| **mcpservers.org** | ~9.8k | Web front-end of `wong2/awesome-mcp-servers`. Cleaner signal. |
| **Docker MCP Catalog** | ~330 | Signed, containerised, sandboxed. Safest to actually run. |
| **Claude Connectors Directory** | ~1,000 | Requirement: paid Claude plan + developer portal review. |
| `punkpeye/awesome-mcp-servers` | ~4,400 entries, **MIT**, 98k★ | The GitHub list. Plain markdown, forkable, no install tooling. |
| `jaw9c/awesome-remote-mcp-servers` | — | Remote-only. Easier to judge trust — you see whose domain it runs on. |

### Security reality check
MCP servers are **unsandboxed code with access to your machine and credentials**. Of the thousands indexed, a large fraction are single-commit experiments with dead APIs. Glama's letter grades and Docker's signed catalog exist because of this. Never run an unvetted server against production credentials.

---

## Agent-skill directories

The Agent Skills standard (`SKILL.md`) is portable across Claude Code, Codex, Cursor, Copilot, Gemini CLI, OpenCode, Windsurf, and Antigravity. One folder, many agents.

| Directory | Scale | Notes |
|---|---|---|
| `anthropics/skills` | 200k★ | Anthropic's own. Demo-quality, many Apache-2.0. **License varies per skill.** |
| **Skills.sh** (Vercel) | Install leaderboard | `npx skills add <repo>` — the standard installer. |
| `vercel-labs/skills` | MIT, 41k★ | The installer itself. |
| `VoltAgent/awesome-agent-skills` | MIT, 37k★ | 1,000+, explicitly *not* mass-generated. Best curated list. |
| `alirezarezvani/claude-skills` | MIT, 30k★ | 400+ skills across engineering, marketing, finance, C-suite. |
| `obra/superpowers` | MIT, 326k★ | Plan-first development workflow. Highest-signal repo in the space. |
| `hesreallyhim/awesome-claude-code` | NOASSERTION, 59k★ | Commands, hooks, workflows. |
| `davila7/claude-code-templates` | MIT, 34k★ | Templates + CLI. |
| `wshobson/agents` | MIT, 43k★ | 80+ subagent definitions. |
| **Cult of Claude** (`cultofclaude.com`) | ~40k skills, 22k agents | Crawled from GitHub. Free to browse and list. |
| **ClawHub** | Smaller, moderated | VirusTotal scan on every skill. Trust-first. |
| `EthicalML/agent-skills-marketplace` | Apache-2.0 | Institute-maintained, installs into Claude Code + Copilot CLI. |
| **agentskills.io** | — | The open standard spec itself. Read this before authoring. |

### The product opportunity here
Skill directories are **young and low-quality**. Nobody has done for skills what Glama did for MCP: grade them for safety, maintenance, and whether they actually work. An "is this skill safe and does it still run" layer is an unclaimed product in late 2026.

See `03-ai-agents-mcp-skills.md` for the repos themselves.

---

## Niche directories worth bookmarking

- **OpenAlternative** — open-source alternatives to paid SaaS. Submission is a distribution channel.
- **StackShare** — where engineering teams list their stack. Good for dev tools.
- **There's An AI For That / Toolify / FutureTools** — AI tool directories. Skip unless you *are* an AI tool; you'll drown.
- **SideProjectors / 10words / StartupBase** — small, fast, free backlinks.
- **Chrome Web Store / VS Code Marketplace / Figma Community** — if you ship an extension or plugin, *this* is your real directory. The store is the channel.

---

## How to use this for the product, not just the research

Three concrete moves:

1. **Build a vertical directory.** `public-apis` is MIT — you can legally build a paid, verified, categorised API directory on top of it. The moat is freshness and testing, which the original doesn't do.
2. **Sell a submission service.** Every one of these directories has an unmet need: founders hate submitting manually. That's a $99–$299 service, and dozens of people already run it — which proves demand.
3. **Grade a category.** "Which of these 500 tools are actually maintained and safe" is the only question anyone has, and no directory answers it well. Answer it and you own the category.
