# Build 36 — AI Missy × PAIR × ACE UI Migration and Mobile Gate

## Decision
Source baseline: [siguoyishen-poc b703321](https://github.com/freshcanibowl/siguoyishen-poc/commit/b703321925580402bccb5c86c9c08ba869d28d8c). That commit **only changes documentation**. The related AI Missy [draft PR #5](https://github.com/freshcanibowl/ai-missy-offline-qvac/pull/5) contains the Build 34/35 contract-gate work. **Do not merge the two repositories' main branches or copy clinical data adapters automatically.**

This Build 36 PR is isolated to the `siguoyishen-poc` UI code. No writes to ACE, PAIR or AI Missy repositories. No healthcare data sync, login, authorization, clinician relationship, medicine recommendation or real hospital connection has been added.

## Review of the current PoC
- Existing: 4 navigation tabs, middle camera affordance, Mandarin/English/Bahasa Malaysia strings, quick vitals demo, caregiver demo, emergency/sick-day mockup, medication/water buttons, Capacitor 8 Android project, `android-setup.sh`, `capacitor.config.json` (`webDir=www`), preexisting debug APK.
- Blocking finding: previous `flushOutbox()` turned local entries into `synced=true` without making a network request. Badge and alert were falsely reporting successful sync. **Fixed** by retaining all entries locally as unacknowledged and removing remote-success messaging.
- Blocking finding: a named hospital or clinic was displayed as **linked** without evidence of integration. **Fixed** visible connection labels and synthetic family-feed claims.
- Important residuals: scripted causal claims and medication/water advice, 15-15 emergency UI and hard-coded measurement thresholds need qualified clinical and user testing; DO NOT publish as clinical advice. Historical lab examples with names of actual providers also remain clearly demo-only and should be anonymized before any external pilot.
- Login buttons only select demo roles; they are not authentication.
- Original `package.json` had a failing placeholder test command; replaced with executable Node tests and reproducible asset staging.
- Existing APK predates this branch's changes; it is **not** evidence of this UI revision building or running on Android.
- Current Tailwind styling loads via remote CDN, so offline UI presentation is not guaranteed. Local/offline CSS bundling is a separate HOLD gate. The service worker does not resolve that dependency.
- Existing JS sets localStorage, which is not a clinically approved data store, and has no encrypted, multi-user identity separation.

## Healthcare design research (sources; not copied)
1. [NHS App design system](https://design-system.nhsapp.service.nhs.uk/): task-first service pages, explicit proxy/user context, accessible components. Proposed adoption: today's tasks as first tab; family access as a different role, never implied by a visual badge.
2. [NHS inclusive design research](https://nhsd-proxy.openprescribing.net/blog/design-matters/2025/making-sure-the-nhs-app-works-for-everyone): user interviews, card sorting and iterative accessibility testing. Proposed adoption: test Chinese, English and BM labels with Malaysian seniors and caregivers.
3. [NN/g senior UX report](https://www.nngroup.com/reports/senior-citizens-on-the-web/): age-aware interfaces and direct usability research. Proposed adoption: large targets, obvious navigation, low memory demand, avoid relying only on icons.
4. [W3C WCAG2Mobile draft](https://www.w3.org/TR/wcag2mobile-22/): consistent navigation and mobile accessibility. Proposed adoption: reduced motion, descriptive status text, focus outlines and screen-reader checks.
5. [2025 chronic illness UX study](https://pmc.ncbi.nlm.nih.gov/articles/PMC12733319/): shared app backbone with disease-specific personalization. Proposed adoption: Manage section toggles for diabetes, BP, lipids, kidney; none should silently create clinical permissions.
6. [2025 diabetes app usability systematic review](https://www.jmir.org/2025/1/e71567): gaps between accessibility guidelines and real-world implementations. Proposed adoption: independent usability + safety review rather than awarding ourselves a UX pass.

**Reference is not endorsement:** these are examples and research findings, not proof the PoC is comparable or medically validated. Do not copy copyrighted images or branded UI.

## Proposed UX architecture (next UI slice, not yet built)
Today (one prioritized task) → Manage (per-condition opt-in) → Trends (with source, date, unit and confirmation state) → Family (access requests and sharing status) → Help (clear emergency advice, not an autonomous triage algorithm). Primary paths should be no more than 3 interactions for common tasks and must be measured with real participants.

Manage toggles: diabetes, hypertension, lipids, renal care. Disabling a module hides it from daily navigation only; it must not delete user records, revoke consent or disable safety messaging. Privacy/consent require separate explicit decisions and audited persistence before deployment.

## Build and CI
```bash
node --version
npm run check
npm run build:web
npx cap sync android    # Android SDK/native build not executed by this PR's CI
```
CI provides `.circleci/config.yml` and a parallel GitHub Actions job on PR. It validates Node syntax, six local-only safety tests and stages files in `www/`. It **does not build an APK, deploy to any web host or publish to Play Store**. For Android debug, use an authorized SDK/JDK environment, inspect Android manifest, and run manual/automated device tests against newly compiled APK.

## Build 34/35 integration constraints
- No `ACE` or `PAIR` API endpoint.
- No `SYN-PAIR-ACK` interpretation as real receipt.
- No status regrading by AI; PAIR's deterministic escalation stays authoritative.
- PoC outbox remains local-only; introducing provenance/unit/confidence/confirmation fields is not permission to transmit.
- Real data: NO-GO. External production deployment: HOLD.

## Decision
| Why Continue | Stop/Kill Criteria |
| --- | --- |
| Patient-facing UI and Android base already exist | Simulated login, sync or clinic relationship presented as real |
| Build 34/35 contract map exists | Ungrounded intake / ACK wired to real patient data |
| Can prove local UI regressions with CI | Tests passing presented as Android clinical certification |
| Can research accessible senior-first patterns | UI colors interpreted as medical diagnosis |

**UI design-reference and isolated synthetic fixes: GO pending CI.**
**Actual Android build, offline fidelity, brand/IP audit and staging deployment: HOLD.**
**PAIR/ACE clinical data integration and real-patient operation: NO-GO.**
