#!/usr/bin/env python3
"""Add the exact GitHub URL of each repo's LICENSE file to catalog.json.

GitHub's `/repos/{owner}/{repo}/license` endpoint resolves whatever the file is
actually called (LICENSE, LICENSE.md, COPYING, LICENCE.txt) and returns its
blob URL. That is the link a reader needs to check our work, so we store it once
instead of guessing `/blob/HEAD/LICENSE` and handing out 404s.

    ./scripts/fetch-license-urls.py            # write catalog.json
    ./scripts/fetch-license-urls.py --dry-run  # report only

Uses the `gh` CLI, so it runs on the authenticated 5,000 req/hour budget.
Repos with no licence file are recorded as null, not as a broken link.
"""

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "catalog.json"


def gh(url):
    out = subprocess.run(
        ["gh", "api", url, "--jq", "{html_url: .html_url, path: .path}"],
        capture_output=True, text=True,
    )
    if out.returncode != 0:
        msg = (out.stderr or "").strip().splitlines()
        return None, msg[-1] if msg else "gh api failed"
    return json.loads(out.stdout), None


def main():
    dry = "--dry-run" in sys.argv
    data = json.loads(CATALOG.read_text())
    entries = data["entries"]
    found = missing = failed = 0

    for i, e in enumerate(entries, 1):
        name = e["name"]
        payload, err = gh(f"repos/{name}/license")
        if err:
            # 404 is a real answer: the repo has no licence file
            if "404" in err or "Not Found" in err:
                e["license_url"] = None
                e["license_path"] = None
                missing += 1
                print(f"[{i:3}/{len(entries)}] none  {name}")
            else:
                failed += 1
                print(f"[{i:3}/{len(entries)}] FAIL  {name}: {err}", file=sys.stderr)
            continue
        e["license_url"] = payload.get("html_url") or None
        e["license_path"] = payload.get("path") or None
        found += 1
        print(f"[{i:3}/{len(entries)}] {e['license_path'] or '?':<18} {name}")

    if not dry:
        CATALOG.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")

    print(f"\n{len(entries)} entries · {found} with a licence file · {missing} without · {failed} failed")
    if dry:
        print("(dry run — catalog.json untouched)")


if __name__ == "__main__":
    main()
