# Maintaining

The catalogue is only worth what its audit date says. This is the upkeep that keeps that date honest, plus the check suite that has to stay green.

## Before every push

```bash
npm run verify     # 68 licence-engine tests + integrity + "generated output in sync"
```

CI runs the same thing on Node 20 for every push and pull request (`.github/workflows/check.yml`). A red badge means the deploy is not trustworthy yet, not that the test is flaky.

## Monthly — refresh the metadata

Stars, archive status and last-push dates for all 112 entries, through your `gh` login so the limit is 5,000 requests/hour:

```bash
gh auth login
./scripts/refresh-metadata.py --dry-run     # preview
./scripts/refresh-metadata.py
./scripts/build-data.sh
node scripts/build-pages.js --base=https://indiestack.pages.dev
```

## Once, and after adding entries — the licence links

Every tool page links to the exact file it was judged from, so the evidence is one click from the verdict:

```bash
./scripts/fetch-license-urls.py
```

## Monthly — re-audit the licences

```bash
GITHUB_TOKEN=ghp_xxx ./scripts/audit.sh     # the token lifts the 60 req/hour limit
```

It writes `audit-YYYY-MM-DD.csv` with the current licence, stars, archive flag and last push for every entry. Diff it against `catalog.json`: any repo whose licence changed needs a new verdict, a regenerated page, and a note on the entry explaining the change.

One repo by hand:

```bash
gh api repos/OWNER/REPO --jq '{license: .license.spdx_id, stars: .stargazers_count, archived: .archived, pushed: .pushed_at}'
```

## Why monthly

Projects relicense. HashiCorp, Elastic and MongoDB all moved off their open licences, and the same happens at small scale every month. The version you audited is the version you can rely on — a `git pull` can silently change your obligations. The checker's drift detection exists to catch exactly that, but it can only compare against a label that was once true.
