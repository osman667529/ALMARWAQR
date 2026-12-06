#!/usr/bin/env python3
"""Elmarwa — build helper. Run this after ANY edit to index.html (or sw.js) and before uploading.

    python3 build.py             # recompute CSP hashes + bump build/cache version
    python3 build.py --no-bump   # recompute CSP hashes only

Why: the Content-Security-Policy allows the inline <script> blocks by sha256 hash.
Editing any character of an inline script invalidates its hash, and the browser then
silently refuses to run that script — the app breaks with no visible error.
This script recomputes the six hashes and, unless --no-bump, raises
<meta name="build"> and the service-worker CACHE version so installed users are offered
the update (the app serves its page from cache first, so a stale build number means
nobody ever sees the new version).
"""
import base64
import hashlib
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
INDEX = os.path.join(HERE, "index.html")
SW = os.path.join(HERE, "sw.js")


def main():
    bump = "--no-bump" not in sys.argv
    html = open(INDEX, encoding="utf-8").read()

    m = re.search(r"script-src([^;]*);", html)
    if not m:
        sys.exit("no script-src directive found in index.html")
    old = re.findall(r"'sha256-([^']+)'", m.group(1))

    blocks = re.findall(r"<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>", html, re.S)
    new = [base64.b64encode(hashlib.sha256(b.encode()).digest()).decode() for b in blocks]

    old_list = " ".join("'sha256-%s'" % h for h in old)
    new_list = " ".join("'sha256-%s'" % h for h in new)
    if old_list not in html:
        sys.exit("could not find the current script-src hash list")
    if old_list != new_list:
        html = html.replace(old_list, new_list)
        print("CSP: %d hash(es) updated" % len([1 for a, b in zip(old, new) if a != b]))
    else:
        print("CSP: already correct (%d scripts)" % len(new))
    if len(old) != len(new):
        print("CSP: WARNING script count changed %d -> %d" % (len(old), len(new)))

    if bump:
        bm = re.search(r'<meta name="build" content="v(\d+)">', html)
        if not bm:
            sys.exit("no <meta name=\"build\" content=\"vNN\"> found")
        n = int(bm.group(1)) + 1
        html = html.replace(bm.group(0), '<meta name="build" content="v%d">' % n)
        print("build: v%d -> v%d" % (n - 1, n))
        if os.path.exists(SW):
            sw = open(SW, encoding="utf-8").read()
            sw2 = re.sub(r'(const CACHE = "almarwa-app-v)\d+(";)', r"\g<1>%d\g<2>" % n, sw)
            if sw2 != sw:
                open(SW, "w", encoding="utf-8").write(sw2)
                print("sw.js: CACHE -> almarwa-app-v%d" % n)
            else:
                print("sw.js: WARNING could not find CACHE version line")

    open(INDEX, "w", encoding="utf-8").write(html)
    print("done — upload index.html%s and open the site once while online" % (", sw.js" if bump else ""))


if __name__ == "__main__":
    main()
