#!/usr/bin/env python3
"""Rewrite the sha256 hashes in index.html's <meta> CSP from the inline scripts.

The page's CSP allows scripts by hash only (no 'unsafe-inline', no 'self'), so the
moment an inline <script> changes, its hash must be recomputed or the browser
refuses to run that script -- silently, with only a console error. Run this after
every edit to an inline script:

    python3 tools/csp-hash.py            # rewrite index.html
    python3 tools/csp-hash.py --check    # exit 1 if the file is stale
"""
import base64
import hashlib
import re
import sys

PATH = "index.html"
META = re.compile(r'(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(")', re.S)
SCRIPT = re.compile(r"<script\b[^>]*>(.*?)</script>", re.S)
HASH = re.compile(r"'sha256-[A-Za-z0-9+/=]+'")


def main():
    check = "--check" in sys.argv
    with open(PATH, encoding="utf-8") as f:
        html = f.read()

    m = META.search(html)
    if not m:
        sys.exit("no CSP meta tag found in " + PATH)
    csp = m.group(2)

    bodies = SCRIPT.findall(html)
    if not bodies:
        sys.exit("no inline scripts found")
    hashes = ["'sha256-" + base64.b64encode(hashlib.sha256(b.encode("utf-8")).digest()).decode() + "'"
              for b in bodies]

    start = csp.index("script-src")
    end = csp.find(";", start)
    if end < 0:
        end = len(csp)
    directive = csp[start:end]
    rebuilt = "script-src " + " ".join(hashes)
    if directive == rebuilt:
        print("%d inline scripts, hashes already current" % len(bodies))
        return 0
    if check:
        print("STALE: script-src in the CSP does not match the inline scripts")
        return 1

    csp = csp[:start] + rebuilt + csp[end:]
    html = html[:m.start(2)] + csp + html[m.end(2):]
    with open(PATH, "w", encoding="utf-8") as f:
        f.write(html)
    print("rewrote script-src with %d hashes" % len(bodies))
    return 0


if __name__ == "__main__":
    sys.exit(main())
