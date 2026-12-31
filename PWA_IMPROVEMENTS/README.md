# Track Gainz mobile PWA implementation plan

This is the handoff for work across separate sessions. The section numbers come from the original review. They are stable task IDs, independent of implementation order. This folder records a scope for future work. It does not record any completed implementation.

## How to start a session

Example request to a new agent

> Read AGENTS.md and PWA_IMPROVEMENTS/README.md and PWA_IMPROVEMENTS/4.3-background-route-loading.md. Implement only §4.3. Check the current code and working tree first. Add focused tests, verify the production output, and update the README with the results and any device checks still pending. Leave other sections alone.

1. Read [AGENTS.md](../AGENTS.md) and the requested feature file, including its dependencies and acceptance checks. Use the [feature map](../AI_general_app_context.md#feature-map) if needed.
2. Check `git status --short` and inspect relevant diffs. The repository may have moved on since this review. Preserve unrelated work, including untracked files. Recheck paths and measurements before editing.
3. Implement the requested ID only. The suggested designs below are starting points. Preserve the user decisions and observable behavior if the implementation needs to vary.
4. Run the relevant tests and the shared checks at the end of this file. Record results in the session log. Update only the affected status rows. Distinguish implemented work from behavior verified on an actual phone.
5. Stop at the requested scope. Do not start the next row automatically. A skipped item stays skipped until the owner explicitly reopens it.

## Decision register

| ID | Owner decision | Status |
| --- | --- | --- |
| [3.1](3.1-persistent-storage.md) | Removed by owner request. Do not request persistent storage. | Skip |
| [D](D-profile-diagnostics.md) | Show automatic exercise image download progress in Profile diagnostics. | Implemented — device check pending |
| [3.2](#excluded-work) | Preserve current automatic service worker updates | Skip |
| [4.1](4.1-installation-downloads.md) | Remove redundant precache entries and unused splash downloads | Implemented — device check pending |
| [4.2](4.2-exercise-seed.md) | Keep exercise seed data out of ordinary startup evaluation | Verified |
| [4.3](4.3-background-route-loading.md) | Render the first screen quickly, then load the remaining pages automatically | Skip |
| [5.2](5.2-modal-keyboard.md) | Fix keyboard overlap in shared modals, retain autofocus | Implemented — device check pending |
| [5.4](5.4-theme-colors.md) | Update supported system bar colors whenever the app theme changes | Implemented — device check pending |
| [6.1](#excluded-work) | No installation button or prompt | Skip |
| [6.2](6.2-manifest.md) | Improve metadata and provide useful shortcuts | Implemented — device check pending |
| [7](#excluded-work) | Preserve general runtime caching outside the approved exercise media cache | Skip |
| [3.3](3.3-exercise-media.md) | Automatically download exercise WebPs after startup for full offline coverage | Implemented — device check pending |
| [4.4](4.4-animated-images.md) | Investigate animation performance with 3.3 | Implemented — device check pending |
| Development worker | Keep current development configuration | Unchanged |

Suggested order is 4.1, 6.2, 5.4, 5.2, then 4.2. The owner can select any ready ID. Save exercise media for the end.

## Excluded work

- **3.2** Keep `registerType: 'autoUpdate'`, existing activation settings and registration/update checks. No banner or deferred activation change.
- **6.1** Skip install prompts, install buttons, instructions and onboarding.
- **7** Keep the general image cache unchanged. The owner approved a dedicated exercise WebP cache and automatic background downloads under 3.3.
- **Development worker** Leave `devOptions.enabled` as it is. It controls development behavior. See [Vite PWA development options](https://vite-pwa-org.netlify.app/guide/development).
- Other unselected review items remain outside scope. Do not add backup reminders, cloud sync, unrelated mobile layout changes, new navigation buttons or dependency upgrades.

## Shared verification and handoff

Follow current repository commands. Run tests against disposable data, never clear the owner's browser storage, unregister their installed worker or reset their real database for a test.

| Check | Command or method |
| --- | --- |
| Focused behavior | `npx vitest run <path>` with the affected tests |
| Lint | `npm run lint` applies fixes across the repository. Review the diff and exclude only unrelated changes caused by the command |
| Types | `npm run type-check` even if lint fails |
| Production | `npm run build` injects the version and runs type checking and bundling |
| Isolated bundle diagnosis | If type checking prevents artifact inspection, run `npm run build-only` separately and report both outcomes accurately |
| Production behavior | `npm run preview` with an isolated browser profile, preferably localhost or HTTPS for worker tests |
| Final review | `git diff --check`, `git status --short` and review the task diff including new files |

Earlier review runs found repository-wide lint and type errors. Recheck the current baseline before attributing failures. Do not fix unrelated errors as part of these tasks. Keep generated output out of commits. Update the app overview only when workflows or architecture materially change.

### Session log

Append a short entry after each implementation session. Use **Ready**, **In progress**, **Implemented — device check pending**, **Verified**, **Blocked**, **Deferred** or **Skip** in the register. A passing build alone does not verify physical keyboard or system UI behavior.

| Date | ID | Changes and files | Tests and measurements | Remaining checks or blockers |
| --- | --- | --- | --- | --- |
| Initial handoff | Plan | Documentation only | No app changes | All implementation tasks pending |
| 2026-12-30 | 3.1 + required D | StoragePersistenceService reserves up to two localStorage attempts under a Web Lock after plan creation or set recording. Retry requires a page loaded at least six hours later. Added read-only Profile route and AppDiagnosticsView. | 5 focused tests passed. build-only passed. Isolated Chrome preview confirmed read-only diagnostics and Back. Two simultaneous offline plan saves made one mocked request and both plans survived reload. Diff check passed. | Installed Android and manual set, edit and import checks pending. Baseline failures reproduced for lint (99 errors), types (42 errors, also blocking build) and 2 database integration tests. |
| 2026-12-30 | 3.1 + D review | Skip browser status checks during cooldown and after the cap. Matched diagnostics to Profile cards and pills. | 5 focused tests and build-only passed. Chrome preview fit 320, 375 and 430 px widths. | Same lint and type failures. Device checks still pending. |
| 2026-12-30 | 3.1 + D | Removed attempt details from the UI. Diagnostics reads only current browser protection. | 5 tests and build-only passed. Chrome preview showed only Unprotected after two simulated negative results. | Existing lint and type failures remain. Android check pending. |
| 2026-12-30 | 3.1 | Added manual local storage protection below Data Management in Profile. Manual retries leave the automatic cap intact. | 6 focused tests and build-only passed. Mobile-width Chrome preview confirmed a simulated denial then grant after the automatic limit. | Existing lint and type errors still block clean checks and full build. Installed Android pending. |
| 2026-12-30 | D | Removed diagnostics content and moved status tests to Profile. | 6 tests and build-only passed. Chrome preview confirmed an empty page, no protection checks and Back to Profile. | Existing lint and type failures remain. Android check pending. |
| 2026-12-30 | 3.1 removed | Removed persistence service, save hooks, Profile control and related tests. Retained empty diagnostics page. | build-only and four ProgressTrack tests passed. Chrome preview verified navigation and plan creation with zero persistence calls. | Plan form test also failed on the original commit. Existing lint and type errors remain. |
| 2026-12-30 | 4.1 | vite.config.ts uses the Workbox glob alone for icons. Splash JPEGs remain deployed. | build-only and test/precache.spec.ts with TEST_PWA_BUILD=1 passed. Entries fell from 57 (53 unique) to 15 unique. Uncompressed bytes fell from 4,272,724 to 2,775,647 (35.0%). Isolated Chrome loaded /profile/diagnostics, manifest, icons and default image offline. | Physical install pending. Lint reports 99 errors. The same 42 baseline type errors block type-check and build. |
| 2026-12-30 | 4.2 | dexie.ts and populateDexie.ts load the seed only during creation with Dexie.waitFor and abort on failure. | Four exerciseSeed and precache tests passed, including concurrent creation, retry, history and v7 upgrade. build-only passed. Isolated Chrome created 1,500 templates offline with a warmed worker. No HTML seed preload. Across three offline /profile/diagnostics launches with existing data, JS coverage showed seed execution on 3/3 before and 0/3 after. Median first contentful paint was 308 ms before and 232 ms after, a small descriptive sample. | Lint reported 99 errors and type-check reported 42, matching prior counts. Types blocked build. Changed files passed ESLint. Recheck coverage when 4.3 adds background loading. |
| 2026-12-30 | 5.2 | Modal follows the visual viewport. Create Training Plan and Add New Day focus the name on each open. | Five modal and day form tests passed. Isolated Chrome confirmed focus on reopen, retained text, centering with simulated pan and reachable actions at 320 px visible height. | Real Android keyboard pending. |
| 2026-12-30 | 5.4 | Settings update the existing theme-color from the main surface. HTML and manifest launch with #101828. | Four tests passed. Chrome preview matched all 13 themes and restored the saved theme on reload. | Android top and bottom bars pending in both tab and installed modes. |
| 2026-12-30 | 6.2 | Updated manifest description, categories and shortcuts. | Manifest and precache tests passed. Chrome opened both destinations online and offline. Across all three features build-only passed. Lint and type-check matched baseline at 99 and 42 errors respectively. Types blocked the full build. | Launcher visibility pending. |
| 2026-12-30 | 3.3 | ExerciseMedia resolves seeded URLs at display time, then tries the original URL and default. Custom URLs, stored records and worker policy unchanged. | 1,500 exact filename matches (145,507,737 bytes). Live track-gainz.netlify.app/media/ returned HTTP 200 image/gif with GIF89a for LMGXZn8.gif and trmte8s.gif. Isolated offline Chrome preview displayed a local cache hit, simulated old URL cache hit and default on miss. | Previous installation failure unconfirmed. Verify on installed Android after deployment. Unvisited GIFs still require network. |
| 2026-12-30 | 4.4 | ExerciseMedia sets GIF sources within 80 px of the viewport and releases them outside it. | Chrome preview at 375 × 667, ten templates, ten 65 px wheel steps down and back. Initial GIF requests fell from 10 to 6, reaching 10 in both runs. Decode Image events rose from 31 (5.1 ms) to 61 (21.4 ms). Only six remote GIFs loaded in the baseline. Seven focused tests and build-only passed. | Single traces with different image availability cannot establish CPU or battery gains. Check scrolling and power on a phone. Lint and type-check matched prior counts of 99 and 42 errors. Types blocked build. |
| 2026-12-30 | 3.3 + 4.4 WebP | Replaced 1,500 local GIFs with animated WebP at quality 90. ExerciseMedia retains both previous GIF cache keys. | 145,507,737 to 78,373,472 bytes (46.1% smaller). Verified dimensions, alpha, delays and loops across 19,414 frames. Seven tests and build-only passed. Chrome preview played WebP offline and recovered both legacy GIF keys. | One Chrome scroll trace recorded 43.0 ms of Decode Image time vs 21.4 ms for local GIFs. Phone performance and deployment pending. Same 99 lint and 42 type errors, blocking full build on types. |
| 2026-12-30 | 3.3 + D | Owner approved post-startup downloads. Vite indexes WebPs by hash, exerciseMedia syncs four at a time into exercise-media-v1, and diagnostics reports progress. Removed fixed seed size for new databases. | 11 tests and build-only passed. Precache 2,856 KiB including index, no WebPs. Isolated Chrome paused offline, resumed online and after reload, cached 1,500 files and requested zero on relaunch. One missing and one changed entry caused exactly two requests. Previously unopened library images loaded offline. | Installed Android pending. Lint and type-check matched prior counts of 99 and 42 errors. Type errors blocked build. Future template inserts into existing databases require a separate data update. |
| 2026-12-30 | 3.3 local only | Seed paths now use /media/*.webp. Legacy URLs supply only a filename. Uploaded images remain local. Missing files use default_img.png directly. | 12 tests and build-only passed. Chrome preview with one blocked WebP requested six local WebPs and the local placeholder, with no GIF or third-party requests. | Prior lint and type counts unchanged. Types blocked build. Device check pending. |
| 2026-12-30 | 3.3 simplification | Consolidated background downloads in exerciseMedia.ts. Retry on reconnect or launch. Removed cross-tab locks, timers, queued runs and manual hashing of cached responses. | 13 focused tests and build-only passed. Chrome resumed after disconnect and reload, reached 1,500 cached images and requested zero on clean relaunch. Missing, changed and unversioned entries each triggered one request. | Concurrent tabs may duplicate requests. Prior 99 lint and 42 type errors remain. Types blocked build. Android pending. |
| 2026-12-30 | 4.4 | Removed viewport tracking by owner request. Dexie v10 and backup import normalize legacy template URLs. | 25 focused tests and build-only passed. Chrome preview requested all ten thumbnails before scrolling and displayed the local placeholder for a blocked WebP. | Prior lint and type failures remain at 99 and 42 errors. |
