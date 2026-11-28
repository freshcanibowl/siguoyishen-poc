# Build 37 — Real Manage UI, Mobile Browser E2E & Android RC Gate

## Source branch
`integration/build36-ui-safety-mobile-gates`, Draft PR #1, based on `siguoyishen-poc` b703321. This remains a **synthetic demonstration**, not a new ACE/PAIR/AI Missy clinical integration.

## Implemented
- The actual `index.html` includes a `Manage` control and `tab-manage` routed by `app.js`.
- `manage.js` offers four independent display-only modules: glucose, blood pressure, lipids and renal care, with Chinese, English and Malay labels. Manage choices are stored in a separate local demo-only key `sgk-demo-modules-v1` with schema validation; invalid data restores safe defaults. Home shows the selected module names. This does not touch `state.ckd`, clinical rule definitions, permission/Consent, underlying clinical records or the Build34/35 data contract.
- `sw.js`, `scripts/stage-web.cjs` and `android-setup.sh` include `manage.js`, so the existing Capacitor shell picks it up.
- `tests/build37-manage-integration.test.cjs`: DOM/script contract checks and no-clinical-network assertions.
- `e2e/build37-browser.cjs`: actual Playwright Chromium at 390×844 testing demo login, Manage navigation, individual toggles, browser reload, ZH→EN→BM rendering, home selection, unchanged CKD demo state, no fabricated ACK and JS errors.
- `.github/workflows/build37-mobile-e2e.yml`: two independently required jobs, Chromium and fresh Android Gradle `assembleDebug`, with Android debug APK artifact only on success. No release signing, store publishing, hospital network or production deployment. CI runner is pinned to Ubuntu 24.04 following failures in the default 26.04 runner.

## Known limitations and risks
1. Tailwind styling still depends on a CDN. Service-worker caching of JS/HTML alone **does not prove offline CSS fidelity**. Offline-styles gate is **HOLD** pending local compiled Tailwind CSS and true airplane-mode test.
2. Original page contains hard-coded demo clinical thresholds, medication and fluid guidance; these require qualified clinical review before real-world use. It is not a diagnosis or personalized prescription.
3. PoC `localStorage` holds demo data only, not encrypted patient storage. The demo login role buttons are not authentication; family/clinic connections are not implemented.
4. Display modules do not suppress underlying medical safety messaging or change ACE/PAIR deterministic escalations.
5. No evidence that this branch has been installed on a physical Android device. GitHub-generated debug APK alone is not a device test or production app.
6. The original repository's debug APK predates Build37 and should never be presented as current Build37 output.
7. CircleCI config is committed, but no verified CircleCI execution or deployment is shown.
8. No cross-repository merges have been made. AI Missy Build34/35 security gates stay in their own repo.

## Required acceptance
- Source regression: `npm run check` PASS (includes Build36 + Build37 tests).
- Real Chrome: `node e2e/build37-browser.cjs` PASS against the actual index.html.
- Android: `npm ci; npm run build:web; npx cap sync android; cd android; ./gradlew assembleDebug` PASS, plus artifact digest.
- Offline styling, keyboard/screen-reader review, Windows/Android hands-on acceptance: NOT VERIFIED until actually performed.
- Before merge to `main`: fix the remaining demo-only copy and clinical content issues, verify actual browser/mobile gates, and obtain explicit approval for publication.

## Why Continue vs Stop/Kill Criteria
| Why Continue | Stop/Kill |
|---|---|
| Reuse existing Capacitor project, no second app scaffold | Build produces APK with missing `manage.js` |
| Four conditions selectable without data/consent effects | Toggle accidentally changes consent, CKD rules or records |
| Real browser and Gradle gates independently measured | CI problems misrepresented as successful Android tests |
| No backend or fake remote sync | UI claims hospital transfer or family account linkage |

**GO**: synthetic UI engineering after tests pass.
**HOLD**: offline CSS, device verification, clinical text review, actual CircleCI deploy.
**NO-GO**: clinical deployment and patient data integration.
