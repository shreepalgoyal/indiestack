# 03 — AI agents, MCP servers, and agent skills

The fastest-moving category, and the one with the most license landmines. Treat every entry as "verify before shipping."

License values below verified via GitHub API on **2026-11-26** where a value is shown.

---

## Agent skills — the portable capability format

A skill is a folder with a `SKILL.md`: YAML frontmatter (name + description the agent matches against) and markdown instructions. The **Agent Skills** standard is now open, so one skill runs in Claude Code, Codex, Cursor, Copilot, Gemini CLI, OpenCode, Windsurf, and Antigravity.

Install paths, for reference:

| Tool | Project path | Global path |
|---|---|---|
| Claude Code | `.claude/skills/` | `~/.claude/skills/` |
| Codex | `.agents/skills/` | `~/.agents/skills/` |
| Cursor | `.cursor/skills/` | `~/.cursor/skills/` |
| Gemini CLI | `.gemini/skills/` | `~/.gemini/skills/` |
| Copilot | `.github/skills/` | `~/.copilot/skills/` |
| Antigravity | `.agents/skills/` | `~/.gemini/config/skills/` |

### The repos

| Repo | License | ★ | What it is |
|---|---|---|---|
| `obra/superpowers` | **MIT** | 326k | Plan-first development methodology as skills. The single highest-signal repo in the space. |
| `anthropics/skills` | **per-skill** | 200k | Anthropic's demos: docx, pptx, xlsx, doc-coauthoring, MCP builder. Many Apache-2.0, some not. **Check each skill's folder.** |
| `hesreallyhim/awesome-claude-code` | NOASSERTION | 59k | Commands, hooks, workflows. Read the LICENSE. |
| `wshobson/agents` | **MIT** | 43k | 80+ subagent definitions, production-shaped. |
| `vercel-labs/skills` | **MIT** | 41k | The `npx skills` installer. Use this to pull anything else. |
| `VoltAgent/awesome-agent-skills` | **MIT** | 38k | 1,000+ curated, explicitly not mass-generated. Best index. |
| `davila7/claude-code-templates` | **MIT** | 34k | Templates + CLI. |
| `alirezarezvani/claude-skills` | **MIT** | 30k | 400+ skills, engineering → marketing → finance → C-suite. Claims 824 stdlib-only Python tools. |
| `EthicalML/agent-skills-marketplace` | **Apache-2.0** | — | Institute-maintained. Installs into Claude Code *and* Copilot CLI. |

### Install

```bash
# Any agent, any repo
npx skills add alirezarezvani/claude-skills

# Claude Code plugin marketplace
/plugin marketplace add obra/superpowers
/plugin install <plugin>@superpowers
```

### The license trap in skills
`anthropics/skills` is **not one license**. Individual skill folders carry their own terms, and some assets inside them are restricted. If you plan to redistribute skills — in a paid bundle, a course, a template pack — you must check folder by folder. The repo README saying "many are Apache-2.0" is not a grant for the ones that aren't.

---

## MCP servers

The protocol that lets an agent call real tools. There are 100k+ indexed; maybe 300 are worth running.

### The ones that actually earn their place

| Server | What it does | Why indie builders care |
|---|---|---|
| **Context7** | Live library docs into context | Stops the model writing APIs from 2023 |
| **Playwright MCP** | Browser control | Real end-to-end testing and scraping |
| **Postgres / Supabase** | Schema + query access | Agent can reason about your real data model |
| **GitHub** | Issues, PRs, code search | Turns the agent into a teammate |
| **Filesystem** | Scoped file access | The base primitive |
| **Firecrawl** | Web → clean markdown | Research and content pipelines |
| **Exa** | Neural web search | Better than keyword search for discovery |
| **Sentry** | Error context | Agent debugs real production errors |
| **Stripe** | Products, customers, invoices | Revenue-aware agents |
| **Linear / Notion / Slack** | Workflow surfaces | Makes agents usable by non-devs |

```bash
# The safe, boring, correct way to add one
claude mcp add playwright -- npx @playwright/mcp@latest
```

### Registries
See `01-discovery-directories.md` for the full comparison. Short version:
- **Publish** to the Official Registry (`registry.modelcontextprotocol.io`) — it propagates downstream.
- **Research** on Glama (license/quality/maintenance grades) or PulseMCP (hand-reviewed, usage estimates).
- **Run safely** from the Docker MCP Catalog — signed, containerised, sandboxed.

---

## Agent frameworks and SDKs

| Repo | License | ★ | Best for |
|---|---|---|---|
| `vercel/ai` | **Apache-2.0** | 28k | The AI SDK. Streaming, tool calling, provider abstraction. Default for web products. |
| `langchain-ai/langgraph` | MIT (verify) | — | Stateful graph agents. Heavy but powerful. |
| `crewaiinc/crewai` | MIT (verify) | — | Role-based multi-agent. Fast to prototype. |
| `pydantic/pydantic-ai` | MIT (verify) | — | Type-safe Python agents. Best DX in Python. |
| `mastra-ai/mastra` | Apache-2.0 (verify) | — | TypeScript agent framework with workflows + evals. |
| `openai/openai-agents-python` | MIT (verify) | — | First-party, minimal, handoffs. |
| `browser-use/browser-use` | **MIT** | 122k | Agentic browser automation. MIT means you can build a paid product on it. |
| `firecrawl/firecrawl` | **AGPL-3.0** | 210k | Web→markdown at scale. Best quality; **run as a service, never fork.** |
| `microsoft/playwright` | **Apache-2.0** | 101k | Browser automation, the reliable substrate under everything. |

**Pattern that works:** `vercel/ai` (Apache) for the app layer + `browser-use` (MIT) or Playwright (Apache) for actions + an AGPL scraper like Firecrawl as a *separate hosted service*. Your product stays clean; you still get best-in-class extraction.

---

## Evals and quality (the part everyone skips)

An agent you can't measure is a demo, not a product.

- **Promptfoo** (MIT) — prompt/agent evals in YAML, runs in CI.
- **LangSmith / Braintrust / Langfuse** — tracing. Langfuse is open source (MIT core) and self-hostable.
- **Inspect** (UK AISI, MIT) — rigorous eval framework.
- **OpenAI Evals** — reference implementations.

The minimum viable eval set for a paid agent product: 20 real tasks, a pass/fail rubric, run on every prompt change. If you can't say "we went from 14/20 to 18/20," you don't have a product, you have a vibe.

---

## Where the money is in this category

1. **Skill packs for a vertical.** "Skills for accounting firms" or "skills for Shopify ops." The format is free, the domain knowledge isn't. MIT-compatible if you author from scratch.
2. **MCP server for an API that doesn't have one.** Every SaaS with an API and no MCP server is a gap. Build it, publish to the Official Registry, and it becomes a distribution channel for your paid product.
3. **A safety/quality layer.** Skills and MCP servers are unvetted. Grading, scanning, and certifying them is unclaimed territory.
4. **Agent observability.** Self-hosted Langfuse + a good dashboard is a product for teams who can't send traces to a US vendor.
