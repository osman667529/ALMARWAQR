# Security notes for this repo

Operational facts that are easy to forget and cause real breakage.

## The CSP is hash-based, so inline scripts cannot be edited casually

`index.html` allows scripts only by SHA-256 hash (`script-src 'sha256-…'`, no
`'unsafe-inline'`, no `'self'`). If an inline `<script>` changes and its hash is
not recomputed, the browser silently refuses to run that script; the app comes up
half-dead with only a console error.

After **any** edit inside an inline script, run:

    python3 tools/csp-hash.py          # rewrites script-src from the actual scripts
    python3 tools/csp-hash.py --check  # exits 1 if the file is stale

Worth wiring into a pre-commit hook or CI so it cannot be forgotten.

## GitHub Pages ignores `_headers`

`_headers` uses Netlify / Cloudflare Pages syntax. GitHub Pages does not read it
and cannot set response headers. Verify with:

    curl -sI https://osman667529.github.io/ALMARWAQR/ | grep -iE 'x-frame|content-security|x-content-type'

Nothing comes back. So on GitHub Pages the only security policy in force is the
`<meta>` CSP in `index.html`, plus the frame check at the top of the first inline
script. `_headers` is kept correct so that moving to a host that reads it is a
drop-in improvement.

A `<meta>` CSP cannot carry `frame-ancestors`, `report-uri`, `report-to` or
`sandbox`. That is why the app hides itself when `top !== self`.

## The APK download link depends on the release asset name

`APK_URL` in `index.html` is
`https://github.com/osman667529/ALMARWAQR/releases/latest`, the releases page
itself, not a direct asset path. The newest release currently publishes an asset
named `almarwa.apk`, so the page loads and the download works.

Because the link is the releases page rather than a fixed asset path, a renamed
asset does not break it; the user lands on the latest release and picks the APK.
If you ever switch `APK_URL` to `releases/latest/download/<name>`, keep `<name>`
in sync with the asset on every release, or the link will 404.

Note that `releases/latest/download/<fixed-name>` is a mutable pointer: whoever can
publish a release can replace the APK that every user is told to install. The app
does not verify a signature or hash. Keep the signing key offline, and consider
publishing a SHA-256 next to the download.

## Keep the Android application id stable

The published APK has `package="io.github.osman667529.twa"`. That id is the one that
must be built from now on, so updates keep landing on existing installs:
`android-app/capacitor.config.json` (`appId`), the Kotlin package in
`android-app/extras/kotlin/NextPrayerWidget.kt`, and `PKG_DIR` in
`android-app/extras/apply-android-extras.sh` all use it.

Changing the id later installs a *different* app: existing installs never receive
it, and users end up with two icons and no data.

The signing certificate of the published APK has SHA-256
`8E:1D:88:90:75:86:92:87:3E:58:20:85:4C:EB:F5:DF:D3:96:4A:17:D0:F9:CF:C6:33:BE:C5:02:1B:75:16:60`.
Back up that keystore; losing it means no further updates, only a new install.

## Account data and Android backup

Accounts live in WebView `localStorage` (`auth_users`: per-user salt plus a
PBKDF2-SHA256 hash; `auth_session`: the unlocked session). With
`android:allowBackup="true"` that whole data directory is included in the user's
Google Drive auto-backup, so the hashes leave the device.

`android-app/extras/apply-android-extras.sh` now sets
`android:allowBackup="false"` and `android:usesCleartextTraffic="false"`. If you
ever want backup back, keep `app_webview` out of it with `fullBackupContent` rules
instead of re-enabling the whole directory.

The login wall is a screen lock, not a security boundary: anything that can write
`localStorage` (devtools, another same-origin page, a future XSS) can set
`auth_session` and be inside, and every account's data sits under the same origin.
There is nothing valuable behind it today, so this is a design statement rather
than a bug; real multi-device accounts need the Firebase path
(`<meta name="fb-key">`), which is already implemented.

## Fonts are self-hosted; do not add Google Fonts back

`fonts.css`, `fonts/` (15 woff2 files, 344 KB) and `precache.json` are committed.
`index.html` links `fonts.css` only, and the CSP no longer allows
`fonts.googleapis.com` or `fonts.gstatic.com` in `style-src`/`font-src`. There are
zero references to either host left in the tree.

If the font set ever needs to change, regenerate with `build-offline.py` (its
font and precache steps only -- its first step re-downloads and overwrites
`quran.json`), and dedupe `precache.json`, since several `@font-face` blocks share
one woff2 file.

## Bump the build version on every release that must reach installed users

The page caches itself in the service worker and only swaps the cached copy when
the user taps "update now". That prompt appears only when `meta[name="build"]` in
the freshly fetched page differs from the cached one. Bump it, and the `CACHE`
name in `sw.js`, together -- otherwise a security fix never reaches anyone who
already has the app installed.

Current: `content="v48"` and `almarwa-app-v48`.
