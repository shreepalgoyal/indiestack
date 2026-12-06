# Deploying

Live at **https://indiestack.pages.dev**. A push to `main` is the deploy.

| Setting | Value |
|---|---|
| Host | Cloudflare Pages, project `indiestack` |
| Repo | `shreepalgoyal/indiestack`, branch `main` |
| Build command | *(none — `app/` is committed already built)* |
| Output directory | `app` |

There is no build step on the host, so **generated files must be regenerated before you push**. The deploy publishes whatever is in `app/`, which means a change to `catalog.json` on its own ships stale data:

```bash
# after editing catalog.json, app/*.js or scripts/
./scripts/build-data.sh
node scripts/build-pages.js --base=https://indiestack.pages.dev
npm run verify                      # fails if the committed output is out of sync
git add -A && git commit -m "…" && git push
```

`build-pages.js` must run after `build-data.sh`. `npm run verify` runs both and compares hashes against what is committed, so a forgotten rebuild fails locally instead of shipping.

## Previews

Pushing any other branch, or opening a pull request, produces its own `<hash>.indiestack.pages.dev` URL and a PR comment. Check `/about/`, `/method/`, `/check/` and one `/tool/…/` page in both themes on the preview before merging.

## Local

```bash
cd app && python3 -m http.server 4321     # http://localhost:4321
```

## The host config

Cloudflare Pages reads two files that ship with the site:

- `app/_headers` — security and cache headers.
- `app/_redirects` — `/licence`, `/license`, `/licences`, `/licenses` → `/check/`, and `/tools` → `/`.

Both are part of the artifact, not the host, so they deploy with it and stay versioned with the routes they describe.

The output is plain static files, so any folder host will serve it. There is deliberately no committed `vercel.json` or `wrangler.jsonc`: a second host config becomes a second copy of the redirects and headers, and the two drift. If you move host, write that host's config at that point.

## Running your own copy

`app/config.js` is the only file with details that belong to a deployment.

| Field | What it does | Required? |
|---|---|---|
| `siteUrl` | Canonical URLs, the sitemap, share links. No trailing slash | Yes |
| `author` | Shown on `/about/` | Yes |
| `contact` | Where corrections go: an email address or a URL. This deployment uses a GitHub issue form, because a correction path that works beats an address that bounces | Yes |
| `analyticsDomain` | Loads Plausible for that domain | No — empty loads nothing |
| `emailEndpoint` | Any URL that accepts `POST {"email": "..."}` (Buttondown, Formspree, a Worker) | No — empty keeps the capture form hidden instead of pretending to work |

Then rebuild with your own origin so canonicals and the sitemap agree with it:

```bash
./scripts/build-data.sh
node scripts/build-pages.js --base=https://your.domain
```

## What the static output buys

116 indexable URLs, `SoftwareSourceCode` structured data per tool, canonical links, Open Graph tags, and a `robots.txt` that points at the sitemap. The single-page version had one URL and none of that.
