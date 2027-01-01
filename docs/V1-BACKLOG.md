# Discord Blood v1.0 implementation backlog

> **Planning snapshot:** 2027-01-01, based on final integrated `main` at
> `0630f6469d676a46366587f09b7a3202d166cae3` and the prepared **`v0.18.0-preview` release
> candidate** (Blood 0.0.30, not yet published or tagged; Windows x86-64 offline baseline:
> **955/955 unique tests passed** = **933/933 pure/offline** + **22/22 strict native** (native
> tests and Opus/DAVE/FFmpeg consumers ran in an isolated temporary environment with recovered,
> hash-verified official libdave 1.3.0 and libopus 1.6.1 plus FFmpeg 9.0.1; providers not
> bundled); **23** new regression tests, **0** baseline tests removed; **87** benchmark
> availability; 76 standalone bot tests in an isolated copy; production preflight **11/11**). Historical `v0.17.0-preview` baseline: **932 unique tests** (910
> pure/offline + 22 strict native; historical reports of 942 executions included 10 repeated
> `music-bot-core` tests), 87 benchmarks, 76 standalone bot tests. This is an implementation
> backlog, not a release commitment or date promise. Deferred verification is tracked separately
> below.
>
> **Integrated feature batch (PRs #28–#36):** Blood 0.0.30 migration, command ergonomics, CLI
> scaffolding and safe deploy preview/apply, this backlog, detailed command help, typed derived
> autocomplete registration, fluent component-route policies and simulator diagnostics were merged
> in the approved order (#28 → #32 → #35 → #29 → #33 → #34 → #30 → #36 → #31) and are included in
> the `v0.18.0-preview` release candidate. Publication requires separate authorization; v0.19
> work has not started.

## Current assessment

| Area | Status | What exists | Remaining work / notes |
| --- | --- | --- | --- |
| REST endpoint coverage | Broad, with documented gaps | Users/DMs, messages, channels, threads/forums, guilds, roles, members, permissions, invites, scheduled events, audit logs, AutoModeration, webhooks, polls, pins, application commands, entitlements, subscriptions, pagination and typed models | Deferred: OAuth2 role connections, guild widget PNG, outgoing webhook events, invite `target_users_file` multipart, batch command-permission edit (disabled by Discord), OAuth2 authorization/token refresh/local scope verification |
| Gateway event coverage | Broad | Typed events/accessors, intents/filtering, identify/resume, heartbeat priority, bounded cache, injectable transport, shard supervision | Compression unsupported because `http.WsConn` exposes no compression negotiation; cross-process shard coordination is not implemented |
| Developer experience | Strong and improving | Derive-based `/ping` projects, `try`/`inspect`/`doctor`, config validation, structured errors, diagnostics, `bdiscord new` scaffold (PR #30, integrated), named permission attributes and derived `Mentionable` options/`CommandPolicy` helpers (PR #29, integrated), detailed command help (PR #32, integrated), typed derived autocomplete registration (PR #33, integrated), fluent component-route policies (PR #34, integrated), simulator diagnostics (PR #35, integrated) and safe CLI deploy preview/apply (PR #36, integrated) | Automatic command discovery is constrained by Blood's static language; context-menu derives remain; inline function-valued autocomplete attributes remain unsupported by Blood 0.0.30 attr data structs (callbacks are supplied through typed registration instead) |
| Commands and interactions | Broad | `@derive(bdiscord.Command)` structs/enums/groups, typed options/constraints, `Mentionable`, Components V2, modals (including labels, selects, radio/checkbox/file upload/color picker), buttons/selects, collectors, interaction sessions, deferred plans, cooldown/check/middleware policies; integrated PRs add detailed command help (#32), typed derived autocomplete routes/focused-option helpers (#33) and fluent component-route policies (#34) | Context-menu derives remain; richer component submission examples remain after the active policy parity work |
| Permissions and moderation | Broad | Permission bitfields, application permissions, hierarchy checks, moderation helpers, AutoModeration, confirmation flows, safe deployment defaults | Contributor rate-limit/webhook and role-colour fixes are under independent review; batch permission editing is unavailable upstream |
| Middleware and extensions | Broad | Named `CommandModule` lifecycle, mount/replace/unmount, guards, middleware, per-module failure handlers, component routes, reminders, scheduled tasks | Cross-process extension/plugin lifecycle is not provided; richer policy composition is being added additively |
| Caching and persistence | In-process | Bounded Gateway cache, in-memory `StateStore`, file/journal `StateBackend` with checksums, snapshots, backups and recovery | No shared/Redis-style state or cache provider for multi-process bots; cross-process coordination is application-owned |
| Sharding and scalability | Partial | Single-process shard supervisor up to 64 shards, discovery, bounded restarts, shared in-process rate limits, shard-zero scheduling | No cross-process leader election, shared IDENTIFY budget or shared scheduler/rate-limit store |
| Rate-limit handling | Strong in-process | Atomic reservations, bounded pacing, shared in-process books, structured REST errors/caching; contributor PR #21 proposes scope/webhook fixes and is under separate review | Cross-process shared rate-limit state and independent verification of contributor changes remain |
| OAuth2 | Minimal | Bearer-token REST client and documented scope constants for command permissions | Authorization-code/PKCE, client-credentials, token refresh and local scope validation are not implemented; needs careful security review |
| Webhooks | Partial | Webhook CRUD/execution models and helpers; typed webhooks and redaction | Outgoing webhook events are deferred; inbound HTTP interactions endpoint and signed interaction verification (Discord Ed25519 signatures, timestamp/replay checks, bounded bodies and offline test vectors) are not implemented and tracked in P1 below |
| Voice and audio | Optional and offline-tested, with historical live evidence | `bdiscord_voice` lifecycle/transport/DAVE/Opus/FFmpeg/media/music stack, bounded players/queues/panels, official providers isolated | No audio receive/recording, no external URL/streaming-service playback; broader live controls, reconnect/RESUME, multi-user, moderator/DJ and multi-guild playback remain unverified; M7-C Phase D and M7-D stay deferred and unauthorized |
| CLI and scaffolding | Good | Built `bdiscord` REST/Gateway commands, `try`/`inspect`/`doctor`, `bdiscord new` offline scaffold (PR #30, integrated) with dry-run and safe staging/recovery, and safe `bdiscord deploy` read-only preview/apply (PR #36, integrated) | Richer scaffold templates (component/modal starter, Git init) and cross-platform CLI verification remain |
| Error handling | Strong | Bounded `ApiError`/`FieldError`, `CommandError` kinds, redacted `Show`/diagnostics, simulator outcomes and default failure messages; structured simulator diagnostics/suggestions are in PR #35, integrated | More localized user-facing help/errors and broader structured error scenarios remain |
| Documentation | Broad | GitHub-native Markdown documentation: README redesign, install/quickstart, endpoint/Gateway coverage, security/threat model, testing/performance, voice/music guides, migration records, examples and new feature guides | Current-facing version/test-accounting cleanup and Markdown link/UTF-8 validation are complete for the `v0.18.0-preview` candidate; ongoing navigation/index maintenance continues, with GitHub-native Markdown as the single documentation source of truth |
| Cross-platform compatibility | Windows x86-64 only verified | Windows x86-64 offline verification; Linux procedure documented | Linux x86-64 and macOS remain unverified; hosted GitHub Actions is currently unavailable because of the existing repository billing restriction; non-Windows AArch64 requires Clang 18+/Apple Clang 17+ as of Blood 0.0.30 |

## Prioritized backlog toward v1.0.0

### P0 — release blockers and foundation

1. **Complete Blood 0.0.30 migration verification** (integrated in `v0.18.0-preview` candidate): lockfile/CI/preflight/badge/docs changes are landed and the candidate passed 36-package check/lint, **955/955 unique tests** (933 pure/offline + 22 strict native), 87 benchmark availability, CLI/showcase/scaffold/consumer/deploy fixtures, Opus/DAVE/FFmpeg consumers, production preflight 11/11, isolated 76-test bot copy and archive/hygiene checks. Keep the published `v0.17.0-preview` release untouched. Publication of `v0.18.0-preview` requires separate authorization.
2. **Finish independent contributor review** for PR #21 (rate-limit scope/webhook routing) and PR #22 (strict role colour parsing) without modifying their branches or executing contributor-controlled code on the host.
3. **Public API freeze audit:** inventory exported `bdiscord` symbols, document stability tiers and deprecation policy, and remove accidental duplication only through additive changes.
4. **Cross-platform verification execution:** run the documented Linux x86-64 procedure on a real host and arrange macOS verification; record actual results rather than claiming support from source review. Resolve hosted CI availability separately without changing billing settings here.
5. **v1.0 verification matrix:** execute the full test/benchmark/provider/consumer/release checks once at a release candidate checkpoint and record exact commands/results.
6. **OAuth2 design proposal (security review required):** authorization-code + PKCE, client credentials, token refresh, scope validation and redacted token storage interfaces; keep bot-token clients unchanged.

### P1 — high-value v0.18–v0.19 implementation

7. **Command authoring polish:** detailed per-command help (PR #32, integrated) and typed derived autocomplete registration/focused-option helpers (PR #33, integrated) are covered by integrated PRs; derive support for context menus, additional autocomplete ergonomics and further help polish remain.
8. **Component authoring polish:** fluent component-route policy parity is covered by PR #34, integrated; typed modal/component submission patterns and more Components V2 examples remain.
9. **Simulator improvements:** structured status/error classification, suggestions, scripted diagnostics and exit statuses are covered by PR #35, integrated; resolved fixtures for reset/mentionable/attachment tests remain.
10. **CLI workflow expansion:** `bdiscord new` scaffolding (PR #30, integrated) and safe `bdiscord deploy` preview/apply (PR #36, integrated) are covered; optional scaffold variants (component/modal starter, Git initialization), custom command-set deploy ergonomics and cross-platform CLI verification remain.
11. **Shared-state interface proposal:** define optional provider seams for cross-process cache/state/rate-limit/scheduler coordination (for example an external store package) without adding mandatory dependencies to core.
12. **Missing REST coverage where useful:** outgoing webhook events, role connections, widget PNG response handling and invite target-users multipart, each with explicit validation and tests.
13. **Signed HTTP interactions endpoint:** design and implement an inbound HTTP interactions adapter with Discord Ed25519 signature verification, timestamp/replay-window checks, bounded request bodies, secret-free diagnostics and offline test vectors; keep existing Gateway-only and webhook execution APIs unchanged.
14. **Documentation discoverability (GitHub-native Markdown):** maintain repository Markdown indexes/navigation, cross-links and example-index validation; keep GitHub-native Markdown as the single documentation source of truth.

### P2 - post-v1.0 candidates

15. **Voice receive/recording and external media streaming:** only as a separately designed optional package with explicit privacy, consent, codec and resource-bound review.
16. **Gateway compression:** requires transport/compiler capability not present today; revisit when `http.WsConn` exposes it.
17. **MCP/RPC feasibility and multi-process sharding:** dedicated design spikes; do not block v1.0 on these.

## Deferred verification checklist (v1.0 stabilization)

- [x] Full 36-package `blood check` and `blood lint` (0 findings) on the `v0.18.0-preview` release candidate.
- [x] Workspace test inventory reconciled and verified: **955/955 unique tests passed** = **933/933 pure/offline** + **22/22 strict native** (native run in isolated temp environment with verified official libdave 1.3.0/libopus 1.6.1 plus FFmpeg 9.0.1); historical 932 unique/942 executions clarified; CI duplicate step removed without losing coverage.
- [x] Fresh isolated core and Opus/DAVE/FFmpeg consumers (lock/check/lint/test/build/run; core no-token exit 2); provider consumers passed 1/1 each with verified providers and active resources 0.
- [x] Isolated 76-test standalone bot check/lint/test/build against the candidate snapshot.
- [x] Production preflight 11/11 positive with verified official providers and SDK/version/commit alignment.
- [ ] 87 benchmarks and workload/poll-budget run: 87/87 benchmark availability verified (`ok=true`, single-sample); comparative benchmark campaign and workload/poll-budget remain deferred, with no performance claim without evidence.
- [ ] 1800-second production-config soak (synthetic in-process) and longer wall-clock reliability checks when scheduling/runtime code changes.
- [ ] Linux x86-64 and macOS offline verification, including POSIX private file permissions.
- [ ] Separately authorized live Discord verification: M7-C Phase D, M7-D polling follow-up, broader voice controls, reconnect/RESUME, multi-user/moderator/DJ, multi-guild and extended playback. Until then these remain **deferred/unverified**; the existing 17 temporary commands and private manifest are untouched.
- [ ] Hosted GitHub Actions restoration when the existing billing restriction is resolved; do not change billing or security settings as part of development.
- [x] Release archive build, checksums, fresh-extraction smoke tests and release notes prepared privately for the `v0.18.0-preview` release candidate; publication/tagging remains a separate authorization.
- [x] Final README/release-note version alignment, badges and Markdown link/UTF-8 validation completed for the candidate.

## Explicit non-goals for normal development

No authenticated Discord operations, live sessions, temporary command deletion/redeployment, billing/account changes, release tags, package publication, upstream Blood modifications, private bot publication or execution of external contributor code outside approved isolation.
