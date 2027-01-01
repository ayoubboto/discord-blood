# Discord Blood v1.0 implementation backlog

> **Planning snapshot:** 2027-01-01, based on `main` at `e02ec7f` and the published
> `v0.17.0-preview` pre-release (Blood 0.0.29, Windows x86-64 offline baseline: 942 workspace
> tests, 87 benchmarks, 76 standalone bot tests). This is an implementation backlog, not a
> release commitment or date promise. Deferred verification is tracked separately below.
>
> **Active review batch (PRs #28–#36):** Blood 0.0.30 migration, command ergonomics,
> CLI scaffolding and safe deploy preview/apply, this backlog, detailed command help, typed
> derived autocomplete registration, fluent component-route policies and simulator diagnostics.
> Items covered by those open PRs are marked active below and are not yet released.

## Current assessment

| Area | Status | What exists | Remaining work / notes |
| --- | --- | --- | --- |
| REST endpoint coverage | Broad, with documented gaps | Users/DMs, messages, channels, threads/forums, guilds, roles, members, permissions, invites, scheduled events, audit logs, AutoModeration, webhooks, polls, pins, application commands, entitlements, subscriptions, pagination and typed models | Deferred: OAuth2 role connections, guild widget PNG, outgoing webhook events, invite `target_users_file` multipart, batch command-permission edit (disabled by Discord), OAuth2 authorization/token refresh/local scope verification |
| Gateway event coverage | Broad | Typed events/accessors, intents/filtering, identify/resume, heartbeat priority, bounded cache, injectable transport, shard supervision | Compression unsupported because `http.WsConn` exposes no compression negotiation; cross-process shard coordination is not implemented |
| Developer experience | Strong and improving | Derive-based `/ping` projects, `try`/`inspect`/`doctor`, config validation, structured errors, diagnostics, `bdiscord new` scaffold (active PR #30), named permission attributes and derived `Mentionable` options/`CommandPolicy` helpers (active PR #29), detailed command help (active PR #32), typed derived autocomplete registration (active PR #33), fluent component-route policies (active PR #34), simulator diagnostics (active PR #35) and safe CLI deploy preview/apply (active PR #36) | Automatic command discovery is constrained by Blood's static language; context-menu derives remain; inline function-valued autocomplete attributes remain unsupported by Blood 0.0.30 attr data structs (callbacks are supplied through typed registration instead) |
| Commands and interactions | Broad | `@derive(bdiscord.Command)` structs/enums/groups, typed options/constraints, `Mentionable`, Components V2, modals (including labels, selects, radio/checkbox/file upload/color picker), buttons/selects, collectors, interaction sessions, deferred plans, cooldown/check/middleware policies; active PRs add detailed command help (#32), typed derived autocomplete routes/focused-option helpers (#33) and fluent component-route policies (#34) | Context-menu derives remain; richer component submission examples remain after the active policy parity work |
| Permissions and moderation | Broad | Permission bitfields, application permissions, hierarchy checks, moderation helpers, AutoModeration, confirmation flows, safe deployment defaults | Contributor rate-limit/webhook and role-colour fixes are under independent review; batch permission editing is unavailable upstream |
| Middleware and extensions | Broad | Named `CommandModule` lifecycle, mount/replace/unmount, guards, middleware, per-module failure handlers, component routes, reminders, scheduled tasks | Cross-process extension/plugin lifecycle is not provided; richer policy composition is being added additively |
| Caching and persistence | In-process | Bounded Gateway cache, in-memory `StateStore`, file/journal `StateBackend` with checksums, snapshots, backups and recovery | No shared/Redis-style state or cache provider for multi-process bots; cross-process coordination is application-owned |
| Sharding and scalability | Partial | Single-process shard supervisor up to 64 shards, discovery, bounded restarts, shared in-process rate limits, shard-zero scheduling | No cross-process leader election, shared IDENTIFY budget or shared scheduler/rate-limit store |
| Rate-limit handling | Strong in-process | Atomic reservations, bounded pacing, shared in-process books, structured REST errors/caching; contributor PR #21 proposes scope/webhook fixes and is under separate review | Cross-process shared rate-limit state and independent verification of contributor changes remain |
| OAuth2 | Minimal | Bearer-token REST client and documented scope constants for command permissions | Authorization-code/PKCE, client-credentials, token refresh and local scope validation are not implemented; needs careful security review |
| Webhooks | Partial | Webhook CRUD/execution models and helpers; typed webhooks and redaction | Outgoing webhook events are deferred; inbound HTTP interactions endpoint and signed interaction verification (Discord Ed25519 signatures, timestamp/replay checks, bounded bodies and offline test vectors) are not implemented and tracked in P1 below |
| Voice and audio | Optional and offline-tested, with historical live evidence | `bdiscord_voice` lifecycle/transport/DAVE/Opus/FFmpeg/media/music stack, bounded players/queues/panels, official providers isolated | No audio receive/recording, no external URL/streaming-service playback; broader live controls, reconnect/RESUME, multi-user, moderator/DJ and multi-guild playback remain unverified; M7-C Phase D and M7-D stay deferred and unauthorized |
| CLI and scaffolding | Good | Built `bdiscord` REST/Gateway commands, `try`/`inspect`/`doctor`, `bdiscord new` offline scaffold (active PR #30) with dry-run and safe staging/recovery, and safe `bdiscord deploy` read-only preview/apply (active PR #36) | Richer scaffold templates (component/modal starter, Git init) and cross-platform CLI verification remain |
| Error handling | Strong | Bounded `ApiError`/`FieldError`, `CommandError` kinds, redacted `Show`/diagnostics, simulator outcomes and default failure messages; structured simulator diagnostics/suggestions are in active PR #35 | More localized user-facing help/errors and broader structured error scenarios remain |
| Documentation | Broad | GitHub-native Markdown documentation: README redesign, install/quickstart, endpoint/Gateway coverage, security/threat model, testing/performance, voice/music guides, migration records, examples and new guides in active PRs | Ongoing current-facing version cleanup, Markdown navigation/index and link validation remain; documentation stays GitHub-native Markdown in the repository (no separate documentation website proposal) |
| Cross-platform compatibility | Windows x86-64 only verified | Windows x86-64 offline verification; Linux procedure documented | Linux x86-64 and macOS remain unverified; hosted GitHub Actions is currently unavailable because of the existing repository billing restriction; non-Windows AArch64 requires Clang 18+/Apple Clang 17+ as of Blood 0.0.30 |

## Prioritized backlog toward v1.0.0

### P0 — release blockers and foundation

1. **Complete Blood 0.0.30 migration verification** (active PR): land the lockfile/CI/preflight/badge/docs changes, resolve any deferred native/consumer checks where justified, and keep the published `v0.17.0-preview` release untouched.
2. **Finish independent contributor review** for PR #21 (rate-limit scope/webhook routing) and PR #22 (strict role colour parsing) without modifying their branches or executing contributor-controlled code on the host.
3. **Public API freeze audit:** inventory exported `bdiscord` symbols, document stability tiers and deprecation policy, and remove accidental duplication only through additive changes.
4. **Cross-platform verification execution:** run the documented Linux x86-64 procedure on a real host and arrange macOS verification; record actual results rather than claiming support from source review. Resolve hosted CI availability separately without changing billing settings here.
5. **v1.0 verification matrix:** execute the full test/benchmark/provider/consumer/release checks once at a release candidate checkpoint and record exact commands/results.
6. **OAuth2 design proposal (security review required):** authorization-code + PKCE, client credentials, token refresh, scope validation and redacted token storage interfaces; keep bot-token clients unchanged.

### P1 — high-value v0.18–v0.19 implementation

7. **Command authoring polish:** detailed per-command help (active PR #32) and typed derived autocomplete registration/focused-option helpers (active PR #33) are covered by open PRs; derive support for context menus, additional autocomplete ergonomics and further help polish remain.
8. **Component authoring polish:** fluent component-route policy parity is covered by active PR #34; typed modal/component submission patterns and more Components V2 examples remain.
9. **Simulator improvements:** structured status/error classification, suggestions, scripted diagnostics and exit statuses are covered by active PR #35; resolved fixtures for reset/mentionable/attachment tests remain.
10. **CLI workflow expansion:** `bdiscord new` scaffolding (active PR #30) and safe `bdiscord deploy` preview/apply (active PR #36) are covered; optional scaffold variants (component/modal starter, Git initialization), custom command-set deploy ergonomics and cross-platform CLI verification remain.
11. **Shared-state interface proposal:** define optional provider seams for cross-process cache/state/rate-limit/scheduler coordination (for example an external store package) without adding mandatory dependencies to core.
12. **Missing REST coverage where useful:** outgoing webhook events, role connections, widget PNG response handling and invite target-users multipart, each with explicit validation and tests.
13. **Signed HTTP interactions endpoint:** design and implement an inbound HTTP interactions adapter with Discord Ed25519 signature verification, timestamp/replay-window checks, bounded request bodies, secret-free diagnostics and offline test vectors; keep existing Gateway-only and webhook execution APIs unchanged.
14. **Documentation discoverability (GitHub-native Markdown):** maintain repository Markdown indexes/navigation, cross-links and example-index validation; keep GitHub-native Markdown as the single documentation source of truth with no separate documentation website proposal.

### P2 - post-v1.0 candidates

15. **Voice receive/recording and external media streaming:** only as a separately designed optional package with explicit privacy, consent, codec and resource-bound review.
16. **Gateway compression:** requires transport/compiler capability not present today; revisit when `http.WsConn` exposes it.
17. **MCP/RPC feasibility and multi-process sharding:** dedicated design spikes; do not block v1.0 on these.

## Deferred verification checklist (v1.0 stabilization)

- [ ] Full 36-package `blood check` and `blood lint` (0 findings) on the release candidate.
- [ ] Full workspace test suite split into pure/offline and strict native lanes, with counts reconciled per package.
- [ ] Fresh isolated core/voice/Opus/DAVE/FFmpeg consumers (lock/check/lint/test/build/run; core no-token exit 2).
- [ ] Isolated 76-test standalone bot check/lint/test/build against the candidate snapshot.
- [ ] 87 benchmarks and workload/poll-budget run, with raw results retained; no performance claim without evidence.
- [ ] 1800-second production-config soak (synthetic in-process) and longer wall-clock reliability checks when scheduling/runtime code changes.
- [ ] Linux x86-64 and macOS offline verification, including POSIX private file permissions.
- [ ] Separately authorized live Discord verification: M7-C Phase D, M7-D polling follow-up, broader voice controls, reconnect/RESUME, multi-user/moderator/DJ, multi-guild and extended playback. Until then these remain **deferred/unverified**; the existing 17 temporary commands and private manifest are untouched.
- [ ] Hosted GitHub Actions restoration when the existing billing restriction is resolved; do not change billing or security settings as part of development.
- [ ] Release archive build, checksums, fresh-extraction smoke tests and release notes only under separate publication authorization.
- [ ] Final README/release-note version alignment and markdown link/UTF-8 validation.

## Explicit non-goals for normal development

No authenticated Discord operations, live sessions, temporary command deletion/redeployment, billing/account changes, release tags, package publication, upstream Blood modifications, private bot publication or execution of external contributor code outside approved isolation.
