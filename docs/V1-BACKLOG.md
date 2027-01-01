# Discord Blood v1.0 implementation backlog

> **Planning snapshot:** 2027-01-01, based on `main` at `e02ec7f` and the published
> `v0.17.0-preview` pre-release (Blood 0.0.29, Windows x86-64 offline baseline: 942 workspace
> tests, 87 benchmarks, 76 standalone bot tests). This is an implementation backlog, not a
> release commitment or date promise. Deferred verification is tracked separately below.

## Current assessment

| Area | Status | What exists | Remaining work / notes |
| --- | --- | --- | --- |
| REST endpoint coverage | Broad, with documented gaps | Users/DMs, messages, channels, threads/forums, guilds, roles, members, permissions, invites, scheduled events, audit logs, AutoModeration, webhooks, polls, pins, application commands, entitlements, subscriptions, pagination and typed models | Deferred: OAuth2 role connections, guild widget PNG, outgoing webhook events, invite `target_users_file` multipart, batch command-permission edit (disabled by Discord), OAuth2 authorization/token refresh/local scope verification |
| Gateway event coverage | Broad | Typed events/accessors, intents/filtering, identify/resume, heartbeat priority, bounded cache, injectable transport, shard supervision | Compression unsupported because `http.WsConn` exposes no compression negotiation; cross-process shard coordination is not implemented |
| Developer experience | Strong and improving | Derive-based `/ping` projects, `try`/`inspect`/`doctor`, config validation, structured errors, diagnostics, `bdiscord new` scaffold (active feature PR), named permission attributes, derived `Mentionable` options and chainable `CommandPolicy` helpers (active feature PR) | Automatic command discovery is constrained by Blood's static language; richer per-command help output, autocomplete callback generation and context-menu derives remain |
| Commands and interactions | Broad | `@derive(bdiscord.Command)` structs/enums/groups, typed options/constraints, Components V2, modals (including labels, selects, radio/checkbox/file upload/color picker), buttons/selects, collectors, interaction sessions, deferred plans, cooldown/check/middleware policies | Autocomplete/context-menu derive ergonomics, component-route builder parity, and command-help polish remain |
| Permissions and moderation | Broad | Permission bitfields, application permissions, hierarchy checks, moderation helpers, AutoModeration, confirmation flows, safe deployment defaults | Contributor rate-limit/webhook and role-colour fixes are under independent review; batch permission editing is unavailable upstream |
| Middleware and extensions | Broad | Named `CommandModule` lifecycle, mount/replace/unmount, guards, middleware, per-module failure handlers, component routes, reminders, scheduled tasks | Cross-process extension/plugin lifecycle is not provided; richer policy composition is being added additively |
| Caching and persistence | In-process | Bounded Gateway cache, in-memory `StateStore`, file/journal `StateBackend` with checksums, snapshots, backups and recovery | No shared/Redis-style state or cache provider for multi-process bots; cross-process coordination is application-owned |
| Sharding and scalability | Partial | Single-process shard supervisor up to 64 shards, discovery, bounded restarts, shared in-process rate limits, shard-zero scheduling | No cross-process leader election, shared IDENTIFY budget or shared scheduler/rate-limit store |
| Rate-limit handling | Strong in-process | Atomic reservations, bounded pacing, shared in-process books, structured REST errors/caching; contributor PR #21 proposes scope/webhook fixes and is under separate review | Cross-process shared rate-limit state and independent verification of contributor changes remain |
| OAuth2 | Minimal | Bearer-token REST client and documented scope constants for command permissions | Authorization-code/PKCE, client-credentials, token refresh and local scope validation are not implemented; needs careful security review |
| Webhooks | Partial | Webhook CRUD/execution models and helpers; typed webhooks and redaction | Outgoing webhook events are deferred; inbound HTTP interactions endpoint and Discord signature verification are not implemented |
| Voice and audio | Optional and offline-tested, with historical live evidence | `bdiscord_voice` lifecycle/transport/DAVE/Opus/FFmpeg/media/music stack, bounded players/queues/panels, official providers isolated | No audio receive/recording, no external URL/streaming-service playback; broader live controls, reconnect/RESUME, multi-user, moderator/DJ and multi-guild playback remain unverified; M7-C Phase D and M7-D stay deferred and unauthorized |
| CLI and scaffolding | Good | Built `bdiscord` REST/Gateway commands, `try`/`inspect`/`doctor`, and `bdiscord new` offline scaffold (active feature PR) with dry-run and safe directory handling | CLI command-deployment wrappers, richer scaffold templates (component/modal starter, Git init) and cross-platform CLI verification remain |
| Error handling | Strong | Bounded `ApiError`/`FieldError`, `CommandError` kinds, redacted `Show`/diagnostics, simulator outcomes and default failure messages | Simulator classification of typed validation errors can be made more explicit; more localized user-facing help/errors remain |
| Documentation | Broad | README redesign, install/quickstart, endpoint/Gateway coverage, security/threat model, testing/performance, voice/music guides, migration records, examples | Generated API reference/docs site and ongoing current-facing version cleanup remain |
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

7. **Command authoring polish:** detailed per-command help generated from schemas/options (oracle for discoverability), derive support for context menus where feasible, and typed autocomplete submission helpers without compromising the static security model.
8. **Component authoring polish:** finish chainable component-route policy helpers, typed modal/component submission patterns and more examples for Components V2 workflows.
9. **Simulator improvements:** classify typed validation/user/cancelled errors in `SimulatorResult.status` distinctly from success, support resolved fixtures for reset/mentionable/attachment tests, and improve scripted scenario diagnostics.
10. **CLI workflow expansion:** add read-only deployment/plan wrappers and optional scaffold variants (component/modal starter, Git initialization) while preserving offline defaults and existing-directory safety.
11. **Shared-state interface proposal:** define optional provider seams for cross-process cache/state/rate-limit/scheduler coordination (for example an external store package) without adding mandatory dependencies to core.
12. **Missing REST coverage where useful:** outgoing webhook events, role connections, widget PNG response handling and invite target-users multipart, each with explicit validation and tests.
13. **Documentation discoverability:** generated API index or docs-site foundation and example-index validation; keep Markdown source of truth.

### P2 — post-v1.0 candidates

14. **Voice receive/recording and external media streaming:** only as a separately designed optional package with explicit privacy, consent, codec and resource-bound review.
15. **Gateway compression:** requires transport/compiler capability not present today; revisit when `http.WsConn` exposes it.
16. **MCP/RPC feasibility and multi-process sharding:** dedicated design spikes; do not block v1.0 on these.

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
