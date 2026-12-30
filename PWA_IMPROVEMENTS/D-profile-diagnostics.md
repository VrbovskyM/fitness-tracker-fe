# D Profile diagnostics

Read [AGENTS.md](../AGENTS.md) and the [shared instructions](README.md#how-to-start-a-session) before starting. Run the [shared checks](README.md#shared-verification-and-handoff) and update the [status](README.md#decision-register) and [session log](README.md#session-log).

Keep the **App diagnostics** link at the bottom of [ProfileView.vue](../src/views/ProfileView.vue) and the empty page with a normal Back action. Preserve the version display and bottom navigation.

Leave diagnostics empty until new content is requested.

**Secondary information from the earlier review** — If implementing the fuller diagnostics page, show app version, browser or standalone display mode, connectivity hint, active or waiting worker, storage usage estimate and cache counts where cheaply available. Label estimates and unavailable states honestly. A running service worker alone does not establish offline readiness. Avoid downloading assets, forcing update checks or enumerating caches at startup. No destructive controls, retry override, debug logs containing personal data or new telemetry.

- [ ] Opening diagnostics repeatedly has no permission side effects. The link remains reachable by keyboard and readable in all themes.
- [ ] Version display and bottom navigation remain unchanged. Back returns to Profile.
- [ ] Opening diagnostics performs no storage protection checks.
