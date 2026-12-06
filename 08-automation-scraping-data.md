# 08 — Automation, scraping, and data

The category with the sharpest legal edges. The tools are excellent and mostly permissive; the *act* of scraping is where you can get hurt. Read the last section before you build a business on any of this.

---

## Browsers and agentic automation

| Tool | License | ★ | Use |
|---|---|---|---|
| `microsoft/playwright` | **Apache-2.0** | 101k | The reliable substrate. Testing + scraping. |
| `browser-use/browser-use` | **MIT** | 122k | LLM-driven browser control. MIT means you can build a product on it. |
| **Stagehand** (`browserbase/stagehand`) | MIT (verify) | — | Playwright + natural language actions. Best DX in the category. |
| **Puppeteer** | Apache-2.0 | — | Older, still fine for straightforward scraping. |
| **Selenium** | Apache-2.0 | — | Legacy; only if you must. |

---

## Extraction and crawling

| Tool | License | Note |
|---|---|---|
| `firecrawl/firecrawl` | **AGPL-3.0** | 210k★. Best web→markdown quality. **Run as a separate service, never fork into your app.** |
| **Crawl4AI** | Apache-2.0 (verify) | LLM-friendly crawling, fully open. The license-safe Firecrawl alternative. |
| **trafilatura** | Apache-2.0 | Best-in-class article text extraction. No LLM needed. |
| **Docling** (IBM) | MIT | PDF/DOCX/PPTX → structured markdown. Genuinely good. |
| **MarkItDown** (Microsoft) | MIT | Anything → markdown. Small, sharp. |
| `yt-dlp` | **Unlicense** | Video/audio download. Public domain. |
| **Tesseract** | Apache-2.0 | OCR. Battle-tested, no API cost. |
| **Pandoc** | GPL-2.0+ | Document conversion. Use the CLI — GPL applies to the program, not your documents. |
| `scrapy/scrapy` | BSD-3 | Serious, large-scale crawling framework. |
| **Apify SDK** | Apache-2.0 | Actor model + proxies + a marketplace to sell scrapers on. |

**The license-safe stack:** `trafilatura` (Apache) or Crawl4AI (Apache) + Docling (MIT) + Tesseract (Apache) covers 90% of what people use Firecrawl for, with zero AGPL exposure. Firecrawl is better; it's just not forkable.

---

## Change detection and feeds

| Tool | License | Note |
|---|---|---|
| **changedetection.io** | Apache-2.0 | Watch any page for changes, alert on diff. The single most useful tool for competitive intel and lead signals. |
| **RSSHub** | MIT | Turn almost any site into an RSS feed. |
| **Huginn** | MIT | Agent-based monitoring/automation. Old but genuinely capable. |
| **Windmill** | AGPL-3.0 | Scripts → workflows → internal UIs. |
| `n8n-io/n8n` | Sustainable Use License | Workflow automation. Not MIT — see `00`. |

`changedetection.io` deserves special mention: it turns "monitor 50 competitor pages / job boards / grant listings / regulator filings" into a weekend project. Every "alerts for X" product is a thin layer on top of this.

---

## Data processing

| Tool | License | Note |
|---|---|---|
| **DuckDB** | MIT | Analytical SQL on local files. The indie data warehouse. |
| **Polars** | MIT | Fast dataframes. Beats pandas on everything that matters. |
| **pandas** | BSD-3 | Still the lingua franca. |
| **pgvector** | PostgreSQL license | Vector search inside Postgres. No separate vector DB needed under ~5M rows. |
| **Qdrant** | Apache-2.0 | Dedicated vector DB, self-hostable. |
| **Chroma** | Apache-2.0 | Simpler, embedded-first. |
| **sentence-transformers** | Apache-2.0 | Local embeddings. No API cost, no data leaving your machine. |
| **Apache Airflow** | Apache-2.0 | Overkill for indie, correct at scale. |

**The pragmatic data stack:** DuckDB for analysis, Postgres + pgvector for serving, `sentence-transformers` for embeddings. Total infra cost: one VPS.

---

## n8n vs. the field, plainly

n8n is the most capable and the most popular (212k★), and its **Sustainable Use License** permits using it in your business, including commercially, while forbidding you from offering it as a hosted service to third parties. That's fine for internal automation. It is not fine for "we host n8n and sell automation to clients" without a commercial agreement.

If you need a permissive workflow engine: **Activepieces** (MIT) or **Windmill** (AGPL, run as a service). Different trade-offs, cleaner licenses.

---

## The legal section — read this twice

Scraping is legal in many cases and catastrophic in some. The lines that matter:

**1. `robots.txt` and terms of service.**
`robots.txt` is not law, but ignoring it is evidence of bad faith. ToS violations can be breach of contract — *hiQ v. LinkedIn* narrowed the CFAA argument (scraping public data isn't "unauthorized access"), but a contract claim survived in later cases. You can win the criminal question and still lose the contract one.

**2. Logged-in scraping is a different sport.**
Scraping behind an account you created is much riskier than public pages. It's a ToS breach almost by definition, and it can implicate account-fraud law (CFAA post-*Van Buren* is narrower, but not zero).

**3. Personal data triggers GDPR/CCPA.**
Scraping names, emails, or profiles creates a lawful-basis problem, a retention problem, and a subject-access problem. "It was public" is not a defence under GDPR.

**4. The database right (EU/UK).**
Bulk-extracting a substantial part of someone's database can infringe even when each fact is public. This is separate from copyright and it's aggressively enforced in Europe.

**5. Rate and load.**
Hammering a site is what actually gets you blocked, sued, or both. Rate-limit yourself aggressively, respect `Retry-After`, identify your bot honestly.

**6. Data you don't own, in a product you sell.**
If your paid product's core value is someone else's data, your business has a single point of failure that you don't control. Every major "scrape and resell" business eventually gets a letter. Plan the pivot to first-party data before it arrives.

**A defensible posture:** scrape public data, at low volume, respecting robots, for *derived insight* rather than wholesale republication, and build your moat on what you compute — not on what you copied.

---

## Product opportunities

1. **"Alerts for X" on top of `changedetection.io`.** Competitor pricing changes, new job posts, grant openings, regulator filings, tender notices. One vertical, one alert channel, $29–$99/mo.
2. **A vertical data product.** Public data + `DuckDB` + your analysis + a clean UI. The value is the normalisation and freshness, and it's defensible because it's work.
3. **Document → structured data.** Docling/Tesseract/MarkItDown + an LLM + a schema. Invoices, contracts, lab reports, receipts. Enormous demand, low competition at the indie scale.
4. **Scraper-as-a-product on Apify.** Build actors, list them on Apify's marketplace, get paid per run. Distribution is built in.
5. **A licence-safe Firecrawl alternative.** Apache-licensed extraction with a hosted tier. The AGPL version is better; the market for "no AGPL in my supply chain" is real and underserved.
