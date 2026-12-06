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

    # External same-origin scripts (js/*.js) are allowed by the same hash rule: the hash
    # goes into script-src AND into the tag's integrity attribute, which is what makes a
    # hash source apply to an external file. Both are recomputed here on every build, so a
    # content change can never leave a stale hash behind silently.
    ext = []
    for mm in re.finditer(r'<script\b[^>]*\bsrc="([^"]+)"[^>]*>', html):
        src = mm.group(1)
        if src.startswith("http") or src.startswith("//"):
            continue
        path = os.path.join(HERE, src)
        if not os.path.exists(path):
            sys.exit("missing external script: %s (referenced from index.html)" % src)
        h = base64.b64encode(hashlib.sha256(open(path, "rb").read()).digest()).decode()
        ext.append((src, h))

    for src, h in ext:
        tag = re.compile(r'<script\b([^>]*\bsrc="%s"[^>]*)>' % re.escape(src))
        def fix(mo, h=h):
            attrs = re.sub(r'\s+integrity="[^"]*"', "", mo.group(1))
            return '<script%s integrity="sha256-%s">' % (attrs, h)
        html, n_sub = tag.subn(fix, html)
        if n_sub != 1:
            sys.exit("could not set integrity on %s (%d tags matched)" % (src, n_sub))

    old_list = " ".join("'sha256-%s'" % h for h in old)
    new_list = " ".join("'sha256-%s'" % h for h in new + [h for _s, h in ext])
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

    # verify what we are about to ship: every external script's hash must be in script-src
    final = re.search(r"script-src([^;]*);", html)
    have = set(re.findall(r"'sha256-([^']+)'", final.group(1))) if final else set()
    for src, h in ext:
        if h not in have:
            sys.exit("CSP check failed: %s hash is not in script-src" % src)
        tag_now = re.search(r'<script\b[^>]*\bsrc="%s"[^>]*>' % re.escape(src), html)
        if not tag_now or ('integrity="sha256-%s"' % h) not in tag_now.group(0):
            sys.exit("integrity check failed for %s" % src)
        print("CSP: %s %d KB hashed" % (src, round(os.path.getsize(os.path.join(HERE, src)) / 1024)))

    open(INDEX, "w", encoding="utf-8").write(html)
    print("done — upload index.html%s and open the site once while online" % (", sw.js" if bump else ""))


if __name__ == "__main__":
    main()
