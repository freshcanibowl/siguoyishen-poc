# Build 38 — Offline CSS & Android Device Acceptance Gate

## Scope
This continues Build 37 on the existing `integration/build36-ui-safety-mobile-gates` branch, Draft PR #1. No merge to main, no clinical API, no real users/patient data or app-store release.

## Implemented
- Removed the runtime `https://cdn.tailwindcss.com` loader from `index.html`; replaced with a local `styles/app.css` stylesheet.
- Added `tailwind.config.cjs` scanning `index.html`, `app.js`, `manage.js`, `knowledge.js` (including dynamic template strings). Source directives live in `styles/input.css`.
- Added `npm run build:css`, using pinned `tailwindcss@3.4.17` CLI. `npm run build:web` **always recompiles** styles before copying them to the Capacitor `www/styles/app.css` folder. Build-time network access to fetch CLI is allowed; app runtime should not need a CDN.
- Updated PWA app-shell cache to `sgk-poc-v3`, caching `styles/app.css` and other required scripts.
- Updated the existing Android setup shell and GitHub CI to require compiled CSS in the generated APK, with a SHA-256 checksum for the actual APK.
- Added `tests/build38-offline-css.test.cjs` for static source/packaging gates and `e2e/build38-offline.cjs` for **real Chromium offline mode**: install SW while online, confirm cached stylesheet and computed CSS, disable network, reload, enter demo role, navigate Manage, toggle a module, reload again and confirm that data and styles still render without network.

## Evidence standard
Successful code checks do NOT establish offline behavior. Claim the Offline CSS Gate PASS only on a **completed, successful Chromium run** with the `BUILD38_OFFLINE_CHROMIUM=PASS` log and a successful build:web. Claim Android compiled APK PASS only after Gradle success **and** verification of `assets/public/styles/app.css` inside the APK. The APK checksum and artifact can be used to distinguish builds.

## Device acceptance — NOT RUN in cloud CI
A debug APK built on GitHub Actions does NOT establish installation or interaction on a physical device. The person testing a real Android phone must:
1. Install the exact new Build38 APK artifact. Verify its SHA-256 against the checksum in the same run's artifact.
2. Launch in airplane mode (Wi-Fi and cellular data both off) and verify all four navigation tabs, Manage, tri-lingual rendering, font scaling, complete background/text rendering and large touch targets. Capture screen evidence and Android version.
3. Toggle each care module, force-close app, relaunch offline and ensure the display preferences persist. Verify the safety/demo banner and that no patient or clinic connection is falsely implied.
4. Inspect network traces when reconnected; verify no upload, no external clinical call and no invented synchronization acknowledgements.
5. Test screen reader / TalkBack, contrast, keyboard focus, low-end device performance and high font scale. Record actual observations, NOT hypothetical results.
6. Do not import real health data. Never use the mock emergency or medication features to advise real patients.

## Red-team release gates
| Gate | Status until evidence |
|---|---|
| Pinned local Tailwind compilation | PENDING CI |
| Real Chromium browser offline styling | PENDING CI |
| Fresh Android APK with embedded stylesheet and SHA-256 | PENDING CI |
| Android real physical-device offline UX | HOLD — NOT RUN |
| Clinical text, medications, thresholds and Malaysia law/privacy review | HOLD |
| Genuine ACE/PAIR authorization, intake/ACK and patient ownership | NO-GO |
| Merge main / CircleCI production deployment | HOLD |

**Why Continue:** eliminate the remaining CSS CDN dependency and verify offline usability and packaged resources.
**Stop/Kill:** any external CSS dependency during runtime, failed offline reload, missing stylesheet in the APK, unverified medical assumptions or claims of actual device testing without evidence.

No deployment or signing has been performed by this build.
