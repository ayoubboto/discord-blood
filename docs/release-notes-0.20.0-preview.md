# Discord Blood v0.20.0-preview — Gateway Reliability, Sharding, Backpressure & Runtime Coordination

> **Status:** `v0.20.0-preview` GitHub pre-release. Builds with **Blood 0.0.30** on Windows x86-64. The previous published `v0.19.0-preview` and `v0.18.0-preview` pre-releases remain on Blood 0.0.30; `v0.17.0-preview` remains on Blood 0.0.29 and `v0.16.0-preview` remains on Blood 0.0.26. Their release notes, tags, assets and evidence remain preserved. No live Discord, OAuth2, webhook-registration or endpoint-delivery operation was performed under Blood 0.0.29 or Blood 0.0.30. Linux, macOS and hosted GitHub Actions remain unverified. See [Verification](#verification), [Test-count reconciliation](#test-count-reconciliation), [Release artifacts](#release-artifacts) and [Known limitations](#known-limitations).

Discord Blood is a Discord SDK and bot CLI written entirely in Blood. Version 0.20.0-preview hardens the runtime for long-running bots and multi-shard single-process deployments: Gateway failure classification and accounting, unified bounded diagnostics, advanced sharding and controlled rolling restarts (pure and effectful), bounded backpressure/cache policies, handler isolation, outbound pacing, opt-in session recovery and shared-state/shared-rate-limit provider foundations. Existing public APIs remain source-compatible, and **Blood 0.0.30 remains required with no compiler migration or lockfile change from `v0.19.0-preview`.**

## Highlights

### Gateway reliability, pacing and diagnostics

- **Failure classification and health accounting:** `GatewayFailureClass` with stable `Fatal`, `InvalidSession`, `ServerReconnect`, `Heartbeat`, `Transport`, `Protocol`, `Timeout` and `Graceful` classifications wired into Gateway disconnect/close/transport paths; heartbeat ACK/RTT, ready latency, reconnect/backoff and duplicate-event counters; fatal classifications stop the connection and are exposed in reliability counters. See [GATEWAY-RELIABILITY.md](GATEWAY-RELIABILITY.md).
- **Outbound pacing:** critical control frames (heartbeat, IDENTIFY, RESUME) bypass application pacing; presence updates coalesce to the latest value and respect 120/60 s and 5/20 s windows; application/bridge frames drain in bounded slices against the shared send window; partial-send failures are counted conservatively and never retried blindly. See [GATEWAY-OUTBOUND-PACING.md](GATEWAY-OUTBOUND-PACING.md).
- **Unified runtime diagnostics:** `RuntimeObservability` combines Gateway, reliability, delivery, effect, background, presence, handler, queue, shutdown, IDENTIFY-budget, rolling-restart and attached cache/stream sections into one bounded, secret-free JSON schema (`discord-blood-runtime-diagnostics-v1`), without replacing existing per-report diagnostics. See [RUNTIME-DIAGNOSTICS.md](RUNTIME-DIAGNOSTICS.md).

### Sharding, shutdown and rolling restarts

- **Advanced sharding:** `ShardLifecycleState`, `ShardHealth`, `ShardHealthTracker`, per-shard health snapshots and IDENTIFY budget snapshots/accounting; validated transitions, graceful shutdown tracking, bounded worker cleanup and inspectable shard reports. See [SHARDING-SCALABILITY.md](SHARDING-SCALABILITY.md).
- **Controlled rolling restarts:** bounded batches, `max_unavailable`, derived IDENTIFY bucket-spacing readiness budgets, operation timeout starting at the rolling-phase checkpoint, readiness confirmation before proceeding, stale-readiness gating, bounded restart retries and cooperative cancellation. The coordinator refreshes the shared IDENTIFY gate once per restart batch before issuing requests, preventing concurrent per-shard `refresh_gate` generation races from abandoning a restarted shard; refresh failure fails closed with `identify_refresh_failed`. Existing single-process entry points remain unchanged. See [ROLLING-RESTART-EXECUTION.md](ROLLING-RESTART-EXECUTION.md).
- **Effectful rolling restarts:** additive default/factory and jobs/factory entry points using per-shard `HandlerRuntime.Live`, per-generation event/effect/ack/delivery/background worker lifecycle and shard-0-only `BackgroundScheduler` ownership; worker cleanup and background-worker duplicate prevention are covered by deterministic regressions. Shared cross-process coordination for the effectful path remains deferred.

### Backpressure, cache and handler isolation

- **Cache policies and queue accounting:** `CachePolicy` supports `Oldest`, `ExpiringFirst` and `Lru` eviction with TTL/capacity bounds, hit/miss and eviction statistics, and tracked `StreamState` cached-read recency without changing historical wall-clock TTL behavior. Existing `Cache`, `GatewayCache` and `StreamState` APIs remain compatible. See [BACKPRESSURE-CACHE.md](BACKPRESSURE-CACHE.md).
- **Handler isolation:** bounded `HandlerQueueState` with `EventQueueConfig`, explicit `OverflowPolicy` (`DropNewest`, `DropOldest`, `Reject`), priority ordering, control-event protection, bounded `event_workers`, slow-handler timing metrics and graceful drain/cancellation accounting. See [HANDLER-ISOLATION.md](HANDLER-ISOLATION.md).

### Opt-in recovery and shared coordination

- **Persistent session recovery (opt-in):** credential-safe `SessionCheckpoint` capture/save/load/apply helpers over the existing `StateBackend` architecture. Default Gateway runs require no state backend; session id/resume URL/application id are redacted from diagnostics and never written to logs or transcripts. See [SESSION-RECOVERY.md](SESSION-RECOVERY.md).
- **Shared-state provider foundation and runtime integration (opt-in):** `SharedStateProvider` with explicit generic/coordinator/shard lease roles, fencing tokens, bounded state, shared IDENTIFY budget contract (lease-gated configure/refresh, role/assignment-checked reserve) and coordinator-fenced rolling-restart issuance. `SharedStateStore`/`SharedStateProvider.Memory` is a deterministic single-process in-memory reference implementation. The opt-in shared supervisor/rolling runtime adds ownership leases, coordinator renewal with a conservative 250 ms local safe-until margin, transient renewal retry/recovery, immediate loss on definitive stale/expired/invalid ownership, coordinator-fenced batch issuance, and lease-loss socket abort plus local session invalidation. See [SHARED-STATE-FOUNDATION.md](SHARED-STATE-FOUNDATION.md) and [SHARED-STATE-RUNTIME.md](SHARED-STATE-RUNTIME.md).
- **Shared rate-limit provider foundation (opt-in):** `RateLimitProvider`, `RateLimitProvider.Memory`/`SharedRateLimitStore` (in-memory, single-process), `RateLimits.Provider` and bounded `shared_rate_limit_acquire`. Preserves existing `RateLimits.Local`/`RateLimits.Shared` and `RateBook` category/global/route/reservation semantics; provider faults fail closed on reserve, completion/cancel/observe are conservative and no mutation occurs; the retry helper never sleeps after the final permitted attempt. See [SHARED-RATE-LIMITS.md](SHARED-RATE-LIMITS.md).

## Scope classification and boundaries

| Category | Included in v0.20.0-preview |
| --- | --- |
| **Implemented runtime functionality** | Gateway failure classification and reliability accounting; heartbeat/reconnect metrics; unified bounded diagnostics; advanced sharding health/lifecycle and graceful shutdown accounting; pure and effectful controlled rolling restarts; cache eviction policies/stats and queue accounting; bounded handler queues/workers and slow-handler metrics; outbound priority/presence/application pacing; cooperative shutdown tracking. |
| **Optional features** | Persistent Gateway session checkpoints over `StateBackend`; shared-state provider integration (`SharedStateProvider`, role leases, shared IDENTIFY budget contract, rolling issuance, shared supervisor and pure shared rolling supervisor); shared rate-limit provider seam (`RateLimitProvider`, `RateLimits.Provider`, `shared_rate_limit_acquire`); effectful rolling restart entry points (additive, default behavior unchanged). |
| **Single-process in-memory reference providers** | `SharedStateStore`/`SharedStateProvider.Memory` and `SharedRateLimitStore`/`RateLimitProvider.Memory`: bounded mutex-protected simulations coordinating tasks within one process for deterministic contract tests and future adapter integration. They are not network, durable or cross-process stores. |
| **Deferred cross-process infrastructure** | Real network/durable external shared-state and rate-limit provider packages, cross-process coordinator/ownership deployment, provider clock-skew validation beyond caller `now_ms`, durable distributed coordination and production distributed-scalability claims. Core requires and bundles none of these. |
| **Local Gateway IDENTIFY permit enforcement** | Gateway IDENTIFY permits continue to use the process-local `StartGate` and `acquire_identify` path. The shared IDENTIFY budget provider contract is implemented and contract-tested, but it is **not wired into Gateway permit consumption** in this release. Shared runtime entry points do not provide cross-process IDENTIFY coordination. |
| **Deferred effectful shared runtime coordination** | Shared-state runtime integration covers the pure/non-effectful supervisor and rolling path. Effectful shared runtime coordination and shared coordinators for effectful rolling restarts remain separate future work. |
| **Cooperative shutdown limitations** | Shutdown is cooperative and bounded: grace/deadline accounting, cancelled/discarded work, worker-failure reporting and cleanup flags are tracked, but the SDK does not claim forced termination of every blocked task or thread. Lease loss aborts local session state; it does not transfer resume credentials to another process. |

## Migration guidance

### From `v0.19.0-preview` (Blood 0.0.30) to `v0.20.0-preview` (Blood 0.0.30)

1. Keep the verified official **Blood 0.0.30** toolchain. No compiler migration, `.Blood` lockfile update or `source:`/`tls.Tls` wiring change is required.
2. Update `bdiscord` and any optional `bdiscord_*` packages to the same `v0.20.0-preview` tag, then refresh with `blood pkg update` and `blood pkg lock`.
3. Run `blood check`, `blood lint`, `blood test --engine native --skip-tag native` and `blood build --dev`.

The SDK API is additive and source-compatible. Review these behavior and scope boundaries when adopting new features:

- Existing single-process supervisor, Gateway, rolling-restart, rate-limit and cache defaults remain unchanged. New rolling-restart and shared-runtime entry points are additive and opt-in where noted.
- Shared-state and shared rate-limit reference providers coordinate tasks inside one process only. Use external provider packages under separate design/verification for cross-process deployment; do not infer distributed locking or durability from the in-memory reference layers.
- Shared runtime lease loss aborts the socket and clears local resume state rather than transferring it; a replacement owner starts a fresh IDENTIFY within its budget. Renewals use a 250 ms local skew safety margin and bounded transient retries before loss.
- Persistent session recovery is opt-in and requires a private `StateBackend`; session checkpoints contain credential-like resume material and must not be logged or shared.
- Handler queues, effect workers, background workers and rolling restarts remain bounded; shutdown is cooperative and cannot force-terminate arbitrary blocked tasks.
- HTTP interactions, Webhook Events, OAuth2 and pagination behavior from `v0.19.0-preview` is preserved.

See [MIGRATION.md](MIGRATION.md), [INSTALL.md](INSTALL.md), [COMPATIBILITY.md](COMPATIBILITY.md) and the runtime feature guides for details.

## Versioning and compatibility

| Component | Version / requirement |
| --- | --- |
| Release-facing SDK (`bdiscord`), CLI, showcase (`hello`), core/voice benchmark packages | **0.20.0** |
| Optional voice/audio/music packages and applicable release-facing examples (`examples/music-bot*`, `examples/voice-*`) | **0.20.0** |
| Independent helper/demo/benchmark manifests (`apps/bdiscord-bench-effect`, `apps/bdiscord-bench-scheduler`, `examples/commands-tour`, `examples/dx-tour`, `examples/feature-tour`, `examples/management-tour`, `examples/minimal-bot`, `examples/m52-*`, `examples/http-interactions`, `examples/oauth2-tour`) | **0.1.0** (preserved) |
| Compiler | **Blood 0.0.30** (Windows x86-64 archive SHA-256 `cd2afe5aeeb4a63d72cf7800b27bb349a99b069ddbae7592852778dbf9fddbec`; Linux x86-64 CI pin `634709a5df3dcea0b6922ad6d48c426cfe92987f1457c4a13e678ab4915cf1ab`) |
| Lockfile | Unchanged `package.lock` (`c28f09053cb2` / Blood 0.0.30 official `.Blood` packages) |
| TLS provider | Explicit `tls.Tls` required; pure-Blood `tls.Unaudited` default in CLI/tests/examples; optional official `tls.awslc`/`crypto.awslc` opt-in |
| Release status | `v0.20.0-preview` current GitHub pre-release on Blood 0.0.30; previous published `v0.19.0-preview` and `v0.18.0-preview` remain on Blood 0.0.30 |

- No custom cryptography is added to the SDK; Blood TLS/crypto remain upstream pre-alpha unaudited implementations.
- Local snapshot consumers that pull packages through transitive `file://` sources need `BLOOD_PKG_ALLOW_LOCAL=1` for Blood package commands; this is a local testing convenience, not a publication path.

## Installation

Install the `v0.20.0-preview` release with Blood 0.0.30:

```sh
blood new mybot
cd mybot
blood pkg add github:ayoubboto/discord-blood@v0.20.0-preview --path apps/bdiscord --dry-run
blood pkg add github:ayoubboto/discord-blood@v0.20.0-preview --path apps/bdiscord
blood pkg lock
```

You can also build the CLI from this workspace and run `bdiscord new mybot`, which generates a ready-to-lock project pinned to `v0.20.0-preview` (or pass `--tag`). Historical `v0.19.0-preview` and `v0.18.0-preview` tags remain available on Blood 0.0.30; do not use `v0.17.0-preview` or older tags with Blood 0.0.30. See [INSTALL.md](INSTALL.md) for complete manifests, optional native dependency manifests, CLI build notes and historical installation paths.

## Verification

> All results below are Windows x86-64 offline verification of the `v0.20.0-preview` release source tree under Blood 0.0.30. No live Discord operation was performed. Strict native and consumer verification used an isolated temporary copy with separately installed, hash-verified official providers (not committed or bundled).

| Check | Result |
| --- | --- |
| Full workspace `blood check` / `blood lint` | `ok: check` / **0 lint findings** across **38 packages** |
| Workspace tests | **1100/1100 unique tests passing**: **1078/1078 pure/offline** + **22/22 strict native** |
| New regression tests | **89** new pure/offline tests over the 989-pure/1011-unique `v0.19.0-preview` baseline; **0** baseline tests removed |
| Per-package source declarations | `apps/bdiscord` **900 pure** (+89), `apps/bdiscord-voice` **115 pure**, `apps/hello` **17 pure**, `examples/music-bot` **7 pure**, `examples/music-bot-production` **27 pure + 1 strict native**, `examples/m52-help` **1 pure**, voice examples **6 pure** (commands 2, runtime 2, recovery 1, audio 1), provider packages **5 pure + 21 strict native** (dave 1+6, opus 2+8, ffmpeg 1+1, interop 1+1, workload 5 native), `examples/music-bot-core` **0 direct test declarations**, all other apps/examples packages **0**. Totals: **1078 pure + 22 strict native = 1100 unique tests** |
| Benchmarks | **87/87 available** (`ok=true`; 43 `bdiscord-bench` + 11 `bdiscord-bench-effect` + 3 `bdiscord-bench-scheduler` = 57 core + 30 voice/DAVE/audio/music; single-sample availability run, not a performance campaign) |
| CLI / showcase / simulator | `bdiscord --version` = `bdiscord 0.20.0`; `showcase --demo` exit 0; commands/dx/feature/management tours exit 0; music-bot simulator all 20 flags true; OAuth2 tour exit 0; HTTP interactions example without a public key exits 2 without opening a socket; `m52` `try`/`inspect`/`doctor` pass |
| Scaffold / deploy fixtures | `bdiscord new` dry-run and file creation validate offline; generated README requires Blood 0.0.30 or newer for default `v0.20.0-preview` and maps historical `v0.19.0-preview`/`v0.18.0-preview` to Blood 0.0.30 (plus older mappings and custom-tag guidance); `bdiscord deploy` read-only preview passes and missing consumer schema fails exit 2 |
| Production preflight | **11/11 positive** under Blood 0.0.30 with `core/voice/production 0.20.0`, verified official libopus 1.6.1 and libdave 1.3.0; missing expected commit and wrong/unavailable compiler negatives fail closed (exit 1) |
| Isolated standalone bot verification | The currently available older private checkout contains **67** bot-owned pure tests and passed **67/67**, check ok, 0 lint findings, build and offline demo exit 0 in an isolated temporary copy (private source not included in release archives; original bot files untouched). Historical 76 bot-owned tests = 67 preserved + 6 M7-A + 3 M7-B; the later private branch with those nine additional bot-owned tests was unavailable for this verification and is not claimed as executed. |
| Strict native lane | **22/22 passed** (libdave 6, libopus 8, FFmpeg 1, interop 1, workload 5, production 1) in an isolated temporary copy using hash-verified official libdave 1.3.0 (`1764d01a...`, 1,921,024 bytes) and libopus 1.6.1 (`00fdbcf1...`, 532,480 bytes) plus FFmpeg 9.0.1; cleanup assertions passed |
| Fresh consumers | Isolated local-snapshot consumers for core, voice, Opus, DAVE, FFmpeg and legacy manual `Command` trait all passed lock/check/lint/test (**1/1** each)/build/run; Opus reported `integrity=true version=1.6.1 active=0`; DAVE reported `integrity=true protocol=1 active=0` with native logs discarded; FFmpeg reported `available=true missing_fail_closed=true`; legacy proved original `command_spec`/`from_context` contract compatibility |
| Runtime regressions | Gateway reliability/outbound pacing, sharding/health/shutdown, pure and effectful rolling restart, handler isolation/backpressure, session recovery, unified diagnostics, shared-state role/fencing/safe-until/issuance contracts and shared rate-limit reservation/retry/fault contracts covered by deterministic pure tests |
| Synthetic stress assessment | One focused synthetic Gateway/sharding stress run was justified by scheduling/worker changes and completed offline (16-shard effectful supervisor); no unrelated voice soak campaign was run |
| Rolling restart batch investigation | Focused offline investigation reproduced a concurrent per-shard `refresh_gate` generation race at `batch_size > 1`; corrected to one coordinator refresh per batch. Deterministic regressions cover 4-shard `batch_size = 2` and 8-shard `batch_size = 4` with `max_concurrency = 2`, each targeting every shard exactly once with readiness established, bounded availability, exact IDENTIFY counts and worker cleanup; both passed 10/10 repeated runs after the fix and failed against the pre-fix runtime. |
| Documentation / hygiene | Markdown UTF-8 and relative link/asset validation pass; badge SVG/XML parse and benchmark JSON parse; `scripts/blood-badge.mjs --check` preserves approved red Blood 0.0.30 badge; no tracked credentials, private identifiers, personal paths or binaries; public archives contain no private tooling, credentials or provider binaries |
| Release artifacts | `discord-blood-0.20.0-preview-source.zip`, `discord-blood-0.20.0-preview-source.tar.gz`, `discord-blood-0.20.0-preview-windows-x86_64.zip`, `SHA256SUMS` and `SHA256SUMS.txt` built outside the repository; fresh extraction/check/lint/build/smoke and checksum verification passed |

Details are recorded in [TESTING.md](TESTING.md).

## Test-count reconciliation

- **Baseline `v0.19.0-preview`:** **1011 unique tests** = **989 pure/offline** + **22 strict native**; **87** benchmarks preserved.
- **Current `v0.20.0-preview` inventory:** **1100 unique tests** = **1078 pure/offline** + **22 strict native**. The **89** new pure/offline tests cover Gateway reliability and outbound pacing, advanced sharding/graceful shutdown, pure and effectful rolling restarts, backpressure/cache policies, handler isolation, session recovery, runtime diagnostics, shared-state leases/IDENTIFY/rolling issuance, shared runtime safe-until/renewal/issuance gates, and shared rate-limit reservation/reconciliation/retry/fault behavior. **0** baseline tests were removed; **87** benchmarks are preserved.
- **Per-package source reconciliation:** direct `test` declarations across the 38 packages total **1078 pure/offline + 22 strict native = 1100** (apps/bdiscord 900 pure, apps/bdiscord-voice 115 pure, apps/hello 17 pure, examples/music-bot 7 pure, examples/music-bot-production 27 pure + 1 strict native, examples/m52-help 1 pure, voice examples 6 pure, provider packages 5 pure + 21 strict native). **`examples/music-bot-core` contains zero direct test declarations**; all other apps/examples packages also contain zero direct test declarations.
- **Execution result:** all **1100/1100 unique tests passed** on the release tree under Blood 0.0.30 on Windows x86-64: **1078/1078 pure/offline** plus **22/22 strict native**. Strict native execution used an isolated temporary copy with hash-verified official libdave 1.3.0 and libopus 1.6.1 (providers remain ignored local dependencies and are not committed or bundled) plus FFmpeg 9.0.1.
- **Isolated bot accounting:** the currently available older private standalone bot checkout contains **67** bot-owned tests; all **67/67** passed in the isolated copy with check ok, 0 lint findings, build and offline demo exit 0. Historical **76** bot-owned tests consisted of **67 preserved + 6 M7-A + 3 M7-B**. The later private branch containing the nine additional bot-owned tests was unavailable for this verification; those nine tests are not attributed to dependencies, are not claimed as executed in this release, and are not merged into the SDK's 1100-test count.

## Release artifacts

The release preparation build produces and preserves outside temporary directories:

- `discord-blood-0.20.0-preview-source.zip` — public source workspace, docs, examples and licenses; internal metadata/tooling/binaries/credentials excluded by `.releaseignore`.
- `discord-blood-0.20.0-preview-source.tar.gz` — equivalent public source archive.
- `discord-blood-0.20.0-preview-windows-x86_64.zip` — Windows x86-64 `bdiscord.exe`, `showcase.exe`, public source workspace, docs, examples, licenses and `PACKAGE-README.txt`.
- `SHA256SUMS` and `SHA256SUMS.txt` — SHA-256 checksums for all three archives.

Fresh extraction, binary execution, source check/lint/build/smoke, checksum verification and archive hygiene are performed before publication.

## Known limitations

- **No production distributed scalability is claimed.** Shared-state and shared rate-limit reference providers are single-process in-memory simulations only. Real network/durable cross-process providers, external stores, cross-process locks and production distributed coordination require separate provider packages and verification.
- **Local Gateway IDENTIFY permit enforcement:** Gateway IDENTIFY permits still use process-local `StartGate`; the shared IDENTIFY budget provider contract is not wired into Gateway runtime. Do not rely on shared runtime entry points for cross-process IDENTIFY coordination.
- **Shared runtime scope:** shared-state runtime integration covers pure/non-effectful supervision and rolling restarts. Effectful shared runtime coordination and shared coordinators for effectful rolling restarts remain deferred.
- **Clock skew and lease safety:** runtime renewal uses a conservative 250 ms local safe-until margin and refuses to operate beyond it; the in-memory provider does not enforce broader provider/local clock-skew validation beyond caller-supplied `now_ms`.
- **Lease loss and recovery:** lease loss aborts the socket and clears local session state rather than transferring resume credentials. Persistent Gateway recovery checkpoints are opt-in and require a private `StateBackend`.
- **Cooperative shutdown:** shutdown is cooperative and bounded; tracking reports unfinished work and worker failures but does not force-terminate arbitrary blocked tasks.
- **Rate-limit scope limits:** full `X-RateLimit-Scope` book behavior and per-webhook-ID route keys remain deferred; the shared rate-limit provider preserves current `RateBook` semantics.
- **Existing v0.19 and voice limitations:** no audio receive/recording; no external streaming-service URL playback; OAuth2 has no per-request local scope verification and token storage is application-owned; HTTP interactions/Webhook Events handlers are synchronous and dedupe is process-local; pagination fails closed on timestamp ties; inline function-valued autocomplete callbacks remain unsupported by Blood 0.0.30 attrs; Linux/macOS and hosted GitHub Actions remain unverified; Blood TLS/crypto remain unaudited; no live Discord operation is claimed under Blood 0.0.29 or Blood 0.0.30.
