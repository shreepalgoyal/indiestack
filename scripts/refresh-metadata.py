#!/usr/bin/env python3
"""Refresh stars / archived / last_push for every entry in catalog.json.

Uses the `gh` CLI so it inherits your authenticated 5,000 req/hour budget
instead of the 60/hour anonymous limit that `audit.sh` falls back to.

    gh auth login          # once
    ./scripts/refresh-metadata.py            # write changes
    ./scripts/refresh-metadata.py --dry-run  # report only

Reports licence drift and newly-archived repos; never rewrites `license`
or `commercial` automatically, because a licence change is a judgement call.
"""

import json
import subprocess
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "catalog.json"

FIELDS = ("stargazers_count,archived,pushed_at,license,full_name")


def gh(path):
    out = subprocess.run(
        ["gh", "api", f"repos/{path}", "--jq", "{" + FIELDS + "}"],
        capture_output=True, text=True,
    )
    if out.returncode != 0:
        msg = (out.stderr or "").strip().splitlines()
        raise RuntimeError(msg[-1] if msg else "gh api failed")
    return json.loads(out.stdout)


def main():
    dry = "--dry-run" in sys.argv
    data = json.loads(CATALOG.read_text())
    entries = data["entries"]

    changed, drift, archived_new, failed = 0, [], [], []
    today = date.today().isoformat()

    for i, e in enumerate(entries, 1):
        name = e["name"]
        try:
            r = gh(name)
        except Exception as exc:  # noqa: BLE001 - report and continue
            failed.append((name, str(exc)))
            print(f"[{i:3}/{len(entries)}] FAIL {name}: {exc}", file=sys.stderr)
            continue

        stars = r.get("stargazers_count")
        archived = bool(r.get("archived"))
        pushed = (r.get("pushed_at") or "")[:10] or None
        spdx = (r.get("license") or {}).get("spdx_id")

        if spdx and spdx != "NOASSERTION" and spdx not in e["license"]:
            drift.append((name, e["license"], spdx))
        if archived and not e.get("archived"):
            archived_new.append(name)

        before = (e.get("stars"), e.get("archived"), e.get("last_push"))
        if stars is not None:
            e["stars"] = stars
        e["archived"] = archived
        e["last_push"] = pushed
        if (e["stars"], e["archived"], e["last_push"]) != before:
            changed += 1

        print(f"[{i:3}/{len(entries)}] {name:<45} {stars or '?':>7}★  "
              f"{'ARCHIVED' if archived else 'active':<8} {pushed or '?'}")

    if not dry:
        data["_meta"]["refreshed"] = today
        CATALOG.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")

    print(f"\n{len(entries)} entries · {changed} updated · {len(failed)} failed")
    if archived_new:
        print("newly archived: " + ", ".join(archived_new))
    if drift:
        print("\nlicence drift (catalog label → GitHub spdx_id):")
        for name, was, now in drift:
            print(f"  {name}: {was!r} → {now!r}")
    if failed:
        print("\nfailed:")
        for name, why in failed:
            print(f"  {name}: {why}")
    if dry:
        print("\n(dry run — catalog.json untouched)")
    else:
        print("\nnow run ./scripts/build-data.sh")


if __name__ == "__main__":
    main()
