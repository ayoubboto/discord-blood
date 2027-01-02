## v0.21.0-preview published pre-release verification (Windows x86-64, Blood 0.0.30, offline)

> **Status:** `v0.21.0-preview` is published as a GitHub pre-release on Blood 0.0.30 (published 2027-01-02). The previous published `v0.20.0-preview`, `v0.19.0-preview` and `v0.18.0-preview` pre-releases remain on Blood 0.0.30; the sections below remain the preserved published evidence for those releases. The original immutable tagged snapshot retains historical release-candidate wording in its files; current-main documentation records publication status.

| Line | Unique tests | Pure/offline | Strict native | Notes |
| --- | --- | --- | --- | --- |
| Published `v0.20.0-preview` (baseline) | **1100** | **1078** | **22** | 89 new pure/offline tests over the 1011-test v0.19 baseline; 87 benchmarks preserved |
| Published `v0.21.0-preview` | **1133** | **1111** | **22** | **33** new pure/offline tests over the 1100-test v0.20 baseline; **0** baseline tests removed; **87** benchmarks preserved; **1133/1133 unique tests passed** = **1111/1111 pure/offline** + **22/22 strict native** |

> **Release documentation validation modes:** `node scripts/release-docs-check.mjs --check` validates development branches against this documented published baseline: docs/badge consistency must match the baseline and source test declarations may exceed it but must not fall below it (no baseline tests removed). Final release preparation uses `node scripts/release-docs-check.mjs --check --release-prep`, which additionally requires source test declarations to exactly match documented counts so stale release-preparation totals fail.

### Source inventory and accounting

- **Inventory method:** listed the same CI package selectors and reconciled direct `test` declarations on the release tree: **1111 pure/offline + 22 strict native = 1133 unique tests**. The 33 new pure/offline tests cover streaming Ogg boundary repack/seek/cleanup, sample-accurate scheduling/gapless transitions, processing/crossfade paths, metadata extraction, bounded `AudioSourceProvider` handles/custom forwarding, playlists/queue persistence/restore authorization/search/history/shuffle/settings/inactivity/diagnostics, runtime overlap capacity, and release stress/cleanup cycles. No baseline tests were removed.
- **Accurate result statement:** all **1133/1133 unique workspace tests passed** on the release tree under Blood 0.0.30 on Windows x86-64: **1111/1111 pure/offline** + **22/22 strict native**. Strict native execution used hash-verified official libdave 1.3.0 and libopus 1.6.1 (providers remain ignored local dependencies and are not committed or bundled) plus FFmpeg 9.0.1.
- **Badge reconciliation:** `offline-tests-1111.svg` intentionally reports the **1111/1111 pure/offline** lane (same convention as the prior `offline-tests-1078.svg` badge); README alt text and this record state the combined **1133/1133 unique** total including **22/22 strict native** as `1111 pure/offline + 22 strict native = 1133 unique`. No published badge or asset was replaced.
- **Per-package source declarations:** `apps/bdiscord` **900 pure**, `apps/bdiscord-voice` **148 pure** (+33 over v0.20's 115), `apps/hello` **17 pure**, `examples/music-bot` **7 pure**, `examples/music-bot-production` **27 pure + 1 strict native**, `examples/m52-help` **1 pure**, voice examples **6 pure** (commands 2, runtime 2, recovery 1, audio 1), provider packages **5 pure + 21 strict native** (`bdiscord-voice-dave` 1 pure + 6 native, `bdiscord-voice-opus` 2 pure + 8 native, `bdiscord-voice-ffmpeg` 1 pure + 1 native, `bdiscord-voice-interop` 1 pure + 1 native, `bdiscord-voice-workload` 5 native). **`examples/music-bot-core` contains zero direct test declarations**; all other apps/examples packages also contain zero direct test declarations. Totals: **1111 pure + 22 strict native = 1133 unique tests**.
- **Isolated standalone bot accounting:** the isolated private standalone bot copy used for this verification contains **76** bot-owned tests; all **76/76** passed with check ok, 0 lint findings, build and offline demo exit 0. Earlier release records describing a 67-test copy are preserved as historical; the copy's private source is not included in release archives.

### Release verification (Windows x86-64, Blood 0.0.30)

| Check | Result |
| --- | --- |
| Toolchain | Official Blood 0.0.30 Windows x86-64 archive verified; `blood --version` = `blood 0.0.30 (#29ac5249, store vintage #0a10e4f8)` |
| Workspace check / lint | Full **38-package** `blood check` ok; `blood lint` **0 findings**; `package.lock` unchanged official `.Blood` packages at `c28f09053cb2` (Blood 0.0.30) |
| Pure/offline lane (`--engine native --skip-tag native`) | **1111/1111 passing** (`listed=0 picked=1111 executed=1111 passed=1111 failed=0 skipped=0 refused=0`) |
| Strict native lane (`--tag native`) | **22/22 passed** (`listed=0 picked=22 executed=22 passed=22 failed=0 skipped=0 refused=0`): libdave 6, libopus 8, FFmpeg 1, interop 1, workload 5, production 1; official libdave 1.3.0 SHA-256 `1764d01a717acc27e6f89d168b26674289999b36ff4690fd963e8c4acf84602e` (x64, 1,921,024 bytes) and official libopus 1.6.1 SHA-256 `00fdbcf1b0397c0c56d92cda3df15e84f89644cdb777be75c9858c543b83b4be` (x64, 532,480 bytes) verified; FFmpeg 9.0.1 on PATH; cleanup assertions passed |
| Benchmarks | **87/87 available** (`ok=true`; 57 core + 30 voice/DAVE/audio/music; single-sample availability run `--samples 1 --min-ms 1 --json`). Same-host measured comparison against `v0.20.0-preview` commit `f603192` (`--samples 3 --min-ms 20 --json`, 87/87 compared): median per-benchmark delta **-0.03%** (43 faster / 44 slower; host variance, no speedup claim), allocations unchanged 84/87, expected increases in 3 music snapshot/diagnostics/shuffle benchmarks (`bench_music_queue_shuffle_move`, `bench_music_snapshot_json`, `bench_voice_music_runtime_diagnostics_json`) from new fields; `bench_voice_opus_frames_track` allocations/copies unchanged with higher heap bytes per iteration |
| CLI / showcase / simulator | `blood build --dev apps/bdiscord-cli` and `apps/hello` pass; `bdiscord --version` prints `bdiscord 0.21.0`; `showcase --demo` exit 0; commands/dx/feature/management tours exit 0; music-bot simulator all 20 flags true (`media_frames=8`, `udp_packets=9`, `active_udp=0`, `active_voice=0`); OAuth2 offline tour exit 0 and outputs RFC 7636 PKCE S256 challenge/scopes; HTTP interactions example without `DISCORD_PUBLIC_KEY` exits 2 without opening a socket; `m52` `try` (explicit command), `inspect` and `doctor` pass |
| Scaffold / deploy fixtures | `bdiscord new` dry-run and file creation validate offline; generated manifest pins `v0.21.0-preview` and README requires Blood 0.0.30 or newer for default and maps historical `v0.20.0-preview`/`v0.19.0-preview`/`v0.18.0-preview` to Blood 0.0.30 (older historical mappings and custom-tag guidance preserved); `bdiscord deploy --remote "[]"` read-only preview passes; missing `--commands-file` fails exit 2 |
| Production preflight | **11/11 positive** under Blood 0.0.30 with `core/voice/production 0.21.0`, verified official libopus 1.6.1 and libdave 1.3.0; missing expected commit and wrong/unavailable compiler negatives fail closed (exit 1) |
| Fresh isolated consumers | Against a local snapshot commit tagged `v0.21.0-preview-ci` (`BLOOD_PKG_ALLOW_LOCAL=1`): core **6** deps, check/lint, pure **1/1**, build, run exits 2 `Set DISCORD_BOT_TOKEN`; voice **7** deps, check/lint, pure **1/1**, build, run `voice-consumer-ok=true valid=true`; legacy manual `Command` trait consumer (only `command_spec`/`from_context`) **6** deps, check/lint, pure **1/1**, build, run `legacy-command-ok=true`; Opus/DAVE/FFmpeg **8** deps each, check/lint, native/pure **1/1** each, build, run: Opus `available=true integrity=true version=1.6.1 active=0`, DAVE `available=true integrity=true protocol=1 active=0` (native logs discarded), FFmpeg `available=true missing_fail_closed=true` |
| Isolated standalone bot | Isolated private checkout **76/76** bot-owned pure tests, check ok, 0 lint findings, build and offline demo exit 0 in an isolated temporary copy (private source not included in public release); original bot files untouched |
| Stress and cleanup regressions | `apps/bdiscord-voice/release_v021_tests.blood`: 6-guild overlapping playback stress (≤4 codec contexts per guild, 12 tracks started/ended, all completed, clean shutdown with 0 active/opened=closed) and 10 repeated playback/seek/skip/stop cycles plus 10 streaming cancellation cycles (0 leaked codec contexts); focused processing/crossfade/seek/metadata/queue tests passed |
| Documentation / hygiene | Markdown UTF-8 and relative link/asset validation pass; badge SVG/XML parse and benchmark JSON parse; `scripts/blood-badge.mjs --check` preserves approved red Blood 0.0.30 badge; no tracked credentials, private identifiers, personal paths or binaries; public archives exclude private tooling, credentials and provider binaries |
| Archives | `tools/package-public.ps1 -Version 0.21.0-preview` built source zip/tar.gz; Windows x86-64 archive includes `bdiscord.exe` reporting `bdiscord 0.21.0`, `showcase.exe --demo` exit 0, source workspace, docs, examples, licenses and `PACKAGE-README.txt`; fresh extraction check/lint/build/smoke and SHA-256 checksum verification pass |
| Live Discord / OAuth2 / endpoints | **No live Discord, OAuth2, webhook-registration, URL-registration or endpoint-delivery operation** was performed under Blood 0.0.29 or Blood 0.0.30; historical live evidence remains M7-B (Blood 0.0.26) and M7-C Phase C (Blood 0.0.28) only |

### Release changes

- **Version alignment:** release-facing `bdiscord`, CLI, showcase, core/voice benchmark packages, optional voice/audio/music packages and applicable release-facing examples (`examples/music-bot*`, `examples/voice-*`) are `0.21.0`; independent helper/demo/benchmark manifests retain `0.1.0`; `apps/bdiscord/main.blood` `VERSION_TRIPLE = "0.21.0"`; production preflight expects `0.21.0`; `bdiscord new` defaults to `v0.21.0-preview` with Blood 0.0.30 or newer for default and Blood 0.0.30 for historical `v0.20.0-preview`/`v0.19.0-preview`/`v0.18.0-preview`; `tools/package-public.ps1` defaults to `0.21.0-preview`; CI consumer tag is `v0.21.0-preview-ci`; README version badge is `version-v0.21.0-preview.svg` and test badge is `offline-tests-1111.svg` (1111/1111 pure/offline passing, alt text records 1133/1133 unique tests passed including 22 strict native); approved README design/logo/red Blood badge/assets preserved.
- **Feature coverage:** 33 new regression tests and accompanying feature guides cover streaming Ogg boundary repack/seek/gapless scheduling, processing/crossfade paths, metadata extraction and source-provider bounds, bounded music playlists/persistence/restore authorization/search/history/shuffle/settings/inactivity/diagnostics, runtime overlap capacity and release stress/cleanup cycles. Review corrections F1–F10 and three non-blocking hardening items (dynamic overlap capacity/transactional settings, prepared mixed-frame clearing, limiter stats merge) are covered by focused regressions. Existing tests and APIs remain preserved.
- **Scope boundaries:** processing and overlapping crossfade are disabled by default and existing fast paths are preserved; queue persistence is explicit/opt-in and restore requires authorization; metadata extraction is local/in-memory only, timeout/cancellation is cooperative, and FFmpeg/ffprobe probing is optional/unbundled; no five-silence-frame playback-break transmission, external HTTP(S)/SSRF provider, DAVE send-boundary changes or inbound audio receive/recording is added; core v0.20 runtime/shared-coordination limits remain.
- **Documentation:** added [release-notes-0.21.0-preview.md](release-notes-0.21.0-preview.md) and badges `version-v0.21.0-preview.svg`/`offline-tests-1111.svg`; updated README, CHANGELOG, INSTALL, MIGRATION, API, COMPATIBILITY, PLATFORM-SUPPORT, PERFORMANCE, QUICKSTART, index, ROADMAP, V1-BACKLOG, SECURITY, CONTRIBUTING, THREAT-MODEL, voice/music/source guides, examples and release artifacts without redesigning the README.
- **Artifacts:** `discord-blood-0.21.0-preview-source.zip`/`.tar.gz`, `discord-blood-0.21.0-preview-windows-x86_64.zip`, `SHA256SUMS` and `SHA256SUMS.txt` built from the final release commit outside temporary directories; fresh extraction passed check/lint/build/smoke and checksum verification before publication.

---

## v0.20.0-preview release verification (Windows x86-64, Blood 0.0.30, offline; preserved historical evidence)

> **Status:** `v0.20.0-preview` is the previous published GitHub pre-release on Blood 0.0.30. The previous published `v0.19.0-preview` and `v0.18.0-preview` pre-releases remain on Blood 0.0.30; the sections below remain the preserved published evidence for those releases.

| Line | Unique tests | Pure/offline | Strict native | Notes |
| --- | --- | --- | --- | --- |
| Previous published `v0.19.0-preview` (baseline) | **1011** | **989** | **22** | 56 new pure/offline tests over the 955-test v0.18 baseline; 87 benchmarks preserved |
| Published `v0.20.0-preview` | **1100** | **1078** | **22** | **89** new pure/offline tests over the 1011-test v0.19 baseline; **0** baseline tests removed; **87** benchmarks preserved; **1100/1100 unique tests passed** = **1078/1078 pure/offline** + **22/22 strict native** |

### Source inventory and accounting (v0.20.0-preview historical)

- **Inventory method:** listed the same CI package selectors and reconciled direct `test` declarations on the release tree: **1078 pure/offline + 22 strict native = 1100 unique tests**. The 89 new pure/offline tests cover Gateway reliability/failure classification and outbound pacing, advanced sharding health/lifecycle and graceful shutdown accounting, controlled pure and effectful rolling restarts with readiness/budget/worker cleanup, cache eviction policies and queue accounting, bounded handler queues/workers and slow-handler metrics, opt-in session recovery, unified runtime diagnostics, shared-state leases/fencing/IDENTIFY/rolling issuance, shared runtime safe-until/renewal/issuance gates and shared rate-limit reservation/reconciliation/retry/fault behavior. No baseline tests were removed.
- **Accurate result statement:** all **1100/1100 unique workspace tests passed** on the release tree under Blood 0.0.30 on Windows x86-64: **1078/1078 pure/offline** + **22/22 strict native**. Strict native execution used an isolated temporary copy with hash-verified official libdave 1.3.0 and libopus 1.6.1 (providers remain ignored local dependencies and are not committed or bundled) plus FFmpeg 9.0.1.
- **Per-package source declarations:** `apps/bdiscord` **900 pure** (+89 over v0.19's 811), `apps/bdiscord-voice` **115 pure**, `apps/hello` **17 pure**, `examples/music-bot` **7 pure**, `examples/music-bot-production` **27 pure + 1 strict native**, `examples/m52-help` **1 pure**, voice examples **6 pure** (commands 2, runtime 2, recovery 1, audio 1), provider packages **5 pure + 21 strict native** (`bdiscord-voice-dave` 1 pure + 6 native, `bdiscord-voice-opus` 2 pure + 8 native, `bdiscord-voice-ffmpeg` 1 pure + 1 native, `bdiscord-voice-interop` 1 pure + 1 native, `bdiscord-voice-workload` 5 native). **`examples/music-bot-core` contains zero direct test declarations**; all other apps/examples packages also contain zero direct test declarations. Totals: **1078 pure + 22 strict native = 1100 unique tests**.
- **Standalone private bot accounting:** the currently available older private standalone bot checkout contains **67** bot-owned tests; all **67/67** passed in an isolated copy with check ok, 0 lint findings, build and offline demo exit 0. Historical **76** bot-owned tests consisted of **67 preserved + 6 M7-A + 3 M7-B**. The later private branch containing the nine additional bot-owned tests was unavailable for this verification; those nine tests are not attributed to dependencies, are not claimed as executed in this release, and are not merged into the SDK's 1100-test count. The SDK preserves all 1011 baseline tests and adds 89 new pure/offline tests with zero SDK test coverage removed.

### Release verification (Windows x86-64, Blood 0.0.30)

| Check | Result |
| --- | --- |
| Toolchain | Official Blood 0.0.30 Windows x86-64 archive verified; `blood --version` = `blood 0.0.30 (#29ac5249, store vintage #0a10e4f8)` |
| Workspace check / lint | Full **38-package** `blood check` ok; `blood lint` **0 findings**; `package.lock` unchanged official `.Blood` packages at `c28f09053cb2` (Blood 0.0.30) |
| Pure/offline lane (`--engine native --skip-tag native`) | **1078/1078 passing** (`listed=0 picked=1078 executed=1078 passed=1078 failed=0 skipped=0 refused=0`) |
| Strict native lane (`--tag native`) | **22/22 passed** (`picked=22 executed=22 passed=22`) in an isolated temporary copy: libdave 6, libopus 8, FFmpeg 1, interop 1, workload 5, production 1; official libdave 1.3.0 SHA-256 `1764d01a717acc27e6f89d168b26674289999b36ff4690fd963e8c4acf84602e` (x64, 1,921,024 bytes) and official libopus 1.6.1 SHA-256 `00fdbcf1b0397c0c56d92cda3df15e84f89644cdb777be75c9858c543b83b4be` (x64, 532,480 bytes) verified; FFmpeg 9.0.1 on PATH; cleanup assertions passed |
| Benchmarks | **87/87 available** (`ok=true`; 43 `bdiscord-bench` + 11 `bdiscord-bench-effect` + 3 `bdiscord-bench-scheduler` = 57 core + 30 voice/DAVE/audio/music; single-sample availability run `--samples 1 --min-ms 1 --json`, not a performance campaign) |
| CLI / showcase / simulator | `blood build --dev apps/bdiscord-cli` and `apps/hello` pass; `bdiscord --version` prints `bdiscord 0.20.0`; `showcase --demo` exit 0; commands/dx/feature/management tours exit 0; music-bot simulator all 20 flags true (`media_frames=8`, `udp_packets=9`, `active_udp=0`, `active_voice=0`); OAuth2 offline tour exit 0 and outputs RFC 7636 PKCE S256 challenge/scopes; HTTP interactions example without `DISCORD_PUBLIC_KEY` exits 2 without opening a socket; `m52` `try` (explicit command), `inspect` and `doctor` pass |
| Scaffold / deploy fixtures | `bdiscord new` dry-run and file creation validate offline; generated manifest pins `v0.20.0-preview` and README requires Blood 0.0.30 or newer for default and maps historical `v0.19.0-preview`/`v0.18.0-preview` to Blood 0.0.30 (older historical mappings and custom-tag guidance preserved); `bdiscord deploy --remote "[]"` read-only preview passes; missing/invalid `--commands-file` fails exit 2 |
| Production preflight | **11/11 positive** under Blood 0.0.30 with `core/voice/production 0.20.0`, verified official libopus 1.6.1 and libdave 1.3.0; missing expected commit and wrong/unavailable compiler negatives fail closed (exit 1) |
| Fresh isolated consumers | Against a local snapshot commit tagged `v0.20.0-preview-ci` (`BLOOD_PKG_ALLOW_LOCAL=1`): core **6** deps, check/lint, pure **1/1**, build, run exits 2 `Set DISCORD_BOT_TOKEN`; voice **7** deps, check/lint, pure **1/1**, build, run `voice-consumer-ok=true valid=true`; legacy manual `Command` trait consumer (only `command_spec`/`from_context`) **6** deps, check/lint, pure **1/1**, build, run `legacy-command-ok=true`; Opus/DAVE/FFmpeg **8** deps each, check/lint, native **1/1** each, build, run: Opus `available=true integrity=true version=1.6.1 active=0`, DAVE `available=true integrity=true protocol=1 active=0 logs_discarded=5`, FFmpeg `available=true missing_fail_closed=true` |
| Isolated standalone bot | Currently available older private checkout **67/67** bot-owned pure tests, check ok, 0 lint findings, build and offline demo exit 0 in an isolated temporary copy (private source not included in public release); original bot files untouched. Historical 76 = 67 preserved + 6 M7-A + 3 M7-B; later branch with nine additional bot-owned tests unavailable for this verification and not executed/claimed. |
| Synthetic Gateway/sharding stress (16-shard supervisor, separate from rolling-restart evidence) | One focused offline run using a deterministic simulated Gateway/clock harness: **16 shards**, effectful per-shard `HandlerRuntime` (4 effect workers, queue 64), 2 s bounded run; **16/16** completed, **16** connections and READY frames, all 16 health entries healthy, no worker failures and no unfinished jobs/effect jobs, diagnostics JSON parsed and secret-free. No unrelated voice soak campaign was run. The temporary stress harness was not committed. |
| Rolling restart batch investigation (minimal offline fixture) | **Root cause:** an actual runtime coordination defect in rolling restarts with `batch_size > 1`. Each restarted shard called `rs_refresh_gate` concurrently; the first refresh incremented `StartGate.generation`, so another shard's captured generation became stale, `refresh_gate` returned false and that shard task exited its restart loop without starting a replacement generation, eventually hitting readiness/operation timeout. It was not a simulated-clock or transport-appearance issue. **Fix:** both pure and effectful rolling supervisors refresh the shared IDENTIFY gate once in the coordinator for the whole batch before issuing restart requests (retry attempts refresh again); shard tasks consume fresh permits when starting their replacement generation, and refresh failure fails closed with `identify_refresh_failed`. **Deterministic regression coverage:** pure 4-shard `batch_size = 2`, `max_unavailable = 2`, `max_concurrency = 2`, and effectful 8-shard `batch_size = 4`, `max_unavailable = 4`, `max_concurrency = 2`, with derived initial/batch readiness budgets; every targeted shard restarts exactly once, readiness is re-established, `max_unavailable` is respected, per-shard IDENTIFY counts are exact, and effectful worker queues/counters clean up. Both tests failed against the pre-fix runtime and passed **10/10** repeated runs each after the fix. |
| Documentation / hygiene | Markdown UTF-8 and relative link/asset validation pass; badge SVG/XML parse and benchmark JSON parse; `scripts/blood-badge.mjs --check` preserves approved red Blood 0.0.30 badge; no tracked credentials, private identifiers, personal paths or binaries; public archives exclude private tooling, credentials and provider binaries |
| Archives | `tools/package-public.ps1 -Version 0.20.0-preview` built source zip/tar.gz; Windows x86-64 archive includes `bdiscord.exe` reporting `bdiscord 0.20.0`, `showcase.exe --demo` exit 0, source workspace, docs, examples, licenses and `PACKAGE-README.txt`; fresh extraction check/lint/build/smoke and SHA-256 checksum verification pass |
| Live Discord / OAuth2 / endpoints | **No live Discord, OAuth2, webhook-registration, URL-registration or endpoint-delivery operation** was performed under Blood 0.0.29 or Blood 0.0.30; historical live evidence remains M7-B (Blood 0.0.26) and M7-C Phase C (Blood 0.0.28) only |

### Release changes

- **Version alignment:** release-facing `bdiscord`, CLI, showcase, core/voice benchmark packages, optional voice/audio/music packages and applicable release-facing examples (`examples/music-bot*`, `examples/voice-*`) are `0.20.0`; independent helper/demo/benchmark manifests retain `0.1.0` (including `examples/http-interactions`/`examples/oauth2-tour`); `apps/bdiscord/main.blood` `VERSION_TRIPLE = "0.20.0"`; production preflight expects `0.20.0`; `bdiscord new` defaults to `v0.20.0-preview` with Blood 0.0.30 or newer for default and Blood 0.0.30 for historical `v0.19.0-preview`/`v0.18.0-preview`; `tools/package-public.ps1` defaults to `0.20.0-preview`; CI consumer tag is `v0.20.0-preview-ci`; README version badge is `version-v0.20.0-preview.svg` and test badge is `offline-tests-1078.svg` (1078/1078 pure/offline passing, alt text records 1100/1100 unique tests passed including 22 strict native); approved README design/logo/red Blood badge/assets preserved.
- **Feature coverage:** 89 new regression tests and accompanying feature guides cover Gateway reliability/failure classification, outbound pacing, unified runtime diagnostics, advanced sharding/health/shutdown, controlled pure and effectful rolling restarts, cache/backpressure policies, handler isolation, opt-in session recovery, shared-state leases/fencing/IDENTIFY/rolling issuance, shared runtime coordination and shared rate-limit provider contracts. Two multi-shard rolling-restart regressions (`batch_size` 2 and 4 with constrained IDENTIFY concurrency) cover the coordinator batch refresh fix and worker cleanup. Existing tests and APIs remain preserved.
- **Scope boundaries:** shared-state and shared rate-limit reference providers are single-process in-memory simulations only; cross-process providers, effectful shared runtime coordination and production distributed scalability are deferred. Gateway IDENTIFY permits remain process-local `StartGate`; shutdown remains cooperative and bounded; lease loss clears local resume state rather than transferring credentials. Persistent session recovery is opt-in and requires a private `StateBackend`.
- **Documentation:** added [release-notes-0.20.0-preview.md](release-notes-0.20.0-preview.md), [GATEWAY-RELIABILITY.md](GATEWAY-RELIABILITY.md), [GATEWAY-OUTBOUND-PACING.md](GATEWAY-OUTBOUND-PACING.md), [RUNTIME-DIAGNOSTICS.md](RUNTIME-DIAGNOSTICS.md), [SHARDING-SCALABILITY.md](SHARDING-SCALABILITY.md), [ROLLING-RESTART-EXECUTION.md](ROLLING-RESTART-EXECUTION.md), [BACKPRESSURE-CACHE.md](BACKPRESSURE-CACHE.md), [HANDLER-ISOLATION.md](HANDLER-ISOLATION.md), [SESSION-RECOVERY.md](SESSION-RECOVERY.md), [SHARED-STATE-FOUNDATION.md](SHARED-STATE-FOUNDATION.md), [SHARED-STATE-RUNTIME.md](SHARED-STATE-RUNTIME.md) and [SHARED-RATE-LIMITS.md](SHARED-RATE-LIMITS.md); updated README, CHANGELOG, INSTALL, MIGRATION, API, COMPATIBILITY, PLATFORM-SUPPORT, PERFORMANCE, QUICKSTART, index, ROADMAP, V1-BACKLOG, SECURITY, CONTRIBUTING, THREAT-MODEL, endpoint/Gateway coverage, simulator/command/voice/music guides and release badges without redesigning the README.
- **Artifacts:** `discord-blood-0.20.0-preview-source.zip`/`.tar.gz`, `discord-blood-0.20.0-preview-windows-x86_64.zip`, `SHA256SUMS` and `SHA256SUMS.txt` built from the final release commit outside temporary directories; fresh extraction passed check/lint/build/smoke and checksum verification before publication.

---

## v0.19.0-preview release verification (Windows x86-64, Blood 0.0.30, offline)

> **Status:** `v0.19.0-preview` is the previous published GitHub pre-release on Blood 0.0.30. The previous published `v0.18.0-preview` pre-release remains on Blood 0.0.30; the section below the divider remains the preserved published `v0.18.0-preview` evidence.

| Line | Unique tests | Pure/offline | Strict native | Notes |
| --- | --- | --- | --- | --- |
| Previous published `v0.18.0-preview` (baseline) | **955** | **933** | **22** | 23 new pure/offline tests over the 932-test v0.17 baseline; 87 benchmarks preserved |
| Published `v0.19.0-preview` | **1011** | **989** | **22** | **56** new pure/offline tests over the 955-test v0.18 baseline; **0** baseline tests removed; **87** benchmarks preserved; **1011/1011 unique tests passed** = **989/989 pure/offline** + **22/22 strict native** |

### Source inventory and accounting

- **Inventory method:** listed the same CI package selectors and reconciled direct `test` declarations on the release tree: **989 pure/offline + 22 strict native = 1011 unique tests**. The 56 new pure/offline tests cover PRs #38–#47 and review regressions (command framework/context menus/resolved entities/subcommand helpers, Gateway cache consistency and eviction-safe message scope cleanup, HTTP interactions and Webhook Events verification/deduplication/local-receipt budgets, widget PNG/invite CSV/role connections, OAuth2 callback/endpoints/redaction, scoped autocomplete metadata and legacy `Command` trait compatibility, bounded pagination limits/dedupe/timestamp ties, structured error redaction/serialization and documentation/API coverage). No baseline tests were removed.
- **Accurate result statement:** all **1011/1011 unique workspace tests passed** on the release tree under Blood 0.0.30 on Windows x86-64: **989/989 pure/offline** + **22/22 strict native**. Strict native execution used an isolated temporary copy with hash-verified official libdave 1.3.0 and libopus 1.6.1 (providers remain ignored local dependencies and are not committed or bundled) plus FFmpeg 9.0.1.
- **Per-package source declarations:** `apps/bdiscord` **811 pure** (+56 over v0.18's 755), `apps/bdiscord-voice` **115 pure**, `apps/hello` **17 pure**, `examples/music-bot` **7 pure**, `examples/music-bot-production` **27 pure + 1 strict native**, `examples/m52-help` **1 pure**, voice examples **6 pure** (commands 2, runtime 2, recovery 1, audio 1), provider packages **5 pure + 21 strict native** (`bdiscord-voice-dave` 1 pure + 6 native, `bdiscord-voice-opus` 2 pure + 8 native, `bdiscord-voice-ffmpeg` 1 pure + 1 native, `bdiscord-voice-interop` 1 pure + 1 native, `bdiscord-voice-workload` 5 native). **`examples/music-bot-core` contains zero direct test declarations**; the earlier `examples/music-bot-core 10/10` attribution is removed. All other apps/examples packages contain zero direct test declarations. Totals: **989 pure/offline + 22 strict native = 1011 unique tests**.
- **Standalone private bot accounting:** the currently available older private standalone bot checkout contains **67** bot-owned tests; all **67/67** passed in an isolated copy with check ok, 0 lint findings, build and offline demo exit 0. Historical **76** bot-owned tests consisted of **67 preserved + 6 M7-A + 3 M7-B**. The later private branch containing the nine additional bot-owned tests was unavailable for this verification; those nine tests are not attributed to dependencies, are not claimed as executed in this release, and are not merged into the SDK's 1011-test count. The SDK preserves all 955 baseline tests and adds 56 new pure/offline tests with zero SDK test coverage removed.

### Release verification (Windows x86-64, Blood 0.0.30)

| Check | Result |
| --- | --- |
| Toolchain | Official Blood 0.0.30 Windows x86-64 archive verified; `blood --version` = `blood 0.0.30 (#29ac5249, store vintage #0a10e4f8)` |
| Workspace check / lint | Full **38-package** `blood check` ok; `blood lint` **0 findings**; `package.lock` unchanged official `.Blood` packages at `c28f09053cb2` (Blood 0.0.30) |
| Pure/offline lane (`--engine native --skip-tag native`) | **989/989 passing** (`listed=0 picked=989 executed=989 passed=989 failed=0 skipped=0 refused=0`) |
| Strict native lane (`--tag native`) | **22/22 passed** (`picked=22 executed=22 passed=22`) in an isolated temporary copy: libdave 6, libopus 8, FFmpeg 1, interop 1, workload 5, production 1; official libdave 1.3.0 SHA-256 `1764d01a717acc27e6f89d168b26674289999b36ff4690fd963e8c4acf84602e` (x64, 1,921,024 bytes) and official libopus 1.6.1 SHA-256 `00fdbcf1b0397c0c56d92cda3df15e84f89644cdb777be75c9858c543b83b4be` (x64, 532,480 bytes) verified; FFmpeg 9.0.1 on PATH; cleanup assertions passed |
| Benchmarks | **87/87 available** (`ok=true`; 43 `bdiscord-bench` + 11 `bdiscord-bench-effect` + 3 `bdiscord-bench-scheduler` = 57 core + 30 voice/DAVE/audio/music; single-sample availability run `--samples 1 --min-ms 1 --json`, not a performance campaign) |
| CLI / showcase / simulator | `blood build --dev apps/bdiscord-cli` and `apps/hello` pass; `bdiscord --version` prints `bdiscord 0.19.0`; `showcase --demo` exit 0; commands/dx/feature/management tours exit 0; music-bot simulator all 20 flags true (`active_udp=0`, `active_voice=0`); OAuth2 offline tour exit 0 and outputs RFC 7636 PKCE S256 challenge/scopes; HTTP interactions example without `DISCORD_PUBLIC_KEY` exits 2 without opening a socket; `m52` `try`/`inspect`/`doctor` pass |
| Scaffold / deploy fixtures | `bdiscord new` dry-run and file creation validate offline; generated manifest pins `v0.19.0-preview` and README requires Blood 0.0.30 or newer for default and maps historical `v0.18.0-preview` to Blood 0.0.30 (older historical mappings and custom-tag guidance preserved); `bdiscord deploy --remote "[]"` read-only preview passes; missing/invalid `--commands-file` fails exit 2 |
| Production preflight | **11/11 positive** with `blood 0.0.30`, `core/voice/production 0.19.0`, verified official libopus 1.6.1 and libdave 1.3.0; compiler/SDK/version/commit/build/config/audio/redaction/shutdown/manifest checks pass. Missing `M7_EXPECTED_SDK_COMMIT` fails closed on `sdk_commit` (exit 1); wrong/unavailable `M7_BLOOD_EXE` fails closed on `blood_compiler`/`production_build` (exit 1). |
| Fresh isolated consumers | Against a local snapshot commit tagged `v0.19.0-preview-ci` (`BLOOD_PKG_ALLOW_LOCAL=1`): core **6** deps, check/lint, pure **1/1**, build, run exits 2 `Set DISCORD_BOT_TOKEN`; voice **7** deps, check/lint, pure **1/1**, build, run `voice-consumer-ok=true valid=true`; legacy manual `Command` trait consumer (only `command_spec`/`from_context`) check/lint, pure **1/1**, build, run `legacy-command-ok=true`; Opus/DAVE/FFmpeg **8** deps each, check/lint, native **1/1** each, build, run: Opus `available=true integrity=true version=1.6.1 active=0`, DAVE `available=true integrity=true protocol=1 active=0` (native logs discarded > 0), FFmpeg `available=true missing_fail_closed=true` |
| Isolated standalone bot | Currently available older private checkout **67/67** bot-owned pure tests, check ok, 0 lint findings, build and offline demo exit 0 in an isolated temporary copy (private source not included in public release); original bot files untouched. Historical 76 = 67 preserved + 6 M7-A + 3 M7-B; later branch with nine additional bot-owned tests unavailable for this verification and not executed/claimed. |
| Documentation / hygiene | Markdown UTF-8 and relative link/asset validation pass; badge SVG/XML parse and benchmark JSON parse; `scripts/blood-badge.mjs --check` passes for `BLOOD | 0.0.30`; no tracked credentials, private identifiers, personal paths or binaries; public archives exclude private tooling, credentials and provider binaries |
| Archives (published) | `tools/package-public.ps1 -Version 0.19.0-preview` built source zip/tar.gz; Windows archive includes `bdiscord.exe` reporting `bdiscord 0.19.0`, `showcase.exe --demo` exit 0, source workspace, docs, examples, licenses and `PACKAGE-README.txt`; fresh extraction check/lint/build/smoke and SHA-256 checksum verification pass; published as assets on the `v0.19.0-preview` GitHub pre-release |
| Live Discord / OAuth2 / endpoints | **No live Discord, OAuth2, URL-registration or endpoint-delivery operation** was performed under Blood 0.0.29 or Blood 0.0.30; historical live evidence remains M7-B (Blood 0.0.26) and M7-C Phase C (Blood 0.0.28) only |

### Release changes

- **Version alignment:** release-facing `bdiscord`, CLI, showcase, core/voice benchmark packages, optional voice/audio/music packages and applicable release-facing examples (`examples/music-bot*`, `examples/voice-*`) are `0.19.0`; independent helper/demo/benchmark manifests retain `0.1.0` (new `examples/http-interactions`/`examples/oauth2-tour` use `0.1.0`); `apps/bdiscord/main.blood` `VERSION_TRIPLE = "0.19.0"`; production preflight expects `0.19.0`; `bdiscord new` defaults to `v0.19.0-preview` with Blood 0.0.30 or newer for default and Blood 0.0.30 for historical `v0.18.0-preview`; `tools/package-public.ps1` defaults to `0.19.0-preview`; CI consumer tag is `v0.19.0-preview-ci`; README version badge is `version-v0.19.0-preview.svg` and test badge is `offline-tests-989.svg` (989/989 pure/offline passing, alt text records 1011/1011 unique tests passed including 22 strict native); approved README design/logo/red Blood badge/assets preserved.
- **Feature coverage:** 56 new regression tests and accompanying feature guides cover HTTP interactions, Webhook Events, OAuth2, role connections, widget PNG/invite CSV, derived context menus/resolved entities/subcommands, scoped autocomplete/legacy trait contract, Gateway cache consistency, bounded pagination collectors, structured error diagnostics and API/coverage documentation. Existing tests and APIs remain preserved.
- **Documentation:** added [release-notes-0.19.0-preview.md](release-notes-0.19.0-preview.md), [HTTP-INTERACTIONS.md](HTTP-INTERACTIONS.md), [WEBHOOK-EVENTS.md](WEBHOOK-EVENTS.md), [OAUTH2.md](OAUTH2.md), [ROLE-CONNECTIONS.md](ROLE-CONNECTIONS.md) and [PAGINATION.md](PAGINATION.md); updated README, INSTALL, MIGRATION, API, COMPATIBILITY, PLATFORM-SUPPORT, PERFORMANCE, QUICKSTART, index, ROADMAP, V1-BACKLOG, SECURITY, CONTRIBUTING, THREAT-MODEL, endpoint/Gateway coverage, simulator/command guides and release badges without redesigning the README.
- **Artifacts (published):** `discord-blood-0.19.0-preview-source.zip`/`.tar.gz`, `discord-blood-0.19.0-preview-windows-x86_64.zip`, `SHA256SUMS` and `SHA256SUMS.txt` built from the final release commit; fresh extraction passed check/lint/build/smoke and checksum verification; published as assets on the `v0.19.0-preview` GitHub pre-release. See release notes and release PR #49 for hashes.

---

## v0.18.0-preview release verification (Windows x86-64, Blood 0.0.30, offline)

> **Status:** `v0.18.0-preview` is the previous published GitHub pre-release on Blood 0.0.30 from integrated `main` `0630f6469d676a46366587f09b7a3202d166cae3`. The earlier published pre-release `v0.17.0-preview` remains on Blood 0.0.29; historical records below are preserved and annotated where earlier test-count accounting was corrected. See [release-notes-0.18.0-preview.md](release-notes-0.18.0-preview.md) and [MIGRATION-0.0.30.md](MIGRATION-0.0.30.md).
>
> **Standalone-bot historical clarification:** historical **76** bot-owned tests consisted of **67 preserved + 6 M7-A + 3 M7-B**. The later private branch containing those nine additional bot-owned tests was unavailable for the v0.19 verification, so the currently available older checkout was verified at **67/67**; those nine tests are not attributed to dependencies and are not claimed as executed in v0.19. **Per-package source reconciliation clarification:** v0.19 source inventory confirms `examples/music-bot-core` contains **zero direct test declarations**; historical selector-level `music-bot-core 10/10` rows below are preserved as published historical execution records, not direct package test attribution.

### Test inventory and accounting

| Line | Unique tests | Pure/offline | Strict native | Notes |
| --- | --- | --- | --- | --- |
| Published `v0.17.0-preview` (historical baseline) | **932** | **910** | **22** | Historical publications reported **942 executions** because CI ran an explicit `examples/music-bot-core` step (10 tests) in addition to the main pure/offline lane, which already included those 10 tests. No tests were missing; 10 executions were repeated. |
| Published `v0.18.0-preview` | **955** | **933** | **22** | **23** new pure/offline regression tests over the 932-test baseline; **0** baseline tests removed; **87** benchmarks preserved. **955/955 unique tests passed** on the final corrected release: pure/offline **933/933** + strict native **22/22** (native executed in an isolated temporary environment with verified official libdave 1.3.0, libopus 1.6.1 and FFmpeg 9.0.1). |

- **Accurate result statement:** all **955/955 unique tests passed** on the final corrected release under Blood 0.0.30: **933/933 pure/offline** + **22/22 strict native**. Provider binaries remain ignored local dependencies and are not committed or bundled.
- **CI accounting correction:** `.github/workflows/ci.yml` no longer runs the redundant explicit `examples/music-bot-core` step in the Linux or Windows jobs. The package remains in the main pure/offline selector, so genuine coverage is preserved and future runs do not double-count its 10 tests.
- **Why the 10 tests were duplicated historically:** the explicit step was added as "explicit coverage", but the same `examples/music-bot-core` target was already present in the main pure/offline selector. Later review and test inventory confirmed that the 10 tests execute inside the main lane, so the two-step total was 910 + 10 repeats + 22 native = 942 executions for 932 unique tests.

### Release verification (Windows x86-64, Blood 0.0.30)

| Check | Result |
| --- | --- |
| Toolchain | Official Blood 0.0.30 Windows x86-64 archive SHA-256 `cd2afe5aeeb4a63d72cf7800b27bb349a99b069ddbae7592852778dbf9fddbec` verified; `blood --version` = `blood 0.0.30 (#29ac5249, store vintage #0a10e4f8)`; local Blood 0.0.29 preserved for baseline/rollback |
| Workspace check / lint | Full 36-package `blood check` ok; `blood lint` **0 findings**; `package.lock` six official `.Blood` packages at `c28f09053cb2` (`v0.0.30`) with unchanged content hashes; no source changes required for stricter ownership/borrowing rules |
| Pure/offline lane (`--engine native --skip-tag native`) | **933/933 passing** (`picked=933 executed=933 passed=933 failed=0 skipped=0 refused=0`) including `examples/music-bot-core` once |
| Package counts | `apps/bdiscord` **755/755** (+23 new regression tests), `apps/bdiscord-voice` **115/115**, `apps/hello` **17/17**, production example **27 pure + 1 strict native**, `examples/music-bot` **7/7**, `examples/music-bot-core` **10/10**, `apps/bdiscord-voice-interop` pure **1/1**, `examples/m52-help` **1/1** |
| Strict native lane (`--tag native`) | **22/22 passed** (libdave 6, libopus 8, FFmpeg 1, interop 1, workload 5, production 1) in an isolated temporary copy of the final corrected release; official libdave 1.3.0 SHA-256 `1764d01a717acc27e6f89d168b26674289999b36ff4690fd963e8c4acf84602e` (x64) and libopus 1.6.1 SHA-256 `00fdbcf1b0397c0c56d92cda3df15e84f89644cdb777be75c9858c543b83b4be` (x64) recovered from historical verified private worktrees and hash-checked; FFmpeg 9.0.1 on PATH |
| Native provider consumers | Fresh Opus, DAVE and FFmpeg consumer projects passed lock/check/lint/test (**1/1** each)/build/run; Opus `integrity=true version=1.6.1 active=0`; DAVE `integrity=true protocol=1 active=0 logs_discarded=7`; FFmpeg `available=true missing_fail_closed=true`; strict workload/production tests assert context/session/resource cleanup |
| Benchmarks | **87/87 available** (`ok=true`; 57 core + 30 voice/DAVE/audio/music; single-sample availability run `--samples 1 --min-ms 1 --json`, not a comparative performance campaign) |
| CLI / showcase / simulator | `blood build --dev apps/bdiscord-cli` and `apps/hello` pass; `bdiscord --version` prints `bdiscord 0.18.0`; `showcase --demo` exit 0; commands/dx/feature/management tours exit 0; music-bot simulator all 20 flags true; `m52` simulator fixtures pass |
| Scaffold / consumer / deploy fixtures | `bdiscord new` dry-run and file creation validate offline; generated README requires Blood 0.0.30 for default release with documented historical-tag requirements and generic custom-tag guidance; generated manifest/starter/README are consistent; default generated project resolves the public `v0.18.0-preview` tag, locks/checks/builds and passes offline `try`/`inspect`/`doctor`; fresh isolated core consumer passes; consumer command export and `bdiscord deploy` read-only preview/negative fixtures pass |
| Production example checks | Preflight **11/11 positive** with `blood 0.0.30`, `core/voice/production 0.18.0`, verified official libopus 1.6.1 and libdave 1.3.0; compiler/SDK/version/commit/build/config/audio/redaction/shutdown/manifest checks pass; wrong compiler and missing-environment negative paths fail closed |
| Isolated standalone bot | **76/76** pure tests, check ok, lint 0 findings, build ok in an isolated temp copy (private source not included in public release); original private bot files untouched |
| Documentation / hygiene | Markdown UTF-8 and relative link/asset validation pass; badge SVG/JSON parse; `scripts/blood-badge.mjs --check` passes for `BLOOD | 0.0.30`; no tracked credentials, private identifiers, personal paths or binaries; public archives exclude private tooling and credentials |
| No live Discord operation | **No live Discord operation** was performed under Blood 0.0.29 or Blood 0.0.30; historical live evidence remains M7-B (0.0.26) and M7-C Phase C (0.0.28) only |

### Release-preparation changes

- **Version alignment:** release-facing `bdiscord`, CLI, showcase, core/voice benchmark packages, optional voice/audio/music packages and applicable release-facing examples (`examples/music-bot*`, `examples/voice-*`) are `0.18.0`; independent helper/demo/benchmark manifests (`apps/bdiscord-bench-effect`, `apps/bdiscord-bench-scheduler`, `examples/commands-tour`, `examples/dx-tour`, `examples/feature-tour`, `examples/management-tour`, `examples/minimal-bot`, `examples/m52-*`) retain `0.1.0`; `apps/bdiscord/main.blood` `VERSION_TRIPLE = "0.18.0"`; production preflight expects `0.18.0`; `bdiscord new` defaults to `v0.18.0-preview`; `tools/package-public.ps1` defaults to `0.18.0-preview`; CI consumer tag is `v0.18.0-preview-ci`; README version badge is `version-v0.18.0-preview.svg` and test badge remains `offline-tests-933.svg` (933/933 pure/offline passing) with alt text recording 955/955 unique tests passed including 22 strict native; approved README design and badge assets preserved.
- **Feature coverage:** 23 new regression tests cover typed Mentionable/derived registration, named permissions and `CommandPolicy`, derived autocomplete and focused options, fluent component policies, generated command help, simulator diagnostics/exit statuses, offline scaffolding and safe deploy CLI/consumer schemas; final scaffold correction added regression assertions within existing scaffold test coverage for tag-aware compiler requirements and manifest/starter/README consistency. Existing tests are preserved.
- **Documentation:** added [release-notes-0.18.0-preview.md](release-notes-0.18.0-preview.md), [COMMAND-HELP.md](COMMAND-HELP.md), [DEPLOY-CLI.md](DEPLOY-CLI.md), [SIMULATOR.md](SIMULATOR.md); updated README, INSTALL, MIGRATION, MIGRATION-0.0.30, API, COMPATIBILITY, PLATFORM-SUPPORT, PERFORMANCE, QUICKSTART, index, ROADMAP, V1-BACKLOG and release badges without redesigning the README.
- **Artifacts (published with the GitHub pre-release):** source `discord-blood-0.18.0-preview-source.tar.gz`/`.zip`, windows `discord-blood-0.18.0-preview-windows-x86_64.zip`, `SHA256SUMS` and `SHA256SUMS.txt` built from the final release candidate and published as release assets; fresh extraction passed check/lint/build/smoke and checksum verification. See release notes and release-preparation PR for hashes.

### Focused native-provider verification (Blood 0.0.30, Windows x86-64)

> **Scope:** focused native verification after the 933 pure/offline pass, followed by full 955-test verification on the final corrected release (including the scaffold compiler-requirement regression assertions). No live Discord operations, no new benchmarks/soak, no changes to historical worktrees.

- **Provider recovery and provenance:** inspected existing project-specific private development worktrees and previously approved dependency caches; the official libraries already existed in historical verified private worktrees (`discord-blood-v0.17.0-release`, `discord-blood-v0.17.0-submission`, `discord-blood-next`, `discord-blood-migration-0.0.28`/`0.0.30`). Sources were not modified; only copies were placed into an isolated temporary environment (a temporary git clone of candidate `a263f7b` with ignored `vendor/` directories and separate temporary consumer projects).
- **Official libdave 1.3.0:** PE architecture **x86-64**, size 1,921,024 bytes, SHA-256 `1764d01a717acc27e6f89d168b26674289999b36ff4690fd963e8c4acf84602e` — matches the pinned official Windows x64 file hash in `scripts/install-libdave.ps1` and `LIBDAVE_WINDOWS_X64_SHA256` in `apps/bdiscord-voice-dave/dave_provider.blood`.
- **Official libopus 1.6.1:** PE architecture **x86-64**, size 532,480 bytes, SHA-256 `00fdbcf1b0397c0c56d92cda3df15e84f89644cdb777be75c9858c543b83b4be` — matches the pinned official Windows x64 DLL hash in `scripts/install-libopus.ps1` and `LIBOPUS_WINDOWS_X64_SHA256` in `apps/bdiscord-voice-opus/opus_provider.blood`.
- **FFmpeg:** system-installed FFmpeg **9.0.1-full_build** on PATH (`ffmpeg version 9.0.1-full_build-www.gyan.dev`); no system changes or downloads were performed.
- **Strict native tests:** `blood test --engine native --tag native apps/bdiscord-voice-dave apps/bdiscord-voice-opus apps/bdiscord-voice-ffmpeg apps/bdiscord-voice-interop apps/bdiscord-voice-workload examples/music-bot-production` → `ok listed=0 picked=22 executed=22 passed=22 failed=0 skipped=0 refused=0`, under `blood 0.0.30 (#29ac5249, store vintage #0a10e4f8)`.
- **Optional provider consumers (fresh isolated temp projects against a release snapshot):**
  - Opus: lock 8 deps, check ok, lint 0, native test **1/1**, build ok, run `opus-consumer-ok=true available=true integrity=true version=1.6.1 active=0`.
  - DAVE: lock 8 deps, check ok, lint 0, native test **1/1**, build ok, run `dave-consumer-ok=true available=true integrity=true protocol=1 active=0 logs_discarded=7`.
  - FFmpeg: lock 8 deps, check ok, lint 0, pure test **1/1**, build ok, run `ffmpeg-consumer-ok=true available=true missing_fail_closed=true`.
- **Production preflight:** with `M7_EXPECTED_SDK_COMMIT` set to the verified release commit, `blood run examples/music-bot-production -- preflight` → **11/11 positive** (`blood_compiler` = `blood 0.0.30`, `sdk_version` = `core/voice/production 0.18.0`, `sdk_commit ok`, `production_build ok`, config/audio/redaction/shutdown/manifest ok, `libopus ok` official 1.6.1 integrity verified, `libdave ok` official 1.3.0 integrity verified), exit 0.
- **Native cleanup and compatibility:** strict workload/production tests assert context/session/stream/UDPSocket cleanup; provider consumers report `active=0`; no provider binaries were added to version control or archives. All 955/955 unique tests now pass on the candidate (933/933 pure/offline + 22/22 strict native).

## Reproducible public testing procedure

### Offline verification (no credentials)

Run from the workspace root with Blood 0.0.30 (for the published `v0.21.0-preview` or previous published `v0.20.0-preview`/`v0.19.0-preview`/`v0.18.0-preview`; `v0.17.0-preview` requires Blood 0.0.29) and a native linker toolchain:

```sh
blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench
blood lint apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench
blood test --engine native --skip-tag native apps/bdiscord apps/bdiscord-cli apps/hello
blood build --dev apps/bdiscord-cli -o bdiscord
blood build --dev apps/hello -o showcase
./bdiscord --version
./showcase --demo
blood bench apps/bdiscord-bench --samples 10 --min-ms 200 --json
```

On Windows use `.\bdiscord.exe` and `.\showcase.exe`. No test requires a Discord token, real guild, network connection or authenticated Discord operation. Keep local build outputs, logs, state files, credentials and personal paths out of commits and evidence.

### Optional live verification (authorized dedicated test environment only)

Live checks are optional and must use a dedicated test application, a dedicated test guild and a dedicated test category created for the purpose. Never use production credentials, production guilds, real member data or destructive moderation. Never print or write the bot token; read it only from the process environment and scan collected evidence for token hits before sharing it.

1. Confirm bot identity, guild and authorized category with read-only queries before creating anything.
2. Snapshot existing commands, channels, roles and members to a local baseline outside the repository.
3. Create test resources explicitly and record their IDs in a local manifest. Delete only IDs recorded as created by that test run and absent from the baseline; never adopt or delete resources by name, topic, category or time.
4. Record any bot-created test channel by its explicit verified ID before cleanup; do not infer ownership from names or topics.
5. Stop only bot processes whose PID, start time and process name match the saved process identity record; never stop a process by PID alone.
6. Compare post-cleanup commands, channels, roles and members with the baseline, confirm no leftover owned processes, and confirm token hits are zero.
7. Do not claim live verification unless it was actually performed and authorized. Public live records contain sanitized results only, with no private identifiers.

Internal live tooling and runbooks are kept outside the public repository; public source and platform archives contain only the public tree (`.releaseignore` is enforced by `tools/package-public.ps1`, and `.gitattributes export-ignore` omits non-distribution metadata from `git archive` packages).

## Blood 0.0.29 compiler migration and v0.17.0-preview release verification (historical published release; Windows x86-64, Blood 0.0.29, `feat/voice-audio-0.17.0`)

> **Historical test-count clarification (added during v0.18.0-preview release preparation):** the record below is preserved as published evidence. Its **942** reported executions correspond to **932 unique tests** = **910 pure/offline** + **22 strict native**; the explicit `examples/music-bot-core` step (10 tests) repeated 10 tests that were already included in the 910-test main pure/offline lane. Current-facing documentation and CI accounting are corrected.

This is the **historical v0.17.0-preview release verification record** on release branch
`feat/voice-audio-0.17.0`, based on `develop/0.17.0` at `8ce1147deb8089b308d81c9fe77462048d684e0b` and
cleanly merged with `origin/main` (`b346894aba08133944fa62a6eaaf44ca5bde6a47`) at `4f0edd6`.
Release preparation aligns core SDK/CLI/showcase/core-benchmark and optional voice/audio/music
package versions to `0.17.0`; `v0.17.0-preview` was published as the GitHub pre-release at that checkpoint.
Cross-reference: [release-notes-0.17.0-preview.md](release-notes-0.17.0-preview.md).
Local rollback branch `rollback/develop-0.17.0-blood-0.0.28` preserves `8ce1147`; `develop/0.17.0`
remains at `8ce1147`. The previous `v0.16.0-preview` release remains on Blood
0.0.26. The release candidate was published as the `v0.17.0-preview` GitHub pre-release;
**no live Discord operation, credential access,
component deployment/deletion or cleanup was performed under Blood 0.0.29**. Official Blood 0.0.29
Windows x86-64 archive (SHA-256
`d171ec135ccffc0ef69a218c25bcb349578775ad614adc26799cbc832d1388bb`) and official `UPGRADE.md`
(SHA-256 `9f085a314f563451457ccfb4f6b19a84758a0cff08388e2edea7af7c963f7492`) were hash-verified
before use; `blood --version` reports `blood 0.0.29 (#1d5852f2, store vintage #0a10e4f8)`.
Blood 0.0.28 and 0.0.26 toolchains remain available in separate versioned local directories.
Complete migration record: [MIGRATION-0.0.29.md](MIGRATION-0.0.29.md).

### Migration changes and regression coverage

- `package.lock` moves the six official `.Blood` packages (`html`, `http`, `schedule`, `tls`,
  `tls.io`, `verify`) from `c3b7430d145e` (`v0.0.28`) to `e81cbcb1b714` (`v0.0.29`). Existing
  manifests, `source:` grants, explicit `tls.Tls` provider wiring and legacy `Ffi` sections remain
  compatible; `blood rewrite` is unavailable on Windows, so `UPGRADE.md` rules were reviewed
  manually and no removed API references were found.
- `apps/bdiscord-voice/audio_stream.blood` replaces `StreamSlot.fd_raw: i32` with owned
  `Option<std.os.Fd>` and linear cleanup (`stream_prepare_source`, `stream_dispose_slot`) across
  open/read/seek/next-frames/close/shutdown and error paths. No `std.os.Libc`, FFI capability,
  custom cryptography or native dependency was added to pure `bdiscord_voice`.
- `apps/bdiscord/sync.blood` compares numeric option bounds (`min_value`, `max_value`,
  `min_length`, `max_length`) semantically instead of by raw JSON text, fixing false
  `schema_diff` collisions such as `0` vs `0.0` observed in private M7-C Phase D preview evidence
  for `/volume` and `/seek` (no live deployment). New regression in
  `apps/bdiscord/m1_v014_tests.blood` covers equivalent and genuinely changed bounds.
- New `std.Log.Sim` regression in `apps/bdiscord/m3_v014_tests.blood` verifies redacted
  credential fields, safe fields, level filtering and `std.sim.Log.events()` counts for
  `LogRecord.emit()` and `Client.log_effectful`; existing logging APIs/tests are unchanged.
- `examples/music-bot-production/preflight.blood` and tests now require Blood 0.0.29 (rejecting
  0.0.28/0.26); `.github/workflows/ci.yml` pins 0.0.29 Linux (`9b79537d...`) and Windows
  (`d171ec13...`) archives/checksums. Docs/badges were updated (compiler badge 0.0.29, test badge
  942, new migration record).

### Verification (Windows x86-64, Blood 0.0.29)

| Check | Result |
| --- | --- |
| Workspace check / lint | `ok: check` / `ok: 0 lint findings` across all 36 CI packages (core, optional voice/providers, interop, workload, benches, CLI/hello, all 20 examples) |
| Main pure/offline lane (`--engine native --skip-tag native`) | `picked=910 executed=910 passed=910 failed=0 skipped=0 refused=0` |
| Explicit `examples/music-bot-core` pure step | `picked=10 executed=10 passed=10 failed=0 skipped=0 refused=0` |
| Strict native lane (`--tag native`) | `picked=22 executed=22 passed=22 failed=0 skipped=0 refused=0` (official libdave/libopus in ignored `vendor/` directories verified by pinned SHA-256; FFmpeg 9.0.1 on PATH) |
| Distinct executions (historical report; later reconciled) | **942** historical executions = **932 unique tests** (**910** pure/offline + **22** strict native) + 10 repeated `examples/music-bot-core` tests |
| Package counts | `apps/bdiscord` **732/732** (was 730; +numeric-schema and `std.Log.Sim` regressions); `apps/bdiscord-voice` **115/115**; `apps/hello` **17/17**; `examples/music-bot-production` **27 pure + 1 native**; `examples/music-bot` **7/7**; `examples/music-bot-core` **10/10** |
| CLI / showcase / simulator | `blood build --dev apps/bdiscord-cli` and `apps/hello` pass; release-candidate `bdiscord --version` prints `bdiscord 0.17.0`; `showcase --demo` ok; `commands-tour`, `dx-tour`, `feature-tour`, `management-tour` run exit 0; music-bot simulator all 20 flags true (`media_frames=8`, `udp_packets=9`, `active_udp=0`, `active_voice=0`); `m52-ping try` and `m52-help inspect/doctor` exit 0 |
| Production example checks | Preflight positive **11/11** (`blood_compiler` = `blood 0.0.29`, official libopus 1.6.1 and libdave 1.3.0 verified); wrong-compiler preflight fails closed exit 1; `help` exit 0; missing-env `plan`, `deploy` without preview/apply, `cleanup-apply` without apply and demo `music-bot -- live` exit 2 |
| Workload / poll-budget | `scripts/run-workload.ps1 -OutFile docs/workload-0.17.0-0.0.29.json -Blood <0.0.29>` overall `ok=true`: native 3-guild **121** frames verified through official libopus+libdave (`dave_frames_encrypted/decrypted=121/121`, `opus_frames_decoded=121`), 14 contexts and 6 DAVE sessions closed/0 active final, pause/queue/cancel ok; scale/capacity/stress/concurrency and poll-budget cases pass; process CPU avg **22.754%** over **6.661 s** (single host run, host variance applies) |
| Benchmarks | **87/87** preserved (`ok=true`; 57 core + 30 voice/DAVE/audio/music) with raw [performance-baseline-0.17.0-0.0.29-core.json](performance-baseline-0.17.0-0.0.29-core.json) and [performance-baseline-0.17.0-0.0.29-voice.json](performance-baseline-0.17.0-0.0.29-voice.json) (`--samples 5 --min-ms 50 --json`). Single-run comparison vs 0.0.28: core median delta **+1.52%** (24 faster/33 slower), voice **+9.31%** (9 faster/21 slower), wide dispersion consistent with host/compiler variance; allocation counters unchanged on 81/87 (six core counters differed); no benchmark path changed (apart from the internal stream FD ownership) and no performance improvement is claimed |
| Fresh isolated consumers | Against a fresh local snapshot of the migrated tree (all with `BLOOD_PKG_ALLOW_LOCAL=1` for local transitive `file://` sources): core (6 deps, check/lint, **1/1** test, build, run exits 2 without token); voice (**1/1**, `voice-consumer-ok=true`); Opus (**1/1**, `available=true integrity=true version=1.6.1 active=0`); DAVE (**1/1**, `available=true integrity=true protocol=1 active=0 logs_discarded=7`); FFmpeg (**1/1**, `available=true missing_fail_closed=true`) |
| Standalone private bot (isolated temp copy) | **6** verified deps, check ok, lint **0 findings**, **76/76** pure tests, build ok against the migrated snapshot; original private bot files and launchers untouched |
| Soak evidence | No new soak was run under 0.0.29 because no playback scheduling or pump-cadence path changed; corrected 1800 s production-config soak under Blood 0.0.28 remains historical evidence in [soak-0.17.0-m7c-0.0.28.json](soak-0.17.0-m7c-0.0.28.json) (`ok=true`, synthetic in-process, 0 underruns) |
| Live Discord / M7-C | **No live Discord operation under Blood 0.0.29.** Historical accepted evidence remains M7-B minimal live at `ac2734b` under Blood 0.0.26 and M7-C Phase C short encrypted playback smoke at `3709e5f` under Blood 0.0.28. M7-C Phase D is paused; broader M7-C controls, reconnect/RESUME, second-participant/authorization, moderator/DJ roles, multi-guild live operation, extended live playback and audio receive/recording remain **UNVERIFIED**. Private Phase B manifest, 17 deployed commands and 14 pre-existing commands were untouched |

### v0.17.0-preview release-preparation verification (candidate commit)

- **Version alignment:** core SDK/CLI/showcase/core-benchmark package manifests and
  `apps/bdiscord/main.blood` `VERSION_TRIPLE` are `0.17.0`; optional voice/audio/music packages
  and examples are `0.17.0`; production preflight expects `core/voice/production 0.17.0`;
  `tools/package-public.ps1` defaults to `0.17.0-preview`; CI consumer tag is `v0.17.0-preview-ci`;
  README version badge is `v0.17.0-preview` pointing to `docs/release-notes-0.17.0-preview.md`.
- **Regression checks after release-prep edits:** full 36-package `blood check` ok, `blood lint`
  0 findings; pure/offline lane 910/910, explicit `examples/music-bot-core` 10/10 (historical
  report of 942 executions; later reconciled to 932 unique tests = 910 pure/offline + 22 strict
  native because the 10 core tests were repeated), strict native
  22/22; core 57 + voice 30 = **87/87 benchmarks pass**; CLI/showcase build pass,
  `bdiscord --version` = `bdiscord 0.17.0`, `showcase --demo` exit 0; production preflight
  **11/11** positive with `core/voice/production 0.17.0` and candidate `sdk_commit` ok, wrong
  compiler fails closed exit 1; fresh isolated core/voice/Opus/DAVE/FFmpeg consumers 1/1 each pass
  lock/check/lint/test/build/run (core exits 2 without token); isolated 76-test bot 76/76 and build
  pass.
- **Fresh installation:** a fresh `blood new` project with a local `v0.17.0-preview` snapshot
  passes `blood pkg add --dry-run` (authority approval prompt with exact `Dep`/`Grant` lines,
  after `apps/bdiscord/package.blood` declared its explicit capabilities ceiling), and the
  documented local-snapshot manifest locks 6 verified dependencies, checks, builds and exits 2
  without a token.
- **Artifacts:** `tools/package-public.ps1 -Version 0.17.0-preview` built a 458-file public source
  archive (12 metadata/tooling exclusions; no binaries/credentials/vendor/private records). Fresh
  extraction: full 36-package check ok, lint 0 findings, 749/749 tests (apps/bdiscord 732,
  apps/hello 17, apps/bdiscord-cli 0); all 36 public app/example package trees present. Windows
  x86-64 archive rebuilt from candidate binaries/source with `PACKAGE-README.txt`; fresh extraction
  `bdiscord.exe --version` = `bdiscord 0.17.0`, `showcase.exe --demo` exit 0; `LICENSE` and
  `licenses/*` preserved unchanged from the base commit and present in both archives; three archive
  SHA-256 checksums verified against `SHA256SUMS`/`SHA256SUMS.txt`; candidate privacy/credential scan
  clean; all 74 Markdown files UTF-8 with resolving relative links/assets; new SVG badge valid XML.
- **No new soak/long test:** playback scheduling and pump cadence are unchanged; the corrected
  1800 s Blood 0.0.28 soak remains historical evidence. **No live Discord operation was performed
  under Blood 0.0.29.**

### Blood 0.0.29 limitations

- Linux x86-64 and macOS x86-64/arm64 were not executed; hosted GitHub Actions remains blocked by
  the existing billing restriction. Only Windows x86-64 offline verification is claimed.
- Local `file://` snapshot consumers with transitive local dependencies require
  `BLOOD_PKG_ALLOW_LOCAL=1` during package commands; this is a local testing convenience and never
  a publication path. Core consumers with only a direct local dependency did not need it.
- Native provider binaries remain ignored local dependencies and are not bundled; strict native
  results require separately installed, hash-verified official libdave/libopus libraries and
  FFmpeg. No audio receive/recording exists.
- `tls.Unaudited` and upstream crypto/TLS remain unaudited; no custom cryptography was added and
  optional AWS-LC/TLS providers remain opt-in.

## Blood 0.0.28 compiler compatibility, local integration and M7-C corrections (historical; Windows x86-64, Blood 0.0.28, `develop/0.17.0`)

This is the **historical Blood 0.0.28 locally integrated checkpoint** on
`develop/0.17.0` (locally fast-forwarded from `migration/blood-0.0.28`; `f0b8d80` is preserved on
local rollback branch `rollback/develop-0.17.0-blood-0.0.26`; nothing was pushed, tagged or
published). The current submission branch migration to Blood 0.0.29 is recorded above.
Published `v0.16.0-preview` remains the current release on Blood 0.0.26. No live
Discord operation, credential access, deployment/cleanup apply or GPU/network service was
performed under Blood 0.0.28. Official Blood 0.0.28 Windows x86-64 release archive
(SHA-256 `096ab95093b94792736121437f43f5eed7a240d14030196c126db79dd1f6aa0b`) was hash-verified before
execution and extracted into a versioned local toolchain directory; Blood 0.0.26 remains intact.
Complete migration record: [MIGRATION-0.0.28.md](MIGRATION-0.0.28.md).

### Initial compatibility assessment before source edits

- Unmodified 0.0.28 `blood check .` rejected `workspace.blood`: root `Grant` entries lacked
  required `source:` fields (`Grant needs a field 'source'`). `package.lock` also pinned `http`
  and `verify` to `refs/tags/v0.0.26` (`exceeds its package.blood edge ... expected
  refs/tags/v0.0.28 for toolchain 0.0.28`).
- After adding `source:` and running 0.0.28 `blood pkg update`/`pkg lock`, the first source
  diagnostics were capability/provider wiring, not broad API breakage:
  `http.Client.Reactor` and `http.ClientFetch` needed `tls.Tls` providers in tests/CLI/examples;
  `GatewayTransport.Live` and `VoiceTransport.Live`/`LiveLoopback` live helpers and layers
  needed `needs { tls.Tls }`; `Client.start*`, `exec_words` and live `Client.run*` entry points
  propagated that need; two `http.Client.Reactor` test blocks needed `tls.Unaudited`; one
  `m2_v014_tests` stub-run call needed `tls.Unaudited`; `VoiceTransport.LiveLoopback` local
  server needed `needs { tls.Tls }`.
- No references existed to removed `http.ClientTls`, `tls.UnauditedStore`/
  `tls.UnauditedFromStore`, `http.ClientTls.Native` or `http.Client.ReactorWithTls`; no OpenSSL
  provider references existed. No ownership/linear-value errors, type errors, DAVE or native
  provider incompatibilities, or `Ffi.archives` incompatibilities were encountered. No lint
  findings remained after migration.

### Migration changes and regression coverage

- `workspace.blood` and example root `Grant` entries add `source:`; `tls` becomes a direct
  Blood dependency for `apps/bdiscord`, `apps/bdiscord-voice`, CLI/hello/music examples and
  minimal-bot; transitive `bdiscord -> http -> tls` grants are removed where `tls` is direct.
- `package.lock` updates official `.Blood` packages (`html`, `http`, `schedule`, `tls`,
  `tls.io`, `verify`) to `c3b7430d145e` (`v0.0.28`).
- Explicit `tls.Tls` capability wiring added to live Gateway/Voice transport layers/functions and
  live Client entry points; root CLI/tests/examples provide pure-Blood `tls.Unaudited` (no extra
  native dependency). Official `tls.awslc`/`crypto.awslc` remain optional opt-in alternatives.
- TLS provider regressions `apps/bdiscord/tls_provider_tests.blood` (five tests): (1) `tls.Disabled`
  over a reachable local TCP peer fails closed with `http.TlsErrorKind.Disabled`; (2) `tls.Unaudited`
  wires the standard `http.ClientFetch` layer for a local loopback request (200 `ok`); (3)
  controlled localhost HTTPS with synthetic in-test P-256 certificates and an isolated `TlsRoots`
  test layer succeeds (200 `hello-https`); (4) a wrong hostname is rejected as
  `http.TlsErrorKind.HostnameMismatch`; (5) an untrusted root is rejected as
  `http.TlsErrorKind.UnknownCa`, and repeated fresh-scope success/failure cycles leave
  `ClientFetchCtrl.open_body_count() == 0` with the provider reusable. No system trust store
  change, validation disabling or external service is involved; `tls.Unaudited` remains unaudited
  and no audited TLS or production security is claimed.
- M7-C corrections: production player config propagation and 30% default / controlled 50% volume
  ceiling regressions in `examples/music-bot-production`; deferred-component and throttled music
  panel Refresh private-follow-up/panel-preservation regressions in
  `apps/bdiscord/deferred_component_tests.blood` and `examples/music-bot-core`; corrected soak
  metric names/lifetime max drift and effective production soak config in
  `apps/bdiscord-voice-soak`. See the final M7-C section below.
- `examples/music-bot-production/preflight` now expects `blood 0.0.28` (negative tests updated
  to reject 0.0.26/0.0.25). CI compiler pins/checksums and current-facing docs updated to
  0.0.28; historical 0.0.26 M7-B/M7-C/live records preserved and labeled.

### Verification (Windows x86-64, Blood 0.0.28)

| Check | Result |
| --- | --- |
| Workspace check / lint | `ok: check` / `ok: 0 lint findings` across full CI package list (core, voice/providers including interop, workload, CLI/hello/benches, all 20 examples including standalone tours/minimal-bot/m52-*) |
| Main pure/offline lane (`--skip-tag native`) | `picked=908 executed=908 passed=908 failed=0 skipped=0 refused=0` (includes SDK 730, voice 115, hello 17, interop pure rollover 1, m52-help 1, voice/music examples and production 27) |
| Explicit `examples/music-bot-core` pure step | `picked=10 executed=10 passed=10 failed=0 skipped=0 refused=0` (explicit separate CI step because the combined target selector omits dependency package tests) |
| Strict native lane (`--tag native`) | `picked=22 executed=22 passed=22 failed=0 skipped=0 refused=0` (voice-dave 6, voice-opus 8, voice-ffmpeg 1, voice-interop 1, voice-workload 5, production 1) |
| Package counts | `apps/bdiscord` pure **730/730**; `apps/hello` **17/17**; `apps/bdiscord-voice` **115/115**; `examples/music-bot-production` **27 pure + 1 native**; `examples/music-bot` **7/7**; `examples/music-bot-core` **10/10**; `apps/bdiscord-voice-workload` **5 native**; music-bot simulator all scenarios `true`; offline tours/commands-tour pass |
| CLI / showcase | `blood build --dev apps/bdiscord-cli` and `apps/hello` pass; `bdiscord --version` prints `bdiscord 0.16.0`; `showcase --demo` prints Components V2 panel output |
| Missing-provider / negative checks | Missing libopus/libdave paths fail closed with diagnostics; production `help` exit 0; missing-env `plan` exit 2; `deploy` without preview/apply exit 2; `cleanup-apply` without apply exit 2; demo `music-bot -- live` fail-closed exit 2; preflight positive **11/11** (`blood_compiler` = 0.0.28), negative wrong-commit/missing-libopus exit 1 with actionable failures |
| Workload / native providers | Final `scripts/run-workload.ps1` overall `ok=true` (raw [workload-0.17.0-m7c-0.0.28.json](workload-0.17.0-m7c-0.0.28.json)): native 3-guild **121** frames verified through official libopus+libdave, 14 contexts/6 DAVE sessions closed, final 0; scale 1/3/5/10/16, capacity 31, stress 32x2, concurrency all pass; process CPU avg **21.271%** over **6.758 s**. Earlier migration run: 21.414% over 6.786 s (0.0.26 same run: 22.685% / 6.819 s) |
| Poll-budget (1/3/5/10/16/31) | 0.0.28 synthetic fake-transport model tick median **1814/5146/6719/7598/8941/12715 us**, tick max **2319/5746/9260/9500/11165/15877 us**, idle polls **40/120/160/160/160/160**, 0 missed deadlines, fairness spread 0 ms, max delivery gap 21 ms, max drift 1 ms, `ready_guilds=guild_count`, `play_failures=0` (0.0.26 same run: tick median 1754/5022/6904/8214/9605/13531 us, same fairness/deadline/cleanup results). This is not a live multi-guild network measurement; see [VOICE.md](VOICE.md) and [M7-D-INVESTIGATION-PLAN.md](M7-D-INVESTIGATION-PLAN.md) for the shared 4-session/pump poll budget and latency implications |
| Benchmarks | Final M7-C runs preserve **57/57** core and **30/30** voice/DAVE/audio/music benchmarks (`ok=true`, 87 total; raw [performance-baseline-0.17.0-m7c-0.0.28-core.json](performance-baseline-0.17.0-m7c-0.0.28-core.json) and [performance-baseline-0.17.0-m7c-0.0.28-voice.json](performance-baseline-0.17.0-m7c-0.0.28-voice.json), `--samples 5 --min-ms 50 --json`). Migration comparison (3 runs each compiler): median per-benchmark delta core **-2.97%** (42 faster/15 slower), voice **-2.89%** (23 faster/7 slower); 5 core file/journal/log benchmarks measured lower allocation counts/bytes under 0.0.28 and the remaining 82 were unchanged in allocation counters; host variance applies and no broad performance improvement is claimed |
| Final 1800-second corrected M7-C soak | `scripts/run-soak.ps1 -Seconds 1800 -OutFile docs/soak-0.17.0-m7c-0.0.28.json` under Blood 0.0.28 with effective production player config (`volume=0.30`, `max_frames_per_pump=4`, `max_catchup_ms=200`, buffer 25/2, recorded in output; raw [soak-0.17.0-m7c-0.0.28.json](soak-0.17.0-m7c-0.0.28.json)): `ok=true`, elapsed **1,800,007 ms**, 3 guilds, **269,721** frames played = **270,081** sink pushes - **360** cancel ops (exact lifetime match), **0** underruns, **51** overruns, original-deadline lateness median/p95/p99/max **5/9/21/503 ms**, post-recovery max drift **196 ms**, late frames **244,029**, missed deadlines **2,835** (1.05%), max consecutive late **98**, cadence avg/max gap **20/479 ms**, catch-up bursts **1,596** / max catch-up frames **4**, max delivery gap **479 ms**, dropped/skipped/delayed **0/0/0**, buffer high-water **25**, track-queue high-water **9**, **540** tracks started/537 ended/0 failed; 360 cancel probes avg **3,556 ns**/max **89,600 ns**; 360 provider cycles/0 errors; **2,160** contexts opened/closed/reset max active **6** final **0**; RSS start/peak/end **4,059,136/5,554,176/5,537,792** bytes; process CPU **19.844 s** over 1,800.658 s (**1.102%** avg); working set **5,423,104/5,554,176/5,533,696** bytes; private **3,039,232/3,043,328/2,953,216** bytes; handles **62/62/62**, threads **4/4/1** over **1,772** samples; cumulative heap **13,670,534,960** bytes / **11,758,669** allocations (not live memory). Clean final cleanup; **synthetic deterministic in-process codec/sink + synthetic stream provider, not live Discord/native-provider audio**; observed overrun/lateness outliers recorded, cause not asserted as host scheduling; earlier runs below remain historical |
| Earlier 600-second migration soak (historical) | `scripts/run-soak.ps1 -Seconds 600` under Blood 0.0.28 (raw [soak-0.17.0-migration-0.0.28.json](soak-0.17.0-migration-0.0.28.json)): `ok=true`, elapsed **600,005 ms**, 3 guilds, **90,138** frames played = **90,258** sink pushes - **120** cancel ops (exact lifetime match), **0** underruns, **0** overruns, drift median/p95/p99/max **5/9/10/22 ms**, post-recovery max drift **22 ms**, late frames **81,333**, missed deadlines **3** (0.0033%), max consecutive late **39**, cadence avg/max gap **19/36 ms**, catch-up bursts **3** / max catch-up frames **2**, max delivery gap **36 ms**, dropped/skipped/delayed **0/0/0**, buffer high-water **25**, track-queue high-water **9**, **183** tracks started/180 ended/0 failed; 120 cancel probes avg **3,380 ns**/max **6,800 ns**; 120 provider cycles/0 errors; **726** contexts opened/closed/reset max active **6** final **0**; RSS start/peak/end **4,063,232/5,521,408/5,521,408** bytes; process CPU **6.578 s** over 600.881 s (**1.095%** avg); working set **5,386,240/5,521,408/5,500,928** bytes; private **3,018,752/3,022,848/2,928,640** bytes; handles **59/59/59**, threads **4/4/1** over **593** samples; cumulative heap **4,569,781,992** bytes / **3,931,398** allocations (not live memory). Clean final cleanup; 0.0.26 M7-C 600 s soak ([soak-0.17.0-migration-0.0.26.json](soak-0.17.0-migration-0.0.26.json)) had 3 overruns/max drift 359 ms/840 missed deadlines over 90,078 frames (observed outlier; historical cause not established and no host-scheduling attribution or improvement claim) |
| Fresh isolated consumers | Against local snapshot of final integrated code: core 6 deps 1/1 run exit 2 without token; voice 7 deps 1/1 `voice-consumer-ok=true`; Opus 8 deps/FFI 1/1 version 1.6.1 active=0; DAVE 8 deps/FFI 1/1 protocol=1 active=0 logs=7; FFmpeg 8 deps/FFI (8 deps) 1/1 available=true missing_fail_closed=true; all lock/check/lint/test/build/run pass |
| Standalone private bot (isolated temp copy) | 6 deps, check ok, lint 0, **76/76** tests, build ok against final integrated snapshot after applying Blood 0.0.28 manifest/provider migration in the temporary copy (add direct `tls` dep, remove transitive tls grant, provide `tls.Unaudited` in live/root/test scopes); original private bot and launchers untouched |
| Live Discord / M7-C | Accepted Phase C **short encrypted playback smoke test passed under Blood 0.0.28** at `3709e5f` (DAVE protocol 1, `aead_aes256_gcm_rtpsize`, owner-confirmed audible Demo Tone, equal **938** frames played/encrypted/sent, `/stop` + `/nowplaying`, bounded clean shutdown including zero active resources; 17 temporary commands remain deployed, 14 pre-existing preserved). **Broader M7-C controls not executed/authorized**; M7-B remains historical Blood 0.0.26 evidence |

**Migration limitations:** AWS-LC/Argon2 opt-in provider (`tls.awslc`/`crypto.awslc`) was
assessed from the official 0.0.28 package source/manifests and not required or built locally for
the minimal migration; its native archive download/offline cache behavior is documented in
[MIGRATION-0.0.28.md](MIGRATION-0.0.28.md). Performance numbers are single-host repeated offline
measurements with host-load variance; no cross-machine or live claim. Linux/macOS and GitHub
Actions remain unverified; historical Blood 0.0.26 verification/live records remain preserved.

### Final M7-C finding reconciliation and corrected soak (Blood 0.0.28)

- **Production player configuration propagation:** `production_runtime_config(config)` copies the
  validated `MusicBotConfig.player` settings into `MusicRuntimeConfig.player` (including
  `max_frames_per_pump=4`, `max_catchup_ms=200`, buffer/queue/history/recovery settings) and
  overrides only initial volume with the safety ratio; live/composition paths and tests use it,
  so production no longer falls back to `max_frames_per_pump=8`. Deterministic regressions cover
  default/custom propagation and invalid player/volume rejection.
- **Music panel Refresh and deferred components:** throttled Refresh acknowledges the deferred
  component once and sends one ephemeral private follow-up (`Panel refresh is throttled; try
  again shortly.`) without editing/replacing the original panel; deferred component failures
  deliver private ephemeral follow-ups without editing the source message; normal actions still
  update the panel in place. Regressions cover rapid/duplicate clicks, stale components, message
  preservation and absence of duplicate acknowledgements/updates. General SDK behavior remains
  unchanged.
- **Controlled test volume:** production default initial volume is **30%** (configured initial
  range 1..50%); `/volume` and component controls enforce a hard **50%** ceiling for this
  controlled test bot, rejecting above-ceiling requests privately without changing volume; the
  panel has no volume control. General SDK `MusicRuntime`/`MusicPlayer` 0-200% remains unchanged
  and tested.
- **Corrected timing measurements:** soak output separates original-deadline lateness
  (`original_deadline_lateness_samples/median/p95/p99/max`, histogram capped at 1000 ms with true
  max tracked) from post-recovery drift (`post_recovery_max_drift_ms`, accumulated lifetime max
  across track resets); per-guild keys use the same explicit names. The soak runner exercises and
  reports the effective production config above. Historical soak JSON files remain preserved
  with their original field names; no unsupported cause is attributed to earlier outliers.
- **M7-D scalability plan:** [M7-D-INVESTIGATION-PLAN.md](M7-D-INVESTIGATION-PLAN.md) and
  [VOICE.md](VOICE.md) document the shared 4-session/pump WebSocket poll budget, round-robin
  cadence, `ceil(N/4) * 20 ms` poll opportunity bound, 64-event per-poll drain, bounded idle wait
  and incoming-event latency implications, explicitly separating the synthetic fake-transport
  model from live network behavior. No broad scheduling redesign is proposed without a
  demonstrated correctness/safety failure.
- **Corrected 1800-second soak:** `docs/soak-0.17.0-m7c-0.0.28.json` (`ok=true`, effective
  production config recorded) completed with 269,721 frames, 0 underruns, 51 overruns,
  original-deadline lateness median/p95/p99/max 5/9/21/503 ms, post-recovery max drift 196 ms,
  2,835 missed deadlines (1.05%), 0 dropped/skipped/delayed/failed, 2,160 bounded contexts
  closed/0 active, and clean final resource cleanup. This is synthetic in-process offline
  evidence, not live Discord/native-provider audio; observed outliers are reported without
  asserting a host-scheduling cause.

### Accepted Phase C live smoke test and focused diagnostics corrections (Blood 0.0.28)

- **Accepted live smoke test:** Phase B CreateOnly deployed 17 temporary guild commands with 0
  collisions while preserving 14 pre-existing commands and the private manifest. The Phase C
  owner-operated short encrypted playback smoke test passed at candidate `3709e5f`: Gateway/voice
  ready, official libdave integrity/loaded/protocol 1, transport `aead_aes256_gcm_rtpsize`,
  owner-confirmed audible synthetic Demo Tone, equal **938 frames played/encrypted/sent**, `/stop`
  and `/nowplaying` matched expected replies, bounded clean shutdown **50 ms** with zero active
  sessions/WebSockets/UDP/players/contexts/DAVE sessions, `cleanup_complete=true`, safety
  `authorized=1`/`unauthorized=0`/`stop_reason=none`. Manifest preserved; no cleanup/redeploy.
- **Invalid diagnostics JSON root cause/fix:** `ProductionDiagnosticsSnapshot.json` opened the
  nested `timing` object but omitted its closing `}` before `reconnects`, making every periodic/
  final/failure record invalid strict JSON. Fixed the closing brace, added JSON-string encoding
  for `ProductionSafetyStatus.stop_reason`, and added deterministic tests that parse complete
  records with `bdiscord.decode_json` across `periodic`, `final`, `startup_failure` and
  `shutdown_timeout`, nested timing/lifetime/media/safety objects, redacted unknown values, and
  the emitted `MUSIC_BOT_DIAGNOSTICS ` record after prefix removal. Existing redaction protections
  remain; no credentials/identifiers are serialized.
- **Audio overrun accounting root cause/fix:** the live peak overrun existed in the current
  playback player metrics during playback, but the final snapshot was built after
  `MusicRuntime.shutdown` destroyed/cleared players, so it fell back to zero metrics. `PlayerManager`
  now retains a bounded per-guild retired `PlaybackLifetimeMetrics` across player destroy/shutdown;
  `PlayerManager.lifetime_metrics`/`MusicRuntime.lifetime_metrics(guild_id)` expose cumulative
  session counters; production diagnostics now emit current-track `timing` and persistent
  `lifetime` separately, so final diagnostics retain the session's overruns/frames while showing
  current-track timing as zero after teardown. Deterministic voice/player/runtime regressions
  generate an overrun (tick gap > `max_catchup_ms`) and verify retention across stop,
  `destroy_player` and shutdown; production diagnostics tests verify lifetime serialization.
- **Playback duration reconciliation:** equal 938 played/encrypted/sent frames at 20 ms/frame =
  **18.76 s**. A sampled playing snapshot already showed 747 frames (14.94 s), and no
  encrypt/send/drop mismatch was observed. The owner's ~5 s is an approximate intentional-listen
  estimate; manual `/stop` timing, Discord command delivery/processing, and 5-second diagnostic
  sampling explain the difference. No counter discrepancy or scheduling defect is established;
  no playback timing change or long soak was made.
- **Checklist corrections:** updated public/private M7-C checklist A1 (joining while already
  connected fails closed; no duplicate session/reset), A1b/A2/A2b/A4 (owner leaving during active
  session triggers sticky `no_authorized_participant` stop/leave/end-run; fresh run required;
  fresh-run absent-owner `/join` denied), E2 (slash `/panel` throttle is an immediate private
  ephemeral slash response sharing the 2s guild refresh timer, distinct from deferred component
  interactions), E7 (deferred ack + private follow-up preserving the original panel Refresh
  message), F1 shutdown guidance for hidden launcher bounded end/verified identity fallback, and
  current test-count documentation. Panel Refresh preservation tests remain intact.

## 0.17.0 M7-B minimal live verification and M7-C offline preparation (historical Blood 0.0.26 checkpoint)

This is the **current unreleased checkpoint** on `develop/0.17.0`. It builds on the completed
M7-A offline preparation (`b46b3b1`) and its M7-B minimal live verification (local commits through
`ac2734b`). There is **no live operation in this M7-C offline-preparation pass**, and M7-C has
not been executed or authorized. Published `v0.16.0-preview` remains the current public release;
0.17.0 is unpublished development. No push, merge, tag, publication, GitHub/billing/security-setting
change or Orca automation/connector change occurred.

### M7-B minimal live result (historical record; complete and passed)

- Scope: existing dedicated private test server/application/bot/voice channel/interaction
  channel only; no new Discord resources were created; one generated synthetic `demo` tone
  (M7-B fixture was 5,000 ms) at conservative 30% volume; bounded 300 s run in the owner's
  process-scoped PowerShell environment; agent did not read credentials or perform live actions.
- At commit `ac2734b`, the owner explicitly confirmed the generated tone was **audible** in
  Discord. Sanitized diagnostics showed `connection_phase=ready`,
  `transport_ready=true`, `transport_encryption_ready=true`, `dave_required=true`,
  `dave_ready=true`, `dave_protocol_version=1`,
  `selected_mode=aead_aes256_gcm_rtpsize`, `dave_failure_category=none`, playback
  `completed` with `frames_played=250`, `frames_encrypted=250`, `frames_sent=250`,
  `bytes_sent=71613`, no encrypt/send failures or dropped frames, `event=final`,
  `cleanup_complete=true`, `shutdown_bounded=true`, `shutdown_duration_ms=67`, zero active
  sessions/WebSocket/UDP/players/contexts/DAVE sessions, `stop_reason=none`, safety
  `authorized_present=1 unauthorized_present=0 blocked_playback=0 denied_interactions=0
  denied_joins=0`.
- Deployment/cleanup: two CreateOnly manifests (initial and post-fix retest), each previewed
  read-only and cleaned with guarded `cleanup-apply`: `attempted=17 confirmed=17 failed=0
  ambiguous=0 baseline_matches_after=true ok=true`; each follow-up `cleanup-plan` reported
  `planned_deletions=0 preserved=14 baseline_matches_before=true baseline_matches_after=true`.
  All 14 pre-existing commands remain `baseline_protected`/`preserved`; no non-command Discord
  resources were created or deleted.
- **Not verified by M7-B:** broader slash commands/panel controls, reconnect/RESUME, second
  participant/safety transitions, moderator/DJ role checks, multi-guild operation, audio
  receive, Linux/macOS, GitHub Actions. These remain `UNVERIFIED`/unsupported as applicable.
- Live-discovered defects fixed offline before M7-B passed in local commits
  `87b8065`, `0044e65`, `78c80d2`, `891e8ee`, `f314f10`, `7c60dba`, `b51f83d`, `f55fd6a`,
  `ac2734b` (native Windows manifest path, zero-deadline voice polling, optional/null DAVE
  version, informational voice opcodes/mode adoption, DAVE external sender/recognized users
  across recreate/recovery, channel snowflake as MLS group ID, immediate transition ID 0,
  preserving Ready UDP server destination after IP Discovery). See [CHANGELOG.md](../CHANGELOG.md)
  and `docs/M7B-OWNER-SETUP-GUIDE.md`.

### M7-C review reconciliation (six findings, all fixed offline)

| Finding | Fix and regression evidence |
| --- | --- |
| 1. IPv6 voice endpoints/UDP family | `transport.blood` validates bracketed IPv6 literals with optional port (`is_valid_ipv6_literal`), rejecting malformed/scheme/path/port forms while preserving hostname/IPv4 behavior; `VoiceManager` Ready parsing strips brackets and `VoiceUdp.open_for(address)` opens the socket in the destination address family for live voice UDP. All repository `VoiceUdp` layers updated. Deterministic endpoint positive/negative tests and a manager IPv6 Ready/Select Protocol/media-destination test added. |
| 2. DAVE version validation before narrowing | `on_session_description` reads the full `u64` before any narrowing: values >65535 fail as `transport_protocol`; valid values above supported/configured maximum fail as `dave_unavailable`. Tests cover `2`, `65536`, `65537`, `4294967297`, `18446744073709551615`, `-1`, `"1"`, `true`, `1.5`, omitted and `null`. |
| 3. Multi-guild polling fairness/performance | `VoiceManager.pump_at_with_dave` shares a budget of `MAX_WS_POLL_SESSIONS_PER_PUMP = 4` WebSocket sessions per pump with round-robin `pump_cursor`; each session still has bounded event processing (64) and timers/outbound/UDP are processed for every session. Production pump cadence anchors to absolute `next_pump_ms` with a 1 ms minimum backoff; production `max_frames_per_pump` is `4` (SDK default 8) for bounded catch-up. Deterministic 16-guild fairness/latency test added; workload `poll_budget` models 1 ms idle live polls for 1/3/5/10/16/31 guilds. |
| 4. Participant persistence vs authorization | `VoiceManager` remembers recognized protocol users per guild across active sessions/reconnects and DAVE create/recreate (re-applying external sender/users), clears them on explicit leave, channel move, terminal failure, shutdown or authoritative snapshot replacement; public `replace_recognized_users`/`clear_recognized_users`/`recognized_user_count` added. `MusicRuntime` exposes matching helpers; production `ProductionSafety.channel_participants` and `ProductionAppHandlers` refresh recognized users from authoritative `GUILD_CREATE` and safety state before `/join`. General participant tracking no longer depends on `config.self_user_id` when `gateway_user_id` identifies self. Production safety remains fail-closed and independent of protocol recognition. Tests cover lifecycle, DAVE recreation/full reconnect, leave/rejoin, move, multi-guild isolation and snapshot replacement. |
| 5. Portable manifest test/doc status | `deploy_tests.blood` gates the Windows backslash-path regression behind `std.os.windows()` and adds portable dot-segment/redundant-separator coverage; `deploy.blood` normalizes backslashes before component lookup. Public docs updated to separate published `v0.16.0-preview`, unpublished `0.17.0`, M7-B live success and remaining unverified live scope. |
| 6. Practical single-owner M7-C preparation | Default generated catalog expanded to three distinguishable quiet fixtures: `demo` Demo Tone 440 Hz **30 s**, `ambient` Ambient Pad 330 Hz **40 s**, `pulse` Pulse Loop 550 Hz **25 s** (amplitudes 2500/1800/3500). All 17 slash commands and 7 panel buttons are enumerated in the single-owner [M7-C owner testing checklist](M7C-OWNER-TESTING-CHECKLIST.md), including limitations (no `/previous`/`/next` slash commands; `/skip` is next; Previous panel-only; queue ordering via `/move`/`/remove`; default cooldown 0 with no production env override; no explicit expired-interaction feature; second-participant checks separate). Private config/launcher/checklist copies remain outside the public repository. |

### M7-C offline verification (Windows x86-64, Blood 0.0.26)

| Check | Result |
| --- | --- |
| Workspace check / lint | `ok: check` / `ok: 0 lint findings` across CI package list (including optional voice/music packages and `examples/music-bot-production`) |
| Full native suite | `picked=918 executed=918 passed=918 failed=0 skipped=0 refused=0` (**896** pure/offline + **22** strict native) |
| Pure/offline lane (`--skip-tag native`) | `picked=896 executed=896 passed=896 failed=0 skipped=0 refused=0` |
| Strict native lane (`--tag native`) | `picked=22 executed=22 passed=22 failed=0 skipped=0 refused=0` (voice-dave 6, voice-opus 8, voice-ffmpeg 1, voice-interop 1, voice-workload 5, production 1) |
| Package counts | `apps/bdiscord-voice` **113/113**, `examples/music-bot-production` **26/26**, `examples/music-bot` **7/7**; simulator prints all scenarios `true` including cleanup `active_udp=0 active_voice=0` |
| Benchmark preservation | **87** pure benchmarks preserved (57 core + 30 voice/DAVE/audio/music); M7-C changed no benchmark path; M7-A raw baselines remain the benchmark record |
| Workload / poll-budget measurement | `scripts/run-workload.ps1` overall `ok=true`; all existing workload/scale/stress/concurrency/native cases pass; poll cases 1/3/5/10/16/31 guilds all pass with `ready_guilds=guild_count`, `play_failures=0`, 0 missed deadlines, fairness spread 0 ms, max delivery gap 21 ms, max drift 1 ms; process CPU avg **22.973%** over **6.869 s** |
| Poll measurements (1/3/5/10/16/31 guilds) | Idle poll calls **40/120/160/160/160/160**; polls per session min..max **40/40, 40/40, 32/32, 16/16, 10/10, 5..6**; pump busy **72/208/283/334/404/539 ms (8/25/32/34/38/41%)**; tick median **1840/5207/7010/8367/10114/13862 us**; tick max **2193/5710/7841/10460/12332/17429 us** |
| Soak after scheduling/playback change | `scripts/run-soak.ps1 -Seconds 600` (raw kept outside repo): `ok=true`, elapsed **600,005 ms**, 3 guilds, **90,078** frames played = **90,198** sink pushes - **120** cancel ops (exact lifetime match), **0** underruns, **3** overruns, drift median/p95/p99/max **5/9/19/359 ms**, post-recovery max drift **151 ms**, late frames **81,606**, missed deadlines **840** (0.93% of 90,078 samples), max consecutive late **107**, cadence avg/max gap **19/359 ms**, catch-up bursts **603** / max catch-up frames **4**, max delivery gap **170 ms**, dropped/skipped/delayed **0/0/0**, frame-buffer high-water **25**, track-queue high-water **9**, **183** tracks started/180 ended/0 failed; 120 cancel probes avg **3,747 ns**/max **25,900 ns**; 120 provider cycles/0 errors; **726** contexts opened/closed/reset, max active **6**, final **0**; RSS start/peak/end **4,063,232/5,488,640/5,472,256** bytes; process CPU **7.672 s** over 600.384 s (**1.278%** avg); working set **5,378,048/5,488,640/5,472,256** bytes; private **3,022,848/3,026,944/2,928,640** bytes; handles **59/59/59**, threads **4/4/1** over **592** monitor samples; cumulative heap **4,566,700,056** bytes / **3,928,117** allocations (cumulative allocation, not live memory). The 359 ms original lateness/151 ms post-recovery drift outlier and 3 overruns are recorded as observed outliers (0.93% missed deadlines, zero underruns/dropped/failed tracks, clean final cleanup; historical cause not established and no host-scheduling attribution); M6.1 30-minute soak remains preserved as historical evidence |
| M7-C live Discord | **Not performed/authorized.** Checklist and private guidance prepared; live run requires explicit owner authorization and separate deployment/cleanup approval |

**M7-C limitations/open items:** the workload poll model is synthetic controlled fake transport, not
live Discord multi-guild measurement; broad live controls/panel behavior, reconnect/RESUME,
second-participant/authorization transitions, moderator/DJ role flows, multi-guild live operation,
audio receive/recording, Linux/macOS and GitHub Actions remain unverified. API/source changes are
additive except the stale test/doc corrections and the production example's default catch-up
budget and longer catalog fixtures. See [M7-LIVE-VERIFICATION-PLAN.md](M7-LIVE-VERIFICATION-PLAN.md)
and [M7C-OWNER-TESTING-CHECKLIST.md](M7C-OWNER-TESTING-CHECKLIST.md).

## 0.17.0 M7-A offline live-verification preparation (historical checkpoint, Windows x86-64, Blood 0.0.26)

M7-A starts from M6.1 checkpoint `7b5eda6` (implementation commit `5446392`) and completes the
remaining M6.1 review reconciliation plus all offline M7-A preparation. It preserves all 887
M6.1 tests, 87 benchmarks, public APIs, optional dependency boundaries, consumers, providers and
the 76-test standalone bot. At that historical checkpoint no live Discord operation,
authenticated REST/Gateway request, command deployment, live voice/audio, user audio,
Linux/macOS execution, GitHub Actions execution, publication, push, merge or tag occurred and
M7-B awaited authorization; **M7-B was later executed and passed as recorded above.** Owner
preparation is documented in [M7B-OWNER-SETUP-GUIDE.md](M7B-OWNER-SETUP-GUIDE.md).

| Remaining review item / M7-A requirement | Implementation / evidence |
| --- | --- |
| Soak `frames_played` sampling undercount across track resets; preserve accurate lifetime delivery counters; deterministic regression | Added additive `bdiscord_voice.PlaybackLifetimeMetrics` (`from_metrics`/`merge`/`json`), `StreamingAudioPlayer.lifetime_metrics` and `PlaybackSnapshot.lifetime`; lifetime delivery counters accumulate at the exact per-track engine metric reset point while per-track `PlaybackMetrics` semantics remain unchanged. Soak now aggregates lifetime counters and asserts guild lifetime frames + cancellation probe pushes equal total sink pushes. Deterministic regression `M7-A music player lifetime counters survive track resets without changing per-track metrics` verifies per-track reset vs lifetime totals across automatic track progression. Targeted 12 s wall-clock soak crossing track resets: `ok=true`, elapsed 12,005 ms, 3 guilds, **1,803** frames_played = **1,806** sink_pushes − **3** cancel_ops, 6 tracks started/3 ended/0 failed, 0 underruns/overruns/dropped/skipped/delayed, 21 contexts opened/closed/final 0 (`soak-0.17.0-m7a-short.json`); full 30-minute soak not repeated because no timing/scheduling behavior changed |
| DAVE diagnostic error categories falling back to `other`; preserve strict redaction | Expanded `production_safe_failure` fixed allowlist with stable `VoiceError`/`DaveError`/provider integrity/voice-manager DAVE names (`integrity_failed`, `incompatible_library`, `init_failed`, `not_initialized`, `invalid_state`, `invalid_argument`, `mls_failure`, `key_package_failed`, `commit_failed`, `welcome_failed`, `key_ratchet_failed`, `crypto_failed`, `native_failure`, `library_path_missing`, `library_load_failed`, `library_unreadable`, `library_path_mismatch`, `incompatible_protocol`, `missing_symbols`, `unsupported_platform`, `dave_frame_error`, `invalid_external_sender`, `missing_self_user`, `transport_protocol`, `invalid_user_id`, `internal`, etc.). Unknown/secret/path strings still redact to `other`; deterministic test covers all new categories plus secret/path redaction |
| Production guild-scoped command deployment with preview/dry-run, explicit app/guild, conservative `CreateOnly`/explicit `UpdateOnly`, no global/replace/prune, explicit apply, baseline comparison, manifest cleanup design, fake REST tests | Added `examples/music-bot-production/deploy.blood` over existing SDK `plan_guild_commands`/`deploy_guild_commands`: `plan`/`deploy --preview` read-only (default create-only, optional `--mode update-only`); `deploy --apply --mode create-only|update-only --manifest <path>` requires explicit apply + mode + untracked manifest path/`MUSIC_BOT_COMMAND_MANIFEST`; empty/global guild rejected; prune/bulk-replace not exposed. Manifest records confirmed created/updated ids and baseline identifiers (unchanged/updated/preserved/collisions); read-only `cleanup-plan` deletes only run-created ids absent from baseline whose name/kind match and reports baseline comparison before/after. Four pure tests use injected `http.Client.Stub` verifying read-only preview (17 production commands, GET only, no global path), CreateOnly POST-only + preservation + manifest/cleanup, UpdateOnly PATCH-only + missing_remote collision + no create/delete, and request/mode gating; no real Discord API request or deployment |
| Live safety: dedicated app/server, explicit voice + interaction channels, authorized tester allowlist, least-privilege permissions/intents, conservative initial volume, synthetic-only audio, bounded session, graceful/emergency shutdown, unexpected participant stop/leave, unknown/unauthorized initial state playback block, restrictions separate from general SDK, deterministic tests | Added production-specific `safety.blood` + `app_guards.blood` (not general SDK): `ProductionSafetyConfig` env loading/validation (`MUSIC_BOT_VOICE_CHANNEL_ID`, `MUSIC_BOT_INTERACTION_CHANNEL_ID`, `MUSIC_BOT_AUTHORIZED_USER_IDS`, `MUSIC_BOT_INITIAL_VOLUME_PERCENT` 1..50 default 25, `MUSIC_BOT_MAX_SESSION_SECONDS` 1..3600 default 1800, synthetic-only); `ProductionConfig.validate_live` requires explicit valid distinct channels, non-empty valid human allowlist (excluding bot at runtime), generated synthetic catalog only, exact least-privilege intents `GUILDS|GUILD_VOICE_STATES`, bounded `MUSIC_BOT_RUN_SECONDS <= max_session`. Runtime sets SDK `interaction_scope` to configured guild/interaction channel, starts player at configured conservative volume, guards `/join` to configured voice channel with known authorized participant, blocks `/play`/`/resume`/`/skip` and panel resume/skip/previous when initial state unknown/unauthorized/bot not in configured channel, and on unauthorized participant entry, bot wrong channel, or authorized tester leaving sets sticky sanitized `stop_reason`, stops playback, leaves voice safely and ends run (event handler and pump loop). Safety status/counters emitted in sanitized diagnostics/final summary. Pure tests cover validation/env/bounds/allowlist/synthetic/intents and participant state transitions; composition regression drives real `ProductionAppHandlers` + `MusicRuntime` with fake transports verifying blocked unknown/unauthorized playback and immediate stop/leave on unexpected participant. No audio capture/recording/storage/processing |
| Explicit M7-B encryption/audible/cleanup acceptance gates; fail-closed; no custom crypto/plaintext; no offline-as-live classification | Updated `M7-LIVE-VERIFICATION-PLAN.md` with nine explicit gates: Voice Gateway ready, UDP IP discovery, transport encryption readiness, official libdave initialization, DAVE protocol negotiation, required DAVE readiness, encrypted media counters/transmission while ready, audible generated-tone confirmation by authorized tester, and bounded graceful shutdown/resource cleanup; unavailable evidence is `UNVERIFIED`; official libdave only, fail-closed preserved, no custom crypto/plaintext fallback; offline tests explicitly not live interoperability |
| Non-authenticated offline preflight verifying SDK version/commit, Blood compatibility, official libopus/libdave availability+integrity, production build, config schema, generated audio, diagnostic redaction, emergency shutdown, manifest format; no credentials read; synthetic fixtures; actionable errors | Added `examples/music-bot-production/preflight.blood` + `preflight` CLI. Checks Blood 0.0.26, package versions (`bdiscord` 0.16.0, voice/production 0.17.0), expected commit (`M7_EXPECTED_SDK_COMMIT`), `blood check examples/music-bot-production`, synthetic config fixture schema/negative cases (fake token/ids only), generated synthetic catalog, diagnostic redaction, SIGINT/SIGTERM watcher + emergency fallback docs, manifest roundtrip/fail-closed, and official libopus 1.6.1/libdave 1.3.0 availability + integrity. Never reads `DISCORD_BOT_TOKEN`/credentials, no network, no system-wide installs. Positive run: 11/11 checks `ok=true`; negative run with wrong expected commit + missing libopus path exited 1 with actionable `sdk_commit`/`libopus` failures and safe JSON report. Pure preflight test covers each check |
| Owner-friendly beginner setup guide; private notes outside repo; never request token in chat; distinguish owner vs agent tasks | Added Markdown-only [M7B-OWNER-SETUP-GUIDE.md](M7B-OWNER-SETUP-GUIDE.md) covering all 14 requested steps (Developer Portal app/bot, required/disabled intents, OAuth2 scopes/permissions, private server/channels, IDs, private credential configuration, native verification/preflight, preview/apply/cleanup-plan, future authorized live run, immediate stop/emergency fallback, cleanup verification), safe placeholder commands, explicit owner-vs-agent tasks and private-notes reminder; updated production README and INSTALL link |
| Final live-readiness corrections: real sanitized encryption/provider/media diagnostics; durable journaled deployment and recovery; table/JSON preview; guarded cleanup apply; initial-snapshot presence; single `native_logs_discarded`; stale/reconnect fail-closed; private manifest restrictions; UpdateOnly documentation | Diagnostics now emit `transport_encryption_ready`, `dave_provider_available`/`integrity_verified`/`library_loaded`/`max_protocol_version`/allowlisted `dave_provider_error`, and actual `media` counters (`frames_encrypted`, `frames_decrypted`, `encrypt_failures`, `frames_sent`, `frames_blocked`, `send_failures`, `bytes_sent`) from libdave/libopus/voice state, with deterministic success/failure/redaction tests; `native_logs_discarded` uses the libdave diagnostics counter only. Deployment validates the absolute private destination outside the repo (no `..`/`.git`, existing writable parent, regular file if present) before mutation, captures baseline, persists initial journal, writes durable/atomic per-operation updates, reconciles interrupted/ambiguous creates/updates without assuming outcome, and never auto-deletes unowned resources. Manifest v2 adds `status`/`operations`/`cleanup_status`/`cleanup_deleted`/`cleanup_error`/entry schema (v1 still parsed); `ProductionManifestWriter` seam tests initial and post-mutation write failure. Preview prints the required table columns or `--json` structured private operational output (explicitly separate from sanitized diagnostics); `cleanup-plan` is read-only and `cleanup-apply --apply --manifest ... --confirm-deletions <n>` is guarded by fresh preview count, matching app/guild/manifest identity, baseline protection and confirmed run-created ownership, persists each deletion and never deletes ambiguous/unowned/pre-existing commands. `GUILD_CREATE` initializes both safety state and `MusicPresence` from the initial snapshot; pre-snapshot voice updates are ignored; reconnect/resume/awaiting-resume marks participants stale (`participant_state_stale`), stops/leaves/ends the run. UpdateOnly non-reversion and minimal first live test documented in README/owner guide/plan. Fourteen production deployment/cleanup tests cover destination rejection, write failures, interrupted partial create, ambiguous create present/absent, ambiguous update reconciliation, 503/parse/400 handling, repeated invocation, collisions, table/JSON and cleanup confirmation/ownership/baseline/ambiguous-delete protection |

**M7-A verification (Windows x86-64, Blood 0.0.26; final correction verification at commit `b46b3b1`):**

| Check | Result |
| --- | --- |
| `blood check` / `blood lint` | Workspace `ok: check` / `ok: 0 lint findings` (including `examples/music-bot-production`) |
| Full native suite | `picked=908 executed=908 passed=908 failed=0 skipped=0 refused=0` (886 pure + 22 strict native; production example grew from 16 to 26 tests with 10 new deployment/cleanup tests and extended existing diagnostics/safety/composition assertions) |
| Pure/offline lane (`--skip-tag native`) | `picked=886 executed=886 passed=886 failed=0` |
| Strict native lane (`--tag native`) | `picked=22 executed=22 passed=22 failed=0` |
| Benchmarks | 57 core + 30 voice = **87** preserved; M7-A raw [core](performance-baseline-0.17.0-m7a-core.json) / [voice](performance-baseline-0.17.0-m7a-voice.json) remain the benchmark record; correction pass changed no benchmark/timing/playback path and did not claim a new performance run |
| Targeted lifetime-counter soak | `scripts/run-soak.ps1 -Seconds 12 -OutFile docs/soak-0.17.0-m7a-short.json`: `ok=true`, 1,803 frames_played = 1,806 sink_pushes − 3 cancel_ops, 6 tracks started/3 ended/0 failed, 0 underruns/overruns/dropped/skipped/delayed, contexts 21/21/0; original M6/M6.1 soak artifacts unchanged |
| Production example / preflight / negative checks | Production tests **26/26** (25 pure + 1 native composition with real official libopus/libdave); `help` exit 0; `plan`/`live` missing env exit 2; `deploy` without `--preview`/`--apply` exit 2; `cleanup-apply` without `--apply` exit 2; `preflight` positive 11/11 `ok=true`; negative wrong commit + missing libopus exit 1 with actionable errors; demo music-bot `-- live` still fail-closed exit 2 |
| Fresh isolated consumers / standalone bot | Against fresh local snapshot `m7a-local-snapshot` (commit `b46b3b1`): core 6 deps 1/1 run exit 2 without token, voice 7 deps 1/1 `voice-consumer-ok=true`, Opus 8 deps/FFI 1/1 `available=true integrity=true version=1.6.1 active=0`, DAVE 8 deps/FFI 1/1 `available=true integrity=true protocol=1 active=0 logs_discarded=7`, FFmpeg 8 deps 1/1 `available=true missing_fail_closed=true`; all `pkg lock`/check/lint/test/build passed; standalone bot 6 deps, check/lint/build passed, **76/76** tests |
| CLI/showcase/demo | CLI build ok, `bdiscord 0.16.0`; `examples/music-bot -- live` fail-closed exit 2 |
| Live Discord / M7-B (at M7-A checkpoint; historical) | **Not performed/authorized at M7-A.** No credentials accessed, no authenticated REST/Gateway/voice, no command deployment, no real Discord resource creation, no user audio, no publication/push/merge/tag. M7-B minimal live later passed at `ac2734b`; see current section above |

**M7-A limitations (historical; superseded in part by M7-B):** soak 12 s run is targeted lifetime-counter verification only, not a new 30-minute stability claim; the M6.1 30-minute soak remains the long-run evidence, and the correction pass did not rerun a soak because no timing/playback behavior changed. At the M7-A checkpoint live Discord Gateway/UDP/DAVE/encrypted-media/audible playback remained `UNVERIFIED`; **M7-B later passed the minimal DAVE-encrypted audible generated-tone/cleanup check at `ac2734b`** (see current section above), while broader live controls remain unverified. At M7-A preflight was offline static/synthetic/native-library checking and guarded `cleanup-apply`/live deployment paths were verified only against fake REST/temp directories; **M7-B later executed guarded cleanup twice live restoring 14 pre-existing commands**. Linux/macOS and GitHub Actions remain unexecuted/unverified. Native provider binaries remain user-installed gitignored local dependencies.

## 0.17.0 M6.1 independent review reconciliation, reliability corrections and M7 readiness (Windows x86-64, Blood 0.0.26)

M6.1 starts from M6 checkpoint `dede908` and reconciles the independent review findings
HIGH-1, MEDIUM-1, HIGH-2, MEDIUM-2, MEDIUM-3, MEDIUM-4, MEDIUM-5 and LOW-1..LOW-5. It preserves
all 881 M6 tests and 87 M6 benchmarks, all public APIs and the optional dependency boundaries.
No live Discord operation, authenticated request, real Discord audio/user audio, Linux/macOS
execution, GitHub Actions execution, publication, push, merge or tag occurred. M7 was not begun.

| Finding | Classification | Reconciliation / implementation evidence |
| --- | --- | --- |
| HIGH-1 | Confirmed; fixed | `AudioPlayer.pump`/`pump_voice` and `StreamingAudioPlayer.pump`/`pump_voice` reset `next_due_ms = now_ms` on overrun before computing drift and before calling `AudioSink.push`, discarding original deadline lateness. Corrected to capture original expected deadline first, pass it to the sink, and record both original-deadline lateness and post-recovery scheduling drift. Added additive `PlaybackMetrics` fields and deterministic tests `M6.1 AudioPlayer timing preserves original deadline lateness catch-up bursts and overrun re-anchor` and `M6.1 StreamingAudioPlayer timing preserves original deadline lateness and overrun re-anchor` |
| MEDIUM-1 | Confirmed; fixed (historical outlier root cause remains UNVERIFIED) | Soak instrumentation lacked separate original vs post-recovery drift, per-guild timing, catch-up bursts, max delivery gap, dropped/skipped/delayed frame counts, bounded outlier diagnostics and controlled delay injection; previous attribution to Windows scheduling was unsupported. Corrected instrumentation, documented every metric, added bounded 16-entry sanitized outliers (relative timestamp, expected deadline, actual execution, tick duration ms/us, sleep overshoot, recovery action, queue depths), preserved original `soak-0.17.0-m6.json`, added controlled 250 ms delay-injection artifact, and ran a corrected 30-minute soak (`soak-0.17.0-m6.1.json`, details below). Controlled injection reproduces the overrun/missed-deadline signature; the exact historical 521 ms/42 overrun/197 ms/1815 missed-deadline event is not proven beyond its recorded evidence; no host-scheduling cause is asserted |
| HIGH-2 | Confirmed; fixed | Production example had only a minimal summary line and no opt-in sanitized diagnostics. Added `examples/music-bot-production/diagnostics.blood` with disabled-by-default bounded JSON snapshots (phase/readiness/DAVE protocol/mode/playback/queue/timing/reconnect/failure categories/resources/cleanup), allowlisted labels, structural exclusion of tokens/credentials/keys/raw payloads/private ids/paths/user audio, and deterministic config/redaction/output tests |
| MEDIUM-2 | Partially confirmed; fixed | `RunControl` cooperative stop and shutdown ordering already existed, but production live lacked signal handling, bounded shutdown reporting, emergency fallback documentation and explicit shutdown tests. Added `production_signal_watch` for SIGINT/SIGTERM, final diagnostics with `shutdown_duration_ms`/`shutdown_bounded`, README emergency ownership-verification fallback, signal-watcher and cleanup-predicate tests, and preserved active-playback/cleanup composition coverage |
| MEDIUM-3 | Confirmed; fixed | M7 plan did not make DAVE negotiation/encrypted media an explicit acceptance gate. Updated plan: transport readiness alone is not proof; DAVE-required scenarios require `dave_required=true`, `dave_ready=true`, negotiated protocol version, selected mode, official libdave media counters and authorized audible confirmation; unavailable live evidence is classified `UNVERIFIED`; no custom crypto/plaintext fallback |
| MEDIUM-4 | Confirmed; fixed | Process-wide libopus/libdave shim locks used spin/sleep loops. Replaced with blocking `SRWLOCK` (Windows) and `pthread_mutex_t` (POSIX); added 4-worker contention case (`run_concurrency_case`) with single-worker baseline, concurrent context create/encode/decode/close and session create/keypackage/destroy; zero errors/deadlocks, balanced counters, final active contexts/sessions 0. Lock wait is observed through operation latency and CPU sampling; no unnecessary synchronization redesign |
| MEDIUM-5 | Confirmed; fixed | Scale `fairness_spread_ms` compared absolute positions at tick 14 after guild 0 had been paused for 3 ticks, producing a 60 ms pause-offset artifact. Changed to compare per-guild position deltas over a comparable 200 ms active window after resume (`fairness_window_ms=200`); M6.1 recorded 0 ms spread at 3/5/10/16 guilds with pause isolation true |
| LOW-1 | Confirmed; fixed | libdave native log callback incremented `g_log_counts` non-atomically; converted to atomic increments/reads/clear. Blood provider diagnostic counters remain inside their `Shared` mutex; concurrent workload verified counters balance and native logs discarded without races |
| LOW-2 | Confirmed; fixed | Added `apps/bdiscord-voice-workload` to CI check, lint and pure/offline test lists in `.github/workflows/ci.yml`; strict native-provider scripts already include it. Local check/lint/test executed; GitHub Actions itself was not executed |
| LOW-3 | Confirmed; fixed | `docs/INSTALL.md` setup snippets referenced optional 0.17.0 voice/music/provider packages at the published `v0.16.0-preview` tag where they do not exist. Corrected to state published tag contains core `bdiscord` only and optional packages must use the unreleased 0.17.0 local checkout/snapshot |
| LOW-4 | Confirmed; fixed | Workload libdave config ignored documented env overrides. `wl_dave_config` now reads `BDISCORD_LIBDAVE_PATH` and `BDISCORD_LIBDAVE_SHA256` (default pinned official path/hash); smoke run with explicit path passed |
| LOW-5 | Confirmed; fixed | M7 plan clarified moderator/DJ testing: no broad permissions or unnecessary real member role changes; only requester/non-requester checks and a temporary role or dedicated test permission assigned to a separately authorized participant in the dedicated guild, removed during cleanup; unavailable approval yields `UNVERIFIED` |

**M6.1 corrected measurements (Windows x86-64, Blood 0.0.26):**

- Short 30 s baseline direct vs external monitor wrapper: direct `elapsed=30,002 ms`, drift median/p95/p99/max **5/9/10/11 ms**, overruns 0, missed deadlines 0, cadence avg/max gap **19/22 ms**, outliers 0; monitored `elapsed=30,005 ms`, same drift percentiles/overruns/missed/cadence, outliers 0, CPU ~1.08%, working-set peak 5,402,624 bytes, private peak 2,998,272 bytes. Raw: `soak-0.17.0-m6.1-short-direct.json`, `soak-0.17.0-m6.1-short-monitored.json`.
- Controlled delay injection (10 s, 250 ms injected delay every 1000 ms): **24 overruns**, **24 missed deadlines**, original deadline lateness max **260 ms**, cadence max gap **271 ms**, post-recovery drift max **10 ms**, 8 injected delays, outliers capture `sleep_overshoot_ms` ~250 ms and `recovery_action=overrun_reanchor`. Raw: `soak-0.17.0-m6.1-injected.json`.
- Native concurrency case (4 workers, 64 opus iterations + 32 dave iterations per worker; single-worker baseline): opus baseline 64 ops/0 errors, contended 256 ops/0 errors; dave baseline 32 ops/0 errors, contended 128 ops/0 errors; contexts opened==closed 954/954 and final 0; dave sessions created==destroyed 166/166 and final 0; native logs discarded 1,706; isolated concurrency process CPU ~75% (single-core-equivalent short sample) with no deadlock. Raw: `workload-0.17.0-m6.1.json`, `workload-0.17.0-m6.1-concurrency.json`.
- Corrected 30-minute real wall-clock soak (`scripts/run-soak.ps1 -Seconds 1800 -OutFile docs/soak-0.17.0-m6.1.json`): `ok=true`, elapsed **1,800,000 ms**, 3 guilds, **270,744** sink pushes / **270,384** drift samples, **269,394** frames played, **0** underruns, **0** overruns, original-deadline drift median/p95/p99/max **5/9/11/112 ms**, late frames **245,382**, missed deadlines **2,031** (0.75%), max consecutive late **74**, cadence avg/max gap **19/122 ms**, catch-up bursts **762**, max catch-up frames **4**, max delivery gap **122 ms**, dropped/skipped/delayed **0/0/0**, frame-buffer high-water **25**, track-queue high-water **9**, **543** tracks started/540 ended/0 failed; **360** cancellation probes avg **3,238 ns**/max **12,500 ns**; **360** provider cycles/0 errors; **2,166** contexts opened/closed/reset, max active **6**, final **0**; RSS start/peak/end **4,083,712/5,496,832/5,464,064** bytes; process CPU **18.516 s** over 1,800.493 s (**1.028%** avg); working set **5,406,720/5,496,832/5,455,872** bytes; private **3,014,656/3,018,752/2,908,160** bytes; handles **59/59/59**; threads **4/4/1** over **1,776** samples; cumulative heap **13,703,699,232** bytes / **11,787,800** allocations (not live memory). Bounded outliers (16) show `late_frame` recoveries with sleep overshoot ~87–112 ms and tick duration up to ~20 ms, consistent with short host pauses and within the 200 ms re-anchor threshold (hence zero overruns). Original M6 soak remains preserved at `soak-0.17.0-m6.json`. Corrected raw: [soak-0.17.0-m6.1.json](soak-0.17.0-m6.1.json)

## 0.17.0 M6 reliability, performance, resource management and production readiness (Windows x86-64, Blood 0.0.26)

M6 builds on M5.7 (`2cd2a59`) and preserves all 873 prior tests, 83 existing pure benchmarks, five consumers, the 76-test standalone bot, official provider integrations, public APIs and offline simulator. All M6 measurements are offline: synthetic generated audio, official libopus 1.6.1/libdave 1.3.0 libraries, controlled fake transports, localhost sockets only for existing offline interop tests, and real wall-clock timing. No live Discord connection, authenticated REST operation, real Discord audio/user audio, Linux/macOS execution, GitHub Actions execution, publication, push, merge or tag occurred; the proposed M7 live plan is documented in [M7-LIVE-VERIFICATION-PLAN.md](M7-LIVE-VERIFICATION-PLAN.md) and was not executed.

| Item | Investigation / requirement | Result / evidence |
| --- | --- | --- |
| M6.1 | Explain drift max increase 12 ms (M5.6) → 43 ms (M5.7); collect median/p95/p99/max, jitter, missed deadlines, consecutive late frames, cadence; comparable alternating runs; optimize only with evidence | Enhanced `apps/bdiscord-voice-soak` with bounded 101-bucket histogram and cadence counters. Alternating 30 s M5.6/M5.7 runs (3 pairs each, same host): both median 5 ms, p95 9 ms, p99 10 ms, max 11–12 ms, missed deadlines 0, underruns/overruns 0, cadence avg 19 ms/max gap 22 ms; M5.6 max 11/11/11 ms, M5.7 max 11/12/12 ms. The 43 ms long-soak max was not reproduced; evidence points to host scheduling variance, so no scheduling code was changed and no variance improvement is claimed. Raw: [drift-0.17.0-m6.json](drift-0.17.0-m6.json) |
| M6.2 | Real official libopus+libdave offline workload with synthetic audio and controlled local transports covering encode, DAVE, media transport, continuous playback, sequential tracks, independent guilds, pause/resume, queue progression, cancellation, clean shutdown/context cleanup; separate synthetic/native/localhost/live categories | Added optional `apps/bdiscord-voice-workload` (`bdiscord_voice_workload`). Native workload: 3 guilds, 6 tracks started/ended/0 failed, 121 frames verified (libopus encode/decode + libdave encrypt/decrypt + media transport), 14 contexts opened/closed/0 active, 6 libdave sessions created/destroyed/0 active, pause isolated, queue progressed, cancellation clean. Categories documented separately: synthetic benchmarks, native-provider offline workloads (workload/interop), localhost integration (interop/live UDP/WebSocket loopback), actual Discord functionality (none executed). Raw: [workload-0.17.0-m6.json](workload-0.17.0-m6.json) |
| M6.3 | Multi-guild scaling 1/3/5/10/higher within provider capacity; MusicRuntime mutex contention, fairness, codec contention, queue overhead, memory/guild, isolation, cancellation independence, slow-handler interference, capacity exhaustion/recovery; measured vs theoretical; avoid rewrites | Scale cases 1/3/5/10/16 guilds: frames sent 40/120/200/400/640, tracks ended 2/6/10/20/32, tick median 116/356/653/1313/1869 µs, p95 145/593/1472/2976/3339 µs, p99 328/2214/3771/4478/4834 µs, max 1.9/4.4/10.0/19.9/29.8 ms; fairness spread 0/60/60/60/60 ms; pause isolated true; contexts opened==closed 18/30/50/90/154 and active final 0; sessions/transport/UDP final 0. Measured provider-aware capacity 31 players with libopus (63 explicit contexts / worst-case 2 per player; theoretical configured bound 64), 32nd join rejected `Capacity`, leave recovers capacity without restart. No MusicRuntime rewrite; mutex serialization remains and per-tick work scales linearly in active guilds in these cases. Slow-handler interference outside the runtime is not separately live-measured; bounded command runtime tests remain preserved |
| M6.4 | Deterministic fake transport/localhost verification of interruption, WebSocket close/reconnect, RESUME, failed RESUME → full reconnect, generation replacement, DAVE transitions, delayed packets, simulated UDP loss/reorder, endpoint changes, heartbeat ACK delay, cancellation during reconnect, exhaustion, shutdown during recovery; no duplicate loops/obsolete events/unbounded retries/false success/unauthorized media; cleanup and fail-closed protection | Added deterministic tests: `M6.4 delayed heartbeat ack reconnect cancellation and media fail-closed`; `M6.4 failed resume full reconnect shutdown during recovery and bounded retries`; `M6.4 media transport loss reorder duplicate and tampered packet isolation`. Existing fake transport, endpoint change, RESUME/failed RESUME, DAVE transition, generation replacement, retry exhaustion, heartbeat timeout, localhost UDP/loopback WebSocket and real-provider interop tests preserved. No duplicate loops, false readiness or unauthorized media; all active resources 0 at cleanup |
| M6.5 | Bounded stress for join/leave, player create/destroy, stream open/close, queue replace/clear, track switching, cancellation during buffering, source failures, provider acquire/release, multiple guilds, long playback; record working set, private memory where available, peak/final memory, active contexts/slots/UDP/WS handles, workers/threads/tasks, queued frames/tracks; distinguish cumulative allocation from live memory; detect growth and verify cleanup | Added `run_resource_stress_case` (32 cycles × 2 guilds) and `scripts/run-workload.ps1` process sampler. Results: 64 joins/leaves/player destroys, 192 tracks started/160 ended/0 failed/32 skipped, 64 streams opened/closed, 64 source failures, 11 cancellations, 64 context cycles; max active contexts 4, contexts 634/634/0 final; sessions/players/transport/UDP final 0; queued tracks high-water 3, buffer frames high-water 4; RSS start/after-warmup/peak/end 8.61/8.60/8.88/8.60 MB (no growth after warm-up); cumulative heap delta 24.78 MB / 28,183 allocations (cumulative allocation, not live memory); process working set 7.09/11.0/8.81 MB start/peak/end, private memory 4.12/6.69/4.44 MB, handles 85/85/80, threads 4/4/4 over 13 samples. Raw: [workload-0.17.0-m6.json](workload-0.17.0-m6.json) |
| M6.6 | Verify advanced music behavior; investigate streaming Ogg partial-boundary conversion only if practical without memory/isolation compromise, otherwise preserve `UnsupportedFormat` and document exact limitation; review process-wide native provider concurrency and ownership/synchronization | Existing shuffle/repeat/pagination/previous/next/queue modifications/seek/volume/failure progression/idle disconnect/stale components/requester+DJ auth/cooldown/cleanup tests preserved; added music-bot regression for permission/role changes, concurrent serialized volume commands and graceful shutdown while active. Streaming Ogg partial-boundary conversion remains fail-closed `UnsupportedFormat` (`MusicPlayer` `TrackFailed`/`audio_failure`) to preserve bounded streaming/memory isolation; in-memory exact decode/repack remains supported. Added process-wide spinlocks in libopus/libdave C shims so process-global tables are safe across multiple layers/workers while Blood layers keep `Shared` mutexes; native provider/workload tests pass |
| M6.7 | Fresh isolated local consumer verification for core, voice, official Opus, official DAVE, optional FFmpeg, production music-bot compilation, offline simulator, config validation, missing dependency diagnostics, graceful startup failure; ordinary SDK consumers must not require voice deps; document simplest setups in GitHub Markdown only | Fresh isolated local snapshot consumers: core 6 deps, 1/1, no voice/FFI refs, run exits 2 with `Set DISCORD_BOT_TOKEN`; voice 7 deps, 1/1, run `voice-consumer-ok=true`; Opus 8 deps (`allow_ffi`, 1 C shim), 1/1, run `opus-consumer-ok=true available=true integrity=true version=1.6.1 active=0`, missing path exits 3 with `library_unreadable`; DAVE 8 deps (`allow_ffi`, 1 C shim), 1/1, run `dave-consumer-ok=true available=true integrity=true protocol=1 active=0`, missing path exits 3; FFmpeg 8 deps, 1/1, run `ffmpeg-consumer-ok=true available=true missing_fail_closed=true`. Production example check/lint/tests 4/4/build; help exit 0; `plan`/`live` without env exit 2; invalid `MUSIC_BOT_RUN_SECONDS=0` exit 2; missing libopus path fails closed exit 1. Music-bot simulator/inspect/doctor/try exit 0 and demo `live` exits 2 fail-closed. Setup docs added in [INSTALL.md](INSTALL.md#supported-0170-setups-normal-bot-voice-bot-music-bot-with-local-sources) (Markdown only) |
| M6.8 | Real 30-minute wall-clock offline soak with bounded synthetic audio; actual verified native providers where practical or independent shorter provider-specific tests; record exact duration/provider composition/guild count/frames/track counters/CPU/memory/jitter/drift/buffer high-water/underruns/overruns/recovery/cancellation/final cleanup; no simulated elapsed time; continue only independent non-distorting work while running | `scripts/run-soak.ps1 -Seconds 1800 -OutFile docs/soak-0.17.0-m6.json`: real wall-clock **1,800,002 ms**, `ok=true`, 3 guilds with synthetic deterministic in-process codec/sink + synthetic stream provider (no Discord connection); independent real official libopus+libdave workload/stress (`apps/bdiscord-voice-workload`) and audio/dave runners cover native providers. Soak results: **270,099** sink pushes / **269,739** drift samples, **268,761** frames played, **0** underruns, **42** overruns, drift median/p95/p99/max **5/9/11/197 ms**, late frames **244,149**, missed deadlines **1,815** (0.67% of samples), max consecutive late **57**, cadence avg **20 ms**/max gap **521 ms**, frame-buffer high-water **25**, track-queue high-water **9**, **540** tracks started/537 ended/0 failed; **360** cancellation probes avg **3,272 ns**/max **5,900 ns**; **360** provider cycles/0 errors; **2,160** contexts opened/closed/reset, max active **6**, final **0**; RSS start/peak/end **4,059,136/5,439,488/5,398,528** bytes; process CPU **20.125 s** over 1,800.786 s (**1.118%** average); working set **5,152,768/5,439,488/5,394,432** bytes; private memory **2,867,200/3,006,464/2,887,680** bytes; handles **58/59/59**; threads **4/4/1** over **1,775** samples; cumulative heap **13,671,490,056** bytes / **11,760,288** allocations (cumulative allocation, not live memory). The 197 ms drift outlier/42 overruns are recorded host scheduling variance; no recovery events were injected in the soak (deterministic M6.4 recovery tests and workload pause/resume/cancel cover recovery). Only light documentation work ran during the soak. Raw: [soak-0.17.0-m6.json](soak-0.17.0-m6.json) |
| M6.9 | Final `blood check`, `blood lint`, full native suite, pure lane, strict native lane, missing-provider negative checks, all 83 existing benchmarks, relevant new reliability benchmarks, five consumers, 76-test bot, CLI/showcase, music simulator, production example, fresh local installation verification; update required docs; avoid unsupported claims | `blood check` ok; `blood lint` 0 findings; **881/881** tests (**860** pure/offline + **21** strict native; 873 prior preserved + 3 M6.4 voice + 1 M6.6 music-bot + 4 workload native); 57 core + 30 voice benchmarks (**87** total; 83 existing preserved + 4 new M6 reliability: `bench_voice_outbound_queue_backpressure`, `bench_voice_media_open_reordered`, `bench_voice_music_runtime_diagnostics_json`, `bench_music_checked_move_stale_reject`); raw [core](performance-baseline-0.17.0-m6-core.json) / [voice](performance-baseline-0.17.0-m6-voice.json); audio-bench and dave-bench `ok=true`; missing libopus strict negative 8/8 failures exit 1; 76-test bot 76/76; CLI/showcase/commands-tour, music-bot simulator/inspect/doctor/try, production example and fresh consumers pass. No live Discord, Linux/macOS or GitHub Actions execution |
| M6.10 | Prepare proposed M7 live Discord verification plan without executing | [M7-LIVE-VERIFICATION-PLAN.md](M7-LIVE-VERIFICATION-PLAN.md) documents dedicated app/server, temporary voice/interaction channels, least privilege, credential-safe env-only configuration, init/shutdown, join/leave, generated tone, official DAVE negotiation, pause/resume/volume, queue/buttons, controlled reconnect, optional separately authorized multi-user transitions, cleanup by recorded IDs, sanitized diagnostics and explicit stop conditions. Not executed; no authenticated operation |

**M6 verification summary (Windows x86-64, Blood 0.0.26):**

| Check | Result |
| --- | --- |
| `blood check` / `blood lint` | `ok: check` / `0 lint findings` |
| Full native suite | `picked=881 executed=881 passed=881 failed=0 skipped=0 refused=0` (860 pure + 21 strict native) |
| Pure/offline lane (`--skip-tag native`) | `picked=860 executed=860 passed=860 failed=0 skipped=0 refused=0` |
| Strict native lane (`--tag native` / `scripts/test-native-providers.ps1`) | 21/21 passed (including workload 4/4); injected missing libopus path negative check failed loudly (`8/8` libopus failures, exit 1) |
| Benchmarks | 57 core preserved + 30 voice/DAVE/audio/music (26 existing preserved + 4 new M6 reliability = **87** total); raw [core](performance-baseline-0.17.0-m6-core.json) and [voice](performance-baseline-0.17.0-m6-voice.json) JSON; host variance visible, no performance improvement claimed |
| Native measurement runners | `apps/bdiscord-voice-dave-bench` `ok=true` (181 sessions created/destroyed, 0 active); `apps/bdiscord-voice-audio-bench` `ok=true` (official libopus/FFmpeg, wall-clock runs 0 underruns/overruns, cleanup true) |
| Real wall-clock soak | `scripts/run-soak.ps1 -Seconds 1800 -OutFile docs/soak-0.17.0-m6.json`: `ok=true`, elapsed **1,800,002 ms**, 3 guilds, **270,099** sink pushes / **269,739** drift samples, **268,761** frames played, **0** underruns, **42** overruns, drift median/p95/p99/max **5/9/11/197 ms**, late frames **244,149**, missed deadlines **1,815** (0.67%), max consecutive late **57**, cadence avg **20 ms**/max gap **521 ms**, frame-buffer high-water **25**, track-queue high-water **9**, 540 tracks started/537 ended/0 failed, 360 cancel probes avg 3,272 ns/max 5,900 ns, 360 provider cycles/0 errors, 2,160 contexts opened/closed/reset, max active 6/final 0, RSS 4.06→5.44→5.40 MB, process CPU 20.125 s (1.118% avg), working set 5.15/5.44/5.39 MB, private 2.87/3.01/2.89 MB, handles 58/59/59, threads 4/4/1 over 1,775 samples; raw [soak-0.17.0-m6.json](soak-0.17.0-m6.json) |
| Real-provider workload/scaling/capacity/stress | [workload-0.17.0-m6.json](workload-0.17.0-m6.json): all `ok=true`; details in M6.2/M6.3/M6.5 rows |
| Fresh isolated consumers / standalone bot | core 1/1, voice 1/1, Opus 1/1, DAVE 1/1, FFmpeg 1/1; 76-test bot **76/76**; all lock/check/lint/test/build passed; missing provider paths fail closed |
| CLI/showcase/commands-tour/music-bot/production | CLI `bdiscord 0.16.0`; showcase demo exit 0; commands-tour run exit 0; music-bot simulator/inspect/doctor/try exit 0, `live` exit 2 fail-closed; production tests 4/4, build ok, help exit 0, `plan`/`live` no-env exit 2, invalid config exit 2, missing libopus exit 1 |
| Live Discord voice/audio, Linux/macOS, GitHub Actions | Not performed/claimed; M7 plan prepared but not executed |

**M6 limitations:** measurements are bounded offline synthetic/local-host measurements, not live Discord playback, production CPU/RSS or cross-machine claims. Heap counters are cumulative allocation and are not live memory. `MusicRuntime` remains mutex-serialized (no per-guild sharding rewrite); slow handlers outside the runtime were not live-measured. Streaming Ogg partial-boundary volume conversion remains fail-closed `UnsupportedFormat`/`TrackFailed` by design. Native provider libraries remain user-installed gitignored dependencies with pinned hashes; process-wide shim locking protects tables but native library internals are trusted. No independent audit or audited TLS/crypto is claimed. M7 live verification requires explicit owner approval and dedicated resources.

## 0.17.0 M5.7 final correctness and production-provider follow-up (Windows x86-64, Blood 0.0.26)

M5.7 is a narrowly scoped final correctness and production-provider integration checkpoint on top of M5.6 (`4356acd`) before M6. No M6 work, live Discord connection/voice/audio, user audio, public push/merge/release/tag, account/billing/security change or upstream compiler change was performed. Each finding was reproduced offline and covered by a deterministic regression test. The local snapshot tag `v0.17.0-m5-ci` remains at `7d8a970`; no new tag was created.

| Finding | Reproduction / original concern | Verified status | Root cause | Correction | Regression test / verification | Remaining limitation |
| --- | --- | --- | --- | --- | --- | --- |
| R1 | After full reconnect or session replacement, `MusicRuntime.resume`/`pump` left audio-source and playback readiness false until a caller manually called `set_audio_ready` | CONFIRMED AND FIXED | `VoiceManager` resets readiness on full reconnect/session description, while `MusicRuntime` only set it in `play` and never restored it for active players; `resume` did not require voice `Ready` | `MusicRuntime.pump` calls `PlayerManager.restore_voice_readiness` (active Playing/Paused players on `Ready` sessions), `MusicRuntime.resume` requires voice `Ready` and restores readiness before resuming; `MusicPlayer.restore_voice_readiness`/`PlayerManager.restore_voice_readiness` exposed | `M5.7 MusicRuntime full reconnect restores readiness and resumes exactly once`; `M5.7 session replacement never emits obsolete resume and explicit resume restores readiness`; `M5.7 independent multi-guild recovery restores only the reconnecting guild` | No live Discord reconnect observed; deterministic fake transport and local provider only |
| R2 | `AudioPlayer.pump_voice`/`StreamingAudioPlayer.pump_voice` did not distinguish temporary `MediaNotReady`/transport/DAVE conditions from permanent failures and had no bounded recovery deadline/cancellation test; transient streaming paths could clear Speaking on every DAVE tick | CONFIRMED AND FIXED | `pump_voice` treated only a narrow error subset as retryable, had no recovery timestamp/deadline, and streaming unconditionally sent `speaking:0` on transient gate | Added `AudioPlayerConfig.recovery_timeout_ms` (default 30 s, max 600 s); shared `voice_send_gate` classification (transient transport/DAVE/temporary `NotInVoice`/`MediaNotReady`/`NotReady`/`QueueFull`; permanent disabled media/removed audio-playback readiness/invalid frame/seal); pending frame preserved, bounded retries, cancellation stops cleanly, deadline fails `Failed`; streaming clears Speaking only when transport/voice is actually down | `M5.7 AudioPlayer pump_voice transient recovery success timeout and cancellation`; `M5.7 StreamingAudioPlayer pump_voice recovers cancels times out and preserves Speaking on DAVE transition`; `M5.7 StreamingAudioPlayer manager-backed pause stop cancel destroy completion failure and disconnect`; existing M4 DAVE transition test | No live Discord transport/DAVE transitions; no audio receive |
| R3 | `MusicPlayer.tick_voice` could resume an obsolete session/emit `PlaybackResumed` before generation replacement was checked, or emit false/duplicate resume during voice loss/DAVE transition; terminal voice failure/recovery timeout did not fail playback predictably | CONFIRMED AND FIXED | `!connected` reconnect-resume branch ran before generation-change check; resume emitted `PlaybackResumed` without checking `media_ready` or engine resume success; no terminal failure/timeout path | Generation replacement now handled before any resume decision; resume requires same Ready generation + `media_ready` and emits `PlaybackResumed` only after successful engine resume; voice loss timestamp + `recovery_timeout_ms` fails predictably; terminal `.Failed`/`.Closed` voice fails with `voice_failed`; exact event sequences asserted | `M5.7 MusicRuntime full reconnect restores readiness and resumes exactly once`; `M5.7 MusicRuntime failed reconnect terminates playback without false resume`; `M5.7 MusicRuntime recovery timeout fails playback predictably`; `M5.7 session replacement never emits obsolete resume and explicit resume restores readiness`; `M5.7 temporary DAVE transition delays reconnect resume without false PlaybackResumed` | No live multi-guild Discord session; deterministic event assertions only |
| R4 | `StreamingAudioPlayer` lacked manager-backed Speaking cleanup parity with `AudioPlayer`; low-level generation/session replacement contract was undocumented | CONFIRMED AND FIXED | Streaming player had standalone pause/stop/cancel/destroy only; no generation tracking in low-level player | Added `StreamingAudioPlayer.pause_voice`/`stop_voice`/`cancel_voice`/`destroy_voice` clearing Speaking best-effort; completion/failure/cancel/stop/destroy/manager helpers close stream/context; low-level player fails predictably on replacement without restored readiness and docs require caller stop/destroy/replace | `M5.7 StreamingAudioPlayer manager-backed pause stop cancel destroy completion failure and disconnect`; `M5.7 StreamingAudioPlayer pump_voice ...`; docs VOICE/MUSIC | Low-level `StreamingAudioPlayer` intentionally has no automatic generation awareness; caller contract documented |
| R5 | Demo `examples/music-bot -- live` used the deterministic demo encoder and `DaveProvider.Unavailable`, allowing offline substitutes to look like production playback; no genuinely runnable official-provider production example existed | CONFIRMED AND FIXED | Demo live path composed `MusicBotAudioEncoder` + `DaveProvider.Unavailable`; reusable app/config was embedded in the executable package | Split reusable app/config into `examples/music-bot-core` (package `music_bot`); added optional `examples/music-bot-production` depending on `music_bot` + official `LibOpus.Live`/`LibDave.Live`, validating config/env, checking provider availability, resolving self user via `GET /users/@me`, setting `VoiceConfig.self_user_id`, periodic pump task, cooperative `RunControl` cancellation and graceful shutdown; demo `live` fails closed with exit 2 pointing to production; provider shims shareable while layers serialize native calls | `production config validates ...`; `production environment loading ...`; `production self-user resolution ...`; native `production composition offline: effectful dispatch, official libopus+libdave, media transport and cleanup` (real effectful `Client` dispatch, real libdave MLS group via fixture, libopus encode/decode, media transport, pause/resume/completion/cleanup, peer decrypt/decode); `blood run examples/music-bot -- live` exit 2; `examples/music-bot-production -- live/plan` without env exit 2; help exit 0 | Live Discord connection/voice/audio not performed; Node only needed for offline test fixture, not live; Linux/macOS execution unverified |
| R6 | Ogg partial-trimming behavior across `AudioTrack`/`AudioPlayer`, `StreamingAudioPlayer`, `MusicPlayer`, in-memory Ogg, partial-boundary volume conversion and `UnsupportedFormat` was unclear | CONFIRMED AND DOCUMENTED; FAIL-CLOSED VERIFIED | Documentation conflated metadata trimming with re-encoding; streaming partial-boundary volume conversion cannot repack one packet without changing duration | Clarified MUSIC/VOICE/TESTING/COMPATIBILITY: in-memory `AudioTrack`/`AudioPlayer` exact decode/trim/repack; streaming files and in-memory `OggOpusBytes` with volume != 1 fail closed `UnsupportedFormat` and close resources; `MusicPlayer` surfaces `TrackFailed` (`audio_failure`) with no incorrect output; unity volume works; full streaming repacker/lookahead deferred | Pure `M5.7 partial-trim Ogg volume conversion fails closed across streaming and music players`; existing native `libopus partial-trim Ogg track volume repacks and streaming partial volume fails closed`; existing Ogg strict trim/seek tests | Full streaming lookahead/repacker remains unimplemented by design |
| R7 | Provider slot/context/player capacities were inconsistent: stream provider had no slot cap, libopus explicit contexts capped at 63, runtime accepted `max_players` up to 64 while each player can use up to two explicit contexts | CONFIRMED AND FIXED | No slot limit; runtime did not account for codec capacity; `AudioCodecContexts` had no capacity query | Added `AudioCodecContexts.contexts_capacity()` (libopus = 63, unavailable = 0); `MAX_STREAM_PROVIDER_SLOTS = 63` returning `BufferFull`; `MusicRuntimeConfig.validate` (1..64) and `music_effective_max_players` (worst-case 2 contexts/player: 63 -> 31); rejected joins return `Capacity` before session creation; context exhaustion returns `BufferFull`/maps to `PlayerError.Capacity`; boundary tests assert cleanup/no leaks | `M5.7 stream provider slot limit and codec context exhaustion fail predictably`; `M5.7 audio players fail predictably on codec context exhaustion and release resources`; `M5.7 music runtime capacity validation and provider-aware effective player limits` | Broad mutex/table redesign intentionally deferred; effective limit is conservative worst-case |
| R8 | Final offline verification, benchmarks, consumers, bot and repeated real-clock soak | CONFIRMED AND COMPLETED | M5.7 changed playback/readiness/cleanup paths and added packages, requiring full re-verification and soak repeat | Ran full check/lint, 873-test suite (pure + strict native), missing-provider negative check, 83 benchmarks, five consumers, 76-test bot, CLI/showcase/commands-tour, music-bot simulator/plan, production example tests/help/negative env, repeated 600 s wall-clock soak | Verification table below; raw [soak-0.17.0-m5.7.json](soak-0.17.0-m5.7.json) | No live Discord, Linux/macOS or GitHub Actions execution; benchmark host variance visible |

**M5.7 readiness matrix (offline deterministic contract):**

| Situation | Transport | DAVE | Audio/playback readiness | Player/runtime behavior |
| --- | --- | --- | --- | --- |
| Normal play | Ready | Ready when negotiated (or not required) | Set/restored true | Frames transmit through DAVE + media transport + UDP; Speaking flushed before first frame |
| Full reconnect / session replacement resets readiness | Ready after handshake | Ready or pending transition | Reset false by manager, restored by `MusicRuntime.pump`/`resume` for active players | No transmit until `media_ready`; same-generation reconnect resumes once; replacement stops/destroys engine and requires explicit resume, no obsolete `PlaybackResumed` |
| Temporary DAVE transition | Ready | `dave_required=true`, `dave_ready=false` | Preserved/restored | Transient gate preserves pending frame, retries without uncontrolled loop, no false `PlaybackResumed`, Speaking preserved during transition |
| Transport unavailable / reconnect pending | Not ready / `Reconnecting` | Any | Any | Transient gate preserves frame, no UDP send; resumes after recovery or fails at `recovery_timeout_ms`; cancellation stops cleanly |
| Audio/playback readiness removed while transport Ready | Ready | Ready | `media_ready=false` due removed readiness | Permanent gate fails immediately as `Failed` with no transmit |
| Temporary `NotInVoice` / `NotReady` | Missing/not ready | Any | Any | Transient until timeout/cancel; no transmit |
| Terminal voice failure (`.Failed`/`.Closed`) | Terminal | Any | Any | `TrackFailed` + `PlaybackError`, state `Failed`, no `PlaybackResumed` |
| Recovery timeout | Unavailable past deadline | Any | Any | State `Failed`, `TrackFailed` + `PlaybackError`, pending frames dropped, no transmit |
| Capacity exhaustion | N/A | N/A | N/A | Stream slots >63 -> `BufferFull`; context open >63 -> `BufferFull`/`Capacity`; provider-aware effective player limit exceeded -> `Capacity` before session creation |

**M5.7 verification summary (Windows x86-64, Blood 0.0.26):**

| Check | Result |
| --- | --- |
| `blood check` all core/voice/provider/interop/soak/benchmark/CLI/hello/examples including `music-bot-core`, `music-bot`, `music-bot-production` | `ok: check` |
| `blood lint` same set | `0 lint findings` |
| All tests including strict native providers | `picked=873 executed=873 passed=873 failed=0 skipped=0 refused=0` (856 prior M5.6 preserved + 17 M5.7: 13 voice/audio/music + 3 production pure + 1 production native composition) |
| Pure/offline lane (`--skip-tag native`) | `856/856` passed |
| Strict native lane (`--tag native` / `scripts/test-native-providers.ps1`) | `17/17` passed; injected missing libopus path negative check failed loudly (`8/8` libopus failures, exit 1) |
| Core benchmarks | **57/57** preserved; allocations unchanged on all 57 |
| Voice/DAVE/audio/music pure benchmarks | **26/26** preserved; allocations unchanged (total **83**; vs M5.6 same host median **-1.44%**, 54 faster/29 slower, host variance visible, no improvement claim) |
| Native audio/music and libdave measurement runners | `ok=true`; music/player/multi-guild/stress cleanup true; libdave active sessions 0 |
| Real wall-clock soak | `scripts/run-soak.ps1 -Seconds 600 -OutFile docs/soak-0.17.0-m5.7.json`: `ok=true`, elapsed **600,003 ms**, 3 guilds, **90,255** sink pushes / **89,805** sampled guild frames, **0** underruns/overruns, max drift/jitter **43 ms**, frame-buffer high-water **25**, track-queue high-water **9**, 183 tracks started/180 ended/0 failed, 120 cancel probes avg **2,910 ns**/max **5,900 ns**, 120 provider cycles/0 errors, 726 contexts opened/closed/reset, max active 6/final 0, RSS 4.06 MB -> 5.43 MB peak -> 5.41 MB end, process CPU **5.672 s** (0.945% avg), peak working set 5,427,200 bytes; raw [soak-0.17.0-m5.7.json](soak-0.17.0-m5.7.json) |
| Independent consumers / standalone bot against current-tree snapshot | core 1/1, voice 1/1, DAVE 2/2, audio 1/1, music 1/1, 76-test bot 76/76; all lock/check/lint/test passed |
| CLI/showcase/commands-tour/music-bot/production example | CLI `bdiscord 0.16.0`; showcase demo exit 0; commands-tour exit 0; music-bot demo/plan/tests pass and demo `live` exits 2 fail-closed; production example tests 4/4, help exit 0, `live`/`plan` without env exit 2, missing/invalid libopus path fails closed exit 1 |
| Live Discord voice/audio, Linux/macOS, GitHub Actions execution | Not performed/claimed; GitHub Actions billing restriction unresolved; live Discord execution blocked by scope |

## 0.17.0 M5.6 correctness, integration and reliability follow-up (Windows x86-64, Blood 0.0.26)

M5.6 reconciles the second independent M5/M5.5 review against the M5.5 checkpoint `f4ddc06` without discarding prior work. Each finding was independently reproduced and evaluated before correction; findings already resolved in M5.5 were re-verified instead of being changed blindly. No authenticated Discord operation, live voice/audio transmission/reception, user audio, public push/merge/release/tag, account/billing/security-setting change or upstream Blood change was performed. Unrelated third-party code was not fetched, executed, merged or tested. The local snapshot tag `v0.17.0-m5-ci` remains at `7d8a970`; no new tag was created.

| Finding | Original concern | Verified status | Root cause / evidence | Correction | Regression test / verification | Remaining limitation |
| --- | --- | --- | --- | --- | --- | --- |
| M1 | Opus codec isolation across players/streams/tracks | CONFIRMED AND FIXED | Stateful Opus encode/decode work could share a context across sequential tracks, source switches, concurrent players/guilds or stream slots; stale/closed context handles were not rejected explicitly | Added explicit `AudioCodecContexts` service (`AudioCodecContexts.Unavailable` fail-closed default); `AudioPlayer`, `StreamingAudioPlayer`, `AudioStreamProvider.Builtin` slots and libopus contexts own isolated contexts, reset between unrelated tracks/seeks and close on replace/stop/cancel/failure/completion/destroy/shutdown; libopus explicit context table bounded (63 explicit + legacy convenience context), stale tokens rejected after slot reuse | `M5.6 AudioPlayer lifecycle opens resets and closes isolated codec contexts`; `M5.6 StreamingAudioPlayer isolates contexts across sources and concurrent players`; `M5.6 player manager isolates codec contexts per guild and releases on destroy and shutdown`; `M5.6 MusicRuntime join capacity leave while buffering and shutdown active cleanup`; native `libopus explicit codec contexts are bounded isolated and reject stale handles` | No live Discord Opus/DAVE media; offline deterministic and real-libopus tests only |
| M2 | Music command authorization for `/remove`, `/move`, panel `previous` | CONFIRMED AND FIXED | `/remove` authorized the current track's requester instead of the track being removed; `/move` authorized the current track instead of the upcoming target and used an unchecked index move; panel `previous` authorized the current track instead of the previous history entry | `/remove` resolves and authorizes the actual track requester; `/move` resolves the actual target upcoming track via `upcoming_at`, authorizes its requester and mutates via `move_track_checked` with the target's stable ID (`StaleControl` on mismatch); panel `previous` authorizes the previous history track requester; policy denial still returns before any mutation | `music bot complete offline integration through effectful client dispatch` (authorized sequence plus denied control and unchanged state); queue checked-move and authorization policy tests | Component custom IDs remain routing data only; live actor permission refresh not live-tested |
| M3 | Queue/player correctness and side effects | CONFIRMED AND FIXED | `enqueue_many` could partially mutate the queue before discovering a duplicate ID; `move_track` had no stable-ID check; `MusicPlayer.previous` stopped/destroyed the engine before checking empty history; `resume` while playing emitted a spurious `PlaybackResumed`; `MusicRuntime.join` created a voice session before player capacity failure and shutdown order left players after voice; leaving while buffering was not explicitly tested | `enqueue_many` prevalidates/preassigns all IDs before mutation and consumes no generated IDs on failure; `move_track_checked`/`upcoming_at` added through queue/player/manager/runtime; `previous` checks history first; `resume` returns `NotPaused` while already playing without event; `MusicRuntime.join` prechecks capacity and rolls back a newly created session on player failure; `MusicRuntime.shutdown` destroys players before voice; leave-while-buffering test added | `M5.6 queue enqueue_many duplicate ids stay atomic and checked move rejects stale ids`; `M5.6 music player previous with empty history and resume while playing stay side-effect free`; `M5.6 MusicRuntime join capacity leave while buffering and shutdown active cleanup`; music-bot integration denial/cleanup | Per-track `PlaybackMetrics` still reset when a new track loads (soak aggregates deltas across track transitions); no live multi-guild Discord session |
| M4a | Accurate Ogg Opus trimming | CONFIRMED AND FIXED | `AudioTrack.from_ogg_opus` retained metadata-trimmed boundary packets with no exact decoded PCM path; partial-trim volume re-encode passed trimmed sample counts to codec decode and could fail or corrupt | Added `decode_ogg_opus_pcm`/`decode_ogg_opus_file_pcm` requiring `AudioCodecContexts`, decoding leading + kept packets sequentially and trimming exact pre-skip/final-granule PCM (bytes and file, multi-page, varying durations, failure closes context); `AudioTrack` records `metadata_only_trim`, per-frame trim offsets and leading frames; in-memory partial-trim volume changes decode exact playable PCM, scale and repack into fresh Opus frames | Native `libopus decodes Ogg Opus with exact pre-skip final granule and multi-page trimming` (byte PCM equals reference slice); native `libopus Ogg accurate decode reads files and fails closed on missing file codec or bad packet`; native `libopus partial-trim Ogg track volume repacks and streaming partial volume fails closed`; pure `Ogg accurate decode requires an available codec context provider` | Exact decoded PCM remains whole-clip bounded in-memory; streaming Ogg files keep bounded incremental metadata trimming |
| M4b | Streaming partial-trim Ogg boundary packets | PARTIALLY RESOLVED | Streaming Ogg files/in-memory Ogg sources cannot re-encode a partially trimmed boundary Opus packet one packet at a time without changing packet duration; volume conversion previously attempted codec decode with trimmed sample counts | Streaming partial-trim volume conversion now fails closed with `UnsupportedFormat` and drops/closes cleanly; exact PCM/repack is available through `decode_ogg_opus_pcm` or in-memory `AudioTrack` volume path; limitation documented in MUSIC/VOICE | Native `libopus partial-trim Ogg track volume repacks and streaming partial volume fails closed`; existing streaming Ogg trim/seek tests | No streaming repacker/lookahead pipeline was added; byte-level partial-packet re-encode in streaming mode remains unimplemented by design |
| M5 | Stream-provider resource management | CONFIRMED AND FIXED | Provider cloned entire slots on `next_frames`/`seek`, closed slots stayed in the vector and could reuse handles; per-slot codecs/fds needed explicit close and stress evidence | Provider moves slots out/in instead of cloning, removes closed slots with `try_remove`, never reuses IDs, closes per-slot codec and file descriptor on close/shutdown; stale handles fail `InvalidState`; added 1000 synthetic + 1000 WAV open/read/close cycles, 10-minute synthetic incremental pull with bounded chunks, multi-handle out-of-order close and cancellation cleanup | `M5.6 stream provider 1000 lifecycle cycles reuse no handles and bound memory`; `M5.6 long synthetic streaming stays bounded and multi-handle cancellation cleans up`; codec context isolation tests | `std.perf.heap_bytes` is cumulative allocation, not live RSS; live RSS/CPU is measured by the soak wrapper and process sampling |
| M6 | Voice/player lifecycle and Speaking cleanup | CONFIRMED AND FIXED | Standalone `AudioPlayer.pause/stop/cancel/destroy` had no manager-backed way to clear Speaking; `PlaybackResumed` could fire while already playing; leave-buffering/join rollback/shutdown-active paths lacked explicit coverage | Added `AudioPlayer.pause_voice/stop_voice/cancel_voice/destroy_voice` clearing Speaking best-effort; `MusicPlayer.resume` guard; `MusicRuntime` join capacity/rollback, leave-buffering cleanup and shutdown order; player/context cleanup assertions | `M5.6 AudioPlayer manager-backed pause stop cancel destroy clear Speaking`; `M5.6 music player previous with empty history and resume while playing stay side-effect free`; `M5.6 MusicRuntime join capacity leave while buffering and shutdown active cleanup` | No live Discord voice session or real audio output |
| M7a | libopus PowerShell `-Build` hash/provenance | CONFIRMED AND FIXED | `install-libopus.ps1 -Build` required a locally built DLL to equal the pinned official release DLL SHA-256, so a legitimate local CMake build failed; shell installer already reported actual hash | PowerShell `-Build` verifies the pinned source archive, accepts/report the actual built SHA-256 as `built_reported_sha256` unless explicit `-ExpectedSha256` is supplied (then verifies mismatch), writes `libopus-provenance.txt`, copies the DLL before temp cleanup, and prints the explicit hash guidance | Executed `install-libopus.ps1 -SourceArchive <pinned archive> -Build -Destination <temp>` with local CMake/Ninja: built 541696-byte DLL, reported SHA-256 `4e514241dd1bf53136c7aeb1623425b046843fcf820404314be7322b9b36c8ee` as `built_reported_sha256`, exit 0, provenance written; prebuilt path unchanged | Real local CMake build used local Clang; non-Windows built-library hashes still require explicit expected hash; no new pinned local-build hash is fabricated |
| M7b | libdave/libopus ownership and non-Windows hashes | ALREADY RESOLVED | M5.5 `f4ddc06` already kept libdave key ratchets alive until encryptor/decryptor destruction per upstream `dave.h` and required explicit non-Windows libopus hashes; second review requested verification | Re-reviewed `apps/bdiscord-voice-dave/shim.c`, provider docs and install scripts against the upstream ownership rule; no code change required; existing native libdave/libopus tests and interop preserved | Strict native lane 16/16; real libdave/libopus DLL tests and dave-bench/audio-bench `ok=true`; docs reviewed | Linux/macOS not executed; GitHub Actions billing-blocked |
| M8 | Complete runnable music-bot example | CONFIRMED AND FIXED | Example was offline-only with no explicit runnable live path, no config validation, no live/plan subcommand dispatch tests, and only simulator tests | Added explicit `live`/`plan` subcommands with env validation (`DISCORD_BOT_TOKEN`, `DISCORD_APPLICATION_ID`, `DISCORD_GUILD_ID`), `MusicBotConfig.validate`/handler config, bridge-aware live run with periodic `MusicRuntime.pump`, read-only `plan`, integration test through real effectful Client dispatch with stubbed Gateway/REST/voice, corrected arg indexing (`std.os.args` excludes program name), updated README | `blood test examples/music-bot` 6/6; `blood run examples/music-bot` demo/inspect/doctor/try exit 0; `-- live` and `-- plan` without env print missing-token error and exit 2 without connecting | Live Discord connection/voice/audio not performed; demo encoder is not production Opus; production deployments must supply official libopus/libdave |
| M9 | >=10-minute real wall-clock offline soak | CONFIRMED AND FIXED | Simulated deterministic benchmarks and short wall-clock checks did not prove sustained real-clock playback/resource stability | Added `apps/bdiscord-voice-soak` + `scripts/run-soak.ps1/.sh`: 3 guilds with repeat-all synthetic tracks, real Clock/ticks, periodic cancellation-latency and provider handle-cycle probes, per-tick metric aggregation across track resets, RSS/heap sampling, process CPU/working-set sampling by wrapper, cleanup assertions; kept simulated benchmarks separate | `scripts/run-soak.ps1 -Seconds 600`: `ok=true`, elapsed **600,001 ms**, 3 guilds, **90,261** sink pushes (**89,802** sampled guild frames), **0** underruns/overruns, max drift/jitter **12 ms**, frame-buffer high-water **25**, track-queue high-water **9**, 183 tracks started / 180 ended / 0 failed, 120 cancel probes avg **3,268 ns** / max **5,400 ns**, 120 provider cycles / 0 errors, 726 contexts opened/closed/reset, max active 6 / final 0, RSS 4.06 MB -> 5.42 MB peak -> 5.40 MB end, process CPU **5.812 s** (0.968% avg), peak working set 5,419,008 bytes; raw result [soak-0.17.0-m5.6.json](soak-0.17.0-m5.6.json) | Synthetic audio/in-process codec/sink/local provider only; no live Discord voice/media or real audio device |
| M10 | CI untrusted-contribution precautions | CONFIRMED AND FIXED | `pull_request` CI installed native libdave and ran native smoke/provider lanes for untrusted pull requests; no `workflow_dispatch`; manual approval policy not documented | Added `workflow_dispatch`; gated libdave install and native smoke steps with `if: github.event_name != 'pull_request'`; gated `native-providers` job to trusted `push`/`workflow_dispatch`; retained `permissions: contents: read`, pinned action commits, no `pull_request_target`; documented manual maintainer review/dispatch policy in CONTRIBUTING.md; added soak app to check/lint lists | Local workflow review (YAML/grep) and check/lint of all packages; no workflow execution in this environment | GitHub Actions remains billing-blocked/unexecuted; no third-party code was fetched or executed |
| M11 | Full offline verification and performance comparison | CONFIRMED AND FIXED | M5.5 baseline had to be preserved while adding M5.6 tests/fixes; performance and consumer/bot compatibility needed fresh evidence | Ran full check/lint, 856 tests (840 pure + 16 native), strict/negative provider lanes, 83 benchmarks, audio/dave measurement runners, CLI/showcase/commands-tour, music-bot simulator/integration/live/plan-no-env, five independent consumers and 76-test bot against a current-tree snapshot; compared 83 benchmark medians against M5.5 `f4ddc06` | Full suite `picked=856 executed=856 passed=856 failed=0 skipped=0 refused=0`; pure 840/840; strict native 16/16; injected missing libopus failed 8/8; 83/83 benchmarks preserved with allocations unchanged; vs M5.5 median delta **-0.10%** (43 faster/40 slower; host variance, no improvement claim); consumers core 1/1, voice 1/1, DAVE 2/2, audio 1/1, music 1/1, bot 76/76; CLI/showcase/commands-tour/music-bot checks passed | No live Discord, Linux/macOS or GitHub Actions execution; benchmark host variance visible; no improvement claimed |
| M12 | Unrelated third-party code execution pause | DEFERRED WITH JUSTIFICATION | Unrelated third-party changes must not be fetched, executed, merged or tested | No third-party code was fetched, executed, merged or tested; CI policy now prevents untrusted pull-request native-provider execution and documents manual approval | Repository/workflow review and local verification only | Third-party verification remains intentionally paused pending explicit authorization |
| M13 | Live Discord, Linux/macOS and GitHub Actions verification | BLOCKED | Live Discord operations/voice/audio transmission, Linux/macOS hosts and GitHub Actions execution are outside this checkpoint's allowed offline scope; GitHub Actions remains billing-blocked | Offline Windows x86-64 verification, real local official libdave/libopus/FFmpeg tests, localhost UDP interop and real wall-clock soak performed instead; workflows reviewed locally | Verification tables above; no live/remote claim made | Requires separate authorization/environment; no live Discord operation, Linux/macOS execution or GitHub Actions run is claimed |

**M5.6 verification summary (Windows x86-64, Blood 0.0.26):**

| Check | Result |
| --- | --- |
| `blood check` all core/voice/provider/interop/soak/benchmark/CLI/hello/examples set | `ok: check` |
| `blood lint` same set | `0 lint findings` |
| All tests including strict native providers | `picked=856 executed=856 passed=856 failed=0 skipped=0 refused=0` (841 prior preserved + 15 M5.6: 9 voice/audio/music + 5 libopus + 1 music-bot integration) |
| Pure/offline lane (`--skip-tag native`) | `840/840` passed |
| Strict native lane (`--tag native` / `scripts/test-native-providers.ps1`) | `16/16` passed; injected missing libopus path failed loudly (`exit 1`, 8 failures) |
| Core benchmarks | **57/57** preserved; allocations unchanged |
| Voice/DAVE/audio/music pure benchmarks | **26/26** preserved; allocations unchanged (total **83**) |
| Performance vs M5.5 `f4ddc06` | 83/83 common benchmarks; median delta **-0.10%** in the recorded run (43 faster/40 slower; host variance visible; no improvement claimed); allocations unchanged on all 83 |
| Native audio/music measurement runner | `ok=true`, libopus + FFmpeg available, music queue/player/multi-guild/stress cleanup true |
| Native libdave measurement runner | `ok=true`, 181 sessions created/destroyed, 0 active, 1165 native logs discarded |
| Real wall-clock soak | `scripts/run-soak.ps1 -Seconds 600`: `ok=true`, elapsed **600,001 ms**, 3 guilds, 90,261 sink pushes / 89,802 sampled guild frames, **0** underruns/overruns, max drift/jitter 12 ms, frame-buffer high-water 25, track-queue high-water 9, 183 tracks started/180 ended/0 failed, 120 cancel probes avg 3,268 ns/max 5,400 ns, 120 provider cycles/0 errors, 726 contexts opened/closed/reset, max active 6/final 0, RSS 4.06 MB -> 5.42 MB peak -> 5.40 MB end, process CPU 5.812 s (0.968% avg), peak working set 5,419,008 bytes; raw [soak-0.17.0-m5.6.json](soak-0.17.0-m5.6.json) |
| Independent consumers / standalone bot against current-tree snapshot | core 1/1 (6 deps), voice 1/1 (7), DAVE 2/2 (8, `allow_ffi`), audio 1/1 (9, `allow_ffi`), music 1/1 (7), 76-test bot **76/76** (6); all lock/check/lint/test passed; core/audio/bot builds passed; core run exits 2 without token |
| CLI/showcase/commands-tour/music-bot | CLI `bdiscord 0.16.0`; showcase demo exit 0; commands-tour exit 0; music-bot demo/inspect/doctor/try exit 0; `live`/`plan` without env exit 2; music-bot tests 6/6 |
| Live Discord voice/audio, Linux/macOS, GitHub Actions execution | Not performed/claimed; GitHub Actions billing restriction unresolved; live Discord execution blocked by scope |

## 0.17.0 M5.5 independent M4/M5 review reconciliation (Windows x86-64, Blood 0.0.26)

Commit `f4ddc06` reconciles the independent M4/M5 review findings against the M4.1/M5 checkpoint `7d8a970` without discarding prior work. Each finding was independently verified before correction. No authenticated Discord operation, live voice/audio transmission/reception, user audio, public push/merge/release/tag, account/billing/security-setting change or unrelated repository modification was performed. The pre-existing local snapshot tag `v0.17.0-m5-ci` remains at `7d8a970`; no new tag was created.

| Finding | Original concern | Verified status | Root cause | Correction | Regression test / verification | Commit | Remaining limitation |
| --- | --- | --- | --- | --- | --- | --- | --- |
| F1 | DAVE transitions/control frames during playback | CONFIRMED AND FIXED | `handle_binary_frame` unconditionally set `audio_ready=false` on every DAVE binary control frame; players failed permanently on transient `DAVEUnavailable` during transitions | Removed the readiness reset; DAVE binary frames preserve audio/playback readiness; players retain queued frames and retry on `DAVEUnavailable`/`NotReady`/`TransportUnavailable`; manager leave/move/replacement and `MusicRuntime` clear Speaking best-effort | `M4 speaking ordering DAVE transition recovery binary control frames and cleanup`; existing M4/M5 media/player tests | `f4ddc06` | No live Discord DAVE transition observed; offline MockDave/real libdave local tests only |
| F2 | Speaking/media ordering | CONFIRMED AND FIXED | `send_audio_frame_at_with_dave` queued Speaking opcode 5 but UDP send occurred before `pump_session` flushed outbound; players lacked Speaking false cleanup on completion/cancel/failure/leave/move/replacement | Added `set_speaking_at` that queues and flushes immediately, called before DAVE/UDP send with post-flush readiness re-check; player completion/failure/cancel, manager leave/move, `MusicRuntime` controls and reconnect/session-replacement paths send `speaking:0` best-effort | `M4 speaking ordering DAVE transition recovery binary control frames and cleanup`; updated `M4 media send with opt-in encrypts DAVE and transport then delivers to fake UDP` | `f4ddc06` | Standalone `AudioPlayer.pause/stop` have no manager parameter; manager-backed controls use `MusicRuntime`/`set_speaking_at` |
| F3 | Long-duration/memory budgets | CONFIRMED AND FIXED | Ogg/Opus-frames sources allowed up to 100,000 frames with no aggregate retained-byte/sample budget; queue had no aggregate source byte budget; streaming Ogg packet reassembly was unbounded | Added explicit in-memory byte/frame/sample budgets (`MAX_IN_MEMORY_AUDIO_BYTES`, `MAX_IN_MEMORY_OPUS_FRAMES`, `MAX_IN_MEMORY_OPUS_SAMPLES`), `parse_ogg_opus_limited`, source validation, queue-level `source_limit`/`max_queue_source_bytes` across current/upcoming/history, atomic enqueue checks and streaming packet cap | `M4 Ogg Opus strict BOS EOS continuation granule trimming and source budgets`; `M5 queue and player enforce aggregate source byte budgets atomically`; streaming budget test | `f4ddc06` | Whole-in-memory sources remain whole-in-memory within explicit budgets; local WAV/Ogg files stream incrementally |
| F4 | Ogg Opus accuracy | CONFIRMED AND FIXED | Parser ignored EOS granule position/final trimming, only loosely checked BOS/EOS/continuation and subtracted pre-skip from duration instead of trimming frames | Strict BOS/EOS/sequence/continuation/header-page validation; EOS granule required and validated; pre-skip and final granule trim the effective frame range/sample counts in both in-memory and streaming file parsers; multi-page continuation tested | `M4 Ogg Opus strict BOS EOS continuation granule trimming and source budgets`; `M4.1 streaming Ogg file trims pre-skip and rejects missing EOS plus playback failure recovery`; existing Ogg fixtures updated with granule positions | `f4ddc06` | Boundary Opus packets are trimmed at scheduling/sample-count level; byte-level re-encoding of a partially trimmed packet is not performed (no decoder in pure path) |
| F5 | Session key lifecycle | CONFIRMED AND FIXED | `Session.secret_key`/`secret_key_len` duplicated `MediaTransport.key` and were never read; `cleanup_resources` did not wipe `MediaTransport`; local `key_bytes` was not zeroed | Removed duplicate session key fields; added `wipe_session_media` used by cleanup/reset/description replacement; zero local `key_bytes` after `MediaTransport.new`; strengthened wipe test to prove zero-key sealing after wipe | `M4 media transport validates mode key frame and wipes state`; existing leave/shutdown/multi-guild cleanup tests | `f4ddc06` | Host process memory remains trusted; no live session key rotation observed |
| F6 | Official encryption providers/docs | CONFIRMED AND FIXED | Docs claimed "no custom cryptography" while `media.blood` implements HChaCha20/XChaCha20 composition over `std.crypto`; libdave shim destroyed key ratchets immediately although `dave.h` says set/transition do not take ownership; decryptor ratchet was destroyed before decrypt | Corrected THREAT-MODEL/VOICE/MUSIC wording to disclose the unaudited local HChaCha20 composition; shim now keeps encryptor ratchet alive until encryptor destroy and decryptor ratchet alive through decrypt/destroy; session reset/destroy clean both; added header comment documenting upstream ownership | `libdave provider verifies...`; `official libdave interoperability...`; all 12 strict native tests passed; existing XChaCha known-answer test | `f4ddc06` | Blood `std.crypto` and the local HChaCha20 composition remain unaudited; no live Discord encrypted media |
| F7 | libopus installation/provenance | CONFIRMED AND FIXED | Shell installer trap deleted build directory before `--build` output could be copied/exported; only Windows x64 had a pinned library hash; no provenance record | Shell installer now copies the built platform library into destination before temp cleanup, reports actual SHA-256, requires explicit `--expected-sha256` for prebuilt non-Windows libraries (no fabricated hashes), supports `--lib/--dll`; PowerShell adds `-ExpectedSha256`; both write `libopus-provenance.txt`; provider still fails closed without explicit non-Windows hash | `libopus provider fails closed for missing unverified and malformed configuration`; native libopus tests; audio bench `ok=true` | `f4ddc06` | Non-Windows built-library hash depends on toolchain and must be explicitly supplied to `LibOpusConfig`; Linux/macOS not executed here |
| F8 | Honest native test reporting | CONFIRMED AND FIXED | Real-provider tests returned early and passed when providers were missing; CI had no strict native lane; Node fixture had no timeout | Tagged real-provider tests `@tag("native")`; missing providers now fail clearly via assertions; added pure fail-closed tests for missing/unverified config; added `scripts/test-native-providers.ps1/.sh` and Linux CI job; CI pure lane uses `--skip-tag native`; Node fixture has Blood timeout and JS watchdog | Strict lane: 12/12 passed with providers; injected missing libopus path made strict lane exit 1 with 5 clear failures; pure lane 829/829; total 841/841 | `f4ddc06` | GitHub Actions remains blocked by existing billing restriction; strict Linux job is configured but not executed here |
| F9 | Follow-up correctness/resource items | CONFIRMED AND FIXED | `MediaPrerequisites` defaults `playback_ready=true`/`media_transport_enabled=true` were not fail-closed; `frames_dropped`/`frames_skipped` never updated; libopus shim shared one global encoder/decoder across layers; playback failure recovery/cancellation/native cleanup needed explicit checks | Changed prerequisite defaults to false; defined/updated `frames_dropped` (sink/send rejection) and `frames_skipped` (stop/cancel/reload/volume discard); libopus shim now owns bounded isolated per-layer encoder/decoder contexts closed before release; FFmpeg cancellable capture limit/local-path checks verified; added streaming failure reload and Ogg trim tests | `M4 media prerequisites fail closed by default and require explicit opt-in`; `M4 AudioPlayer handles backpressure sink failure...`; `M4.1 streaming Ogg file trims... playback failure recovery`; libopus repeated-layer test; FFmpeg tests | `f4ddc06` | No live audio output/device sink; FFmpeg remains an external process |
| F10 | Review reconciliation table | CONFIRMED AND FIXED | Prior checkpoint lacked a per-finding reconciliation with status/root cause/correction/test/commit/limitation | Added this reconciliation table and updated COMPATIBILITY/THREAT-MODEL/VOICE/MUSIC docs; final checkpoint report includes the same table | This section and final report | `f4ddc06` (+ docs commit) | Documentation/offline verification only; no live claims |

**M5.5 verification summary (Windows x86-64, Blood 0.0.26):**

| Check | Result |
| --- | --- |
| `blood check` all core/voice/provider/interop/benchmark/CLI/hello/examples set | `ok: check` |
| `blood lint` same set | `0 lint findings` |
| All tests including strict native providers | `picked=841 executed=841 passed=841 failed=0 skipped=0 refused=0` (834 prior preserved + 7 review regressions) |
| Pure/offline lane (`--skip-tag native`) | `829/829` passed |
| Strict native lane (`--tag native` / `scripts/test-native-providers.ps1`) | `12/12` passed; injected missing libopus failed loudly (`exit 1`, 5 failures) |
| Core benchmarks | **57/57** preserved (`apps/bdiscord-bench`, `apps/bdiscord-bench-effect`, `apps/bdiscord-bench-scheduler`) |
| Voice/DAVE/audio/music pure benchmarks | **26/26** preserved (total **83**) |
| Native audio/music measurement runner | `ok=true`, libopus + FFmpeg available, music queue/player/multi-guild/stress cleanup true |
| Independent consumers / standalone bot against current-tree snapshot | core 1/1 (6 deps), voice 1/1 (7), DAVE 2/2 (8, `allow_ffi`), audio 1/1 (9, `allow_ffi`), music 1/1 (7), 76-test bot **76/76** (6); all `pkg lock`/check/lint/test passed |
| Live Discord voice/audio, Linux/macOS, GitHub Actions execution | Not performed/claimed; GitHub Actions billing restriction unresolved |

## 0.17.0 M4.1 + M5 offline music/audio checkpoint (Windows x86-64, Blood 0.0.26)

M4.1 verifies the complete offline audio pipeline using the maintained official libdave v1.3.0 and libopus 1.6.1 providers plus real localhost UDP, adds bounded streaming playback and a cancellable FFmpeg path. M5 adds the bounded music queue, player, manager, policy and runtime, the independently compiling `examples/music-bot` (17 derived/effectful commands, Components V2 panel, policy/safety, simulator) and music benchmarks/stress measurements. No authenticated Discord operation, live voice connection, real Discord audio transmission/reception, user audio, publication, push, release tag or Linux/macOS execution was performed. All 811 prior tests and 79 prior pure benchmarks are preserved.

| Check | Result |
| --- | --- |
| `blood check` core/voice/voice-dave/voice-opus/voice-ffmpeg/voice-interop/voice benchmarks/audio bench/CLI/hello/core benchmarks/four voice examples/music-bot | `ok: check` |
| `blood lint` same set | `0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-voice apps/bdiscord-voice-dave apps/bdiscord-voice-opus apps/bdiscord-voice-ffmpeg apps/bdiscord-voice-interop examples/voice-commands examples/voice-recovery examples/voice-runtime examples/voice-audio examples/music-bot` | `picked=834 executed=834 passed=834 failed=0 skipped=0 refused=0` (811 preserved + 23 new: 3 M4.1 streaming + 2 real-provider localhost UDP interop + 11 M5 core/policy/runtime + 2 M5 stress + 5 music-bot example tests) |
| Existing core benchmarks | **57/57** preserved, exit 0 |
| Voice/DAVE/audio/music pure benchmarks | **26/26** (22 preserved + 4 music queue/policy/snapshot), total **83** pure benchmarks; medians in [PERFORMANCE.md](PERFORMANCE.md) |
| M4.1 real-provider full pipeline | `apps/bdiscord-voice-interop` 2/2: PCM → official libopus encode → two real official libdave sessions → AES-256-GCM/XChaCha20 RTP transport encryption → real localhost UDP socket → open/decrypt → libdave decrypt → libopus decode, both encryption modes and RTP sequence/timestamp rollover; 0 active native sessions/UDP sockets after cleanup |
| M4.1 bounded streaming | Streaming WAV file, synthetic and Ogg file sources; bounded queue/refill, variable-duration scheduling, seek, pause/resume/cancel, wall-clock loop; 60 s local WAV (11.52 MB) streamed with bounded heap/RSS; FFmpeg local-path-only protocol whitelist, safe args, bounded output/timeout and cancellable process cleanup |
| M5 music core | 69/69 `bdiscord_voice` tests including queue ordering/limits/insert/remove/move/pagination/stable ids, seeded shuffle/history/previous/repeat rotation, player controls/events/failures/seek/volume/WAV/Ogg, manager multi-guild/limits/diagnostics, policy authorization/DJ/cooldown/limits/confirmation/stale generation, runtime join/play/pump/shutdown, reconnect pause/resume, session replacement, duplicate controls/max failure circuit, 20 repeated cleanup cycles and bounded queue/player stress |
| M5 music-bot example | `blood test --engine native examples/music-bot` 5/5; `blood run examples/music-bot` prints all 20 scenarios true (`media_frames=8`, `udp_packets=9`, `active_udp=0`, `active_voice=0`); simulator supports `inspect`/`doctor`/`try` via `simulator_exec_words` |
| Native audio/music measurement runner | `apps/bdiscord-voice-audio-bench` `ok=true`: official libopus 1.6.1 + FFmpeg 9.0.1 measurements plus 1000 music queue ops (302.6 µs), 100 music player frames (2.34 ms), 4×25 multi-guild music frames, 50 repeated create/play/stop/destroy cycles, all cleanup checks true; timings in [PERFORMANCE.md](PERFORMANCE.md) |
| Independent consumers / standalone bot | Against local snapshot `v0.17.0-m5-ci`: core-only (6 deps, 1/1, run exits 2 without token), optional voice (7 deps, 1/1, `voice-consumer-ok=true`), optional DAVE (8 deps, `allow_ffi`, 2/2, `dave-consumer-ok=true ... active=0 native_logs_discarded=7`), optional audio (9 deps, `allow_ffi`, 1/1, `audio-consumer-ok=true ...`), new music consumer (7 deps, 1/1, `music-consumer-ok=true queue=2 policy=true snapshot=true`), and the standalone 76-test bot (6 deps, check/lint 0, **76/76** native tests, build ok); all lock/check/lint/test/build pass |
| Live voice/audio | Not performed/claimed; media transmission remains opt-in (`media_transport_enabled=false` default); no audio receive/recording; no authenticated Discord ops |
| Linux/macOS | Not performed in this environment; GitHub Actions remains blocked by the existing billing restriction |

**M4.1 + M5 scope delivered:** complete offline real-provider pipeline test package (`apps/bdiscord-voice-interop`); bounded streaming source/player and FFmpeg safe/cancellable path; `MusicTrack`/`MusicQueue`/`MusicPlayer`/`MusicPlayerConfig`/`PlaybackSnapshot`/`RepeatMode`/`PlayerEvent`/`PlayerError`/`PlayerManager`/`MusicPolicy`/`MusicRuntime`; `examples/music-bot` with 17 derived/effectful commands, Components V2 control panel, configurable policy/safety/DJ/cooldown/limits/confirmation/stale-generation checks, extensible catalog and independent simulator; 4 music benchmarks and audio-bench music stress. Genuine bugs found by stress/verification and fixed: streaming WAV per-frame O(n²) copy, synthetic ended flag, Ogg requeue loop, encoder error masking, missing streaming completion check, engine guild binding, `MusicQueue.previous` exceeding the queue limit, and interaction `member_data` parsing for live DJ-role checks.

## 0.17.0 M4 offline audio/media checkpoint (Windows x86-64, Blood 0.0.26)

M4 builds on the M3 follow-up shim/provider media crypto and adds offline media transport, audio pipeline/player, optional official libopus/FFmpeg integrations, examples and benchmarks. No authenticated Discord operation, live voice connection, real Discord audio transmission/reception, user audio, encrypted Discord media fixture or Linux/macOS execution was performed. All 783 prior tests and 73 prior pure benchmarks are preserved.

| Check | Result |
| --- | --- |
| `blood check` core/voice/voice-dave/voice-opus/voice-ffmpeg/voice benchmarks/audio bench/CLI/hello/core benchmarks/four voice examples | `ok: check` |
| `blood lint` same set | `0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-voice apps/bdiscord-voice-dave apps/bdiscord-voice-opus apps/bdiscord-voice-ffmpeg examples/voice-commands examples/voice-recovery examples/voice-runtime examples/voice-audio` | `picked=811 executed=811 passed=811 failed=0 skipped=0 refused=0` (783 preserved + 28 new: 20 voice/media/audio + 1 official libdave interop + 4 libopus + 2 FFmpeg + 1 example) |
| Existing core benchmarks | **57/57** preserved, exit 0 (unchanged) |
| Voice/DAVE/audio pure benchmarks | **22/22** (16 preserved + 6 M4), total **79** pure benchmarks; medians in [PERFORMANCE.md](PERFORMANCE.md) |
| Official libdave interoperability | Offline MLS group established between two real official v1.3.0 DLL sessions using upstream-style external-sender fixture; bidirectional Opus frame encrypt/decrypt passed; 0 active sessions after cleanup (`bdiscord_voice_dave` 6/6) |
| Official libopus 1.6.1 provider | Verified Windows x64 DLL SHA-256 `00fdbcf1...b4be`; real encode/decode/volume/WAV/player/partial-frame/error/cleanup tests passed (4/4); missing/wrong-hash/unsupported-platform fail closed |
| Optional FFmpeg bridge | FFmpeg 9.0.1 local CLI decoded a synthetic temp WAV to 48 kHz stereo PCM16 WAV; missing program/invalid config/missing input/too-small cap fail closed (2/2) |
| Native audio measurement runner | `apps/bdiscord-voice-audio-bench` `ok=true`: 200 encodes, 200 decodes, 20 WAV-to-track, 1000-frame continuous playback (0 underruns/overruns/drift), 100 cancellations, 100 lifecycles, 4×100 multi-guild frames, 3 FFmpeg decodes; timings in [PERFORMANCE.md](PERFORMANCE.md) |
| Voice-audio example | `blood test examples/voice-audio` 1/1; `blood run examples/voice-audio` prints all 8 scenarios true (`local_wav`, `opus_source`, `start_stop`, `volume`, `cancellation`, `missing_dependency`, `invalid_audio`, `fake_voice_transport`) |
| M3 follow-up | Direct Blood-native libdave FFI investigation documented; minimal C shim retained as isolated boundary; shim/provider extended with official frame crypto; no custom crypto/fallback |
| Standalone bot | Actual 76-test bot copy verified in isolated directory against local snapshot tag `v0.17.0-m4-ci`: `pkg lock` 6 verified deps, check ok, lint 0 findings, **76/76** native tests, build ok |
| Independent consumers | Fresh packages against local snapshot `v0.17.0-m4-ci`: core-only (6 verified deps, 1/1 test, run exits 2 without token), optional voice (7 verified deps, 1/1, no FFI), optional DAVE (8 verified deps, `allow_ffi`, 2/2, real DLL run ok), optional audio (9 verified deps, `allow_ffi`, 1/1, real libopus WAV playback + pre-encoded Opus + FFmpeg missing fail-closed run ok); all lock/check/lint/build pass |
| Live voice/audio | Not performed/claimed; media transmission disabled by default (`media_transport_enabled=false`); no audio receive/reception/recording; no authenticated Discord ops |

**M4 scope delivered:** pure-Blood `media.blood` RTP/transport crypto; `audio_source.blood`/`audio_player.blood` sources/parsers/encoder seam/player/metrics; `VoiceManager` media integration/readiness/opt-in send path/cleanup; optional `bdiscord_voice_opus` official libopus provider and `bdiscord_voice_ffmpeg` CLI bridge; `examples/voice-audio`; 6 pure audio/media benchmarks; native audio measurement runner; libopus install scripts/pinned hashes/license; docs/CI updates. **M5 remains unimplemented** (no queues/shuffle/repeat/full music controls).

## 0.17.0 M1–M3 voice lifecycle/transport/DAVE checkpoint (Windows x86-64, Blood 0.0.26)

Branch `develop/0.17.0` from verified baseline `f5b42071`; M1/M2 plus M2 follow-up and M3 official libdave integration. See [VOICE.md](VOICE.md) for architecture, API, opcode matrix, installation/licensing and limitations. No authenticated Discord operation, live voice connection, real audio transmission/reception/recording, encrypted interoperability or M4 playback was performed. The M1–M2 historical record remains below.

| Check | Result |
| --- | --- |
| `blood check` core/voice/voice-dave/both voice benchmark packages/CLI/hello/three voice examples | `ok: check` |
| `blood lint` same set | `0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-voice apps/bdiscord-voice-dave examples/voice-commands examples/voice-recovery examples/voice-runtime` | `picked=783 executed=783 passed=783 failed=0 skipped=0 refused=0` (all 767 M2 tests preserved + 5 M2 follow-up voice tests + 4 M3 mock/runtime voice tests + 5 real libdave provider tests + 2 effectful voice-runtime example tests) |
| Existing benchmarks | **57/57** preserved, exit 0 |
| Voice/DAVE pure benchmarks | **16/16** (11 M2 preserved + 5 M3 framing/readiness/diagnostics/provider-info/unavailable-path), exit 0; medians in [VOICE.md](VOICE.md) and [PERFORMANCE.md](PERFORMANCE.md) |
| Native libdave integration | Official v1.3.0 Windows DLL SHA-256 verified; 5 real-provider tests passed (init/shutdown, key package, cancellation, fail-closed missing/wrong-hash/incompatible library, guild isolation, repeated cycles, media fail-closed probe, VoiceManager integration/recovery/cleanup) |
| Native measurement runner | `apps/bdiscord-voice-dave-bench` `ok=true`: 181 sessions created/destroyed, 0 active, 1,165 native logs discarded, no raw native logs, single-threaded; timings in [VOICE.md](VOICE.md) and [PERFORMANCE.md](PERFORMANCE.md) |
| M2 follow-up socket tests | Real local UDP socket IP Discovery and real local loopback WebSocket text/binary/close tests passed (separate from fake-seam tests); resume preserves UDP socket and Select Protocol |
| Effectful runtime integration | `examples/voice-runtime` 2/2 tests and executable summary `accepted=2 processed=2 active=0`, `after_cancel=disconnected`, `media_ready=false dave_ready=false`; bounded per-guild/global queue, cancellation and deadline tests pass |
| Standalone bot | Actual private 76-test bot (`feature/m7a-0.16.0`, HEAD `7a1940c`, pinned `v0.16.0-preview`) verified in isolated copy against a local snapshot: `pkg lock` 6 verified deps, check ok, lint 0 findings, **76/76** native tests, build ok; original repository with untracked artifacts untouched |
| Independent core-only consumer | Fresh consumer depending only on `bdiscord`: no voice/DAVE/native dependency; lock/check/lint/test/build pass (details below) |
| Independent optional voice consumer | Fresh consumer depending on `bdiscord_voice`: lock/check/lint/test/build/run pass; no libdave/FFI dependency (details below) |
| Independent optional DAVE consumer | Fresh consumer depending on `bdiscord_voice_dave`: verified native library install, `allow_ffi` grant, lock/check/lint/test/build/run pass; missing/wrong library fails closed (details below) |
| Official interoperability | **Not performed/claimed:** no official external-sender fixture group, encrypted media roundtrip or live DAVE key exchange. Real native tests exercise official session/key-package/error/fail-closed paths only; passthrough was not used as proof of encrypted interoperability |
| Live voice/DAVE | Not performed; `audio_ready`/`media_ready` remain false and `send_audio` always refuses |
| Linux/macOS | Not performed in this environment; GitHub Actions remains billing-blocked. Install scripts and pinned hashes are provided for those platforms |

**M2 follow-up fixes delivered:** fixed resume to keep the UDP socket and Select Protocol; added bounded typed `VoiceCommandRuntime` (per-guild cap 8, global cap 64, batch 8, pre-enqueue cancellation checks, deadline expiry, typed Cancel dropping pending guild work) and `examples/voice-runtime` proving effectful `AppHandlers` → real `VoiceManager`; added real local UDP/WebSocket adapter tests.

**M3 scope delivered:** optional `bdiscord_voice_dave` package with C ABI shim dynamically loading verified official libdave v1.3.0; `DaveProvider` seam and `DaveProvider.Unavailable` fail-closed default; `VoiceManager` `_with_dave` methods and DAVE opcodes 21–31 handling including client 23/31 and server 21/22/24/25/27/29/30; per-guild provider session ownership, cancellation-aware init, deterministic cleanup, redacted errors/diagnostics, discard-only native log sink; installation scripts with archive+library SHA-256 verification and license extraction; native measurement runner and docs.

**M3 limitations:** no transport media encryption/RTP send path, no Opus/FFmpeg/audio playback, no audio transmission/reception, no official encrypted interoperability fixture test, no live Discord voice/DAVE, no Linux/macOS execution in this environment; `dave_ready` is provider readiness only and media stays blocked.

**Independent consumer verification (fresh packages pinned to local snapshot tag `v0.17.0-m3-ci`, Windows x86-64):**

- **Core-only consumer:** depends only on `bdiscord` (plus Blood `http`); `pkg lock` reports 6 verified dependencies (`bdiscord`, `html`, `http`, `schedule`, `tls`, `tls.io`) with no `bdiscord_voice`, `bdiscord_voice_dave`, FFI or native entries; `check` ok, `lint` 0 findings, 1/1 native test, build ok; running the built executable without a token prints `Set DISCORD_BOT_TOKEN` and exits 2.
- **Optional voice consumer:** depends on `bdiscord_voice`; `pkg lock` reports 7 verified dependencies (core plus `bdiscord_voice`), zero `bdiscord_voice_dave`/FFI entries; `check` ok, `lint` 0 findings, 1/1 native test, build ok; run prints `voice-consumer-ok=true ...` and exits 0. The manifest documents the transitive `bdiscord` grant pattern.
- **Optional DAVE consumer:** depends on `bdiscord_voice_dave` (and `bdiscord_voice` for the provider interface) with `allow_ffi: true`, root `ffi: Ffi { symbols: ["bdave_*"] }`, and the official v1.3.0 Windows DLL copied to its own `vendor/` directory (SHA-256 `1764d01a...602e`); `pkg lock` reports 8 verified dependencies with `bdiscord_voice_dave: ffi (1 c_source, 0 libs)` and `allow_ffi: true`; `check` ok, `lint` 0 findings, 2/2 native tests (verified library/session/key-package/media-fail-closed/cleanup plus missing-library and wrong-hash fail-closed paths), build ok; run prints `dave-consumer-ok=true available=true integrity=true protocol=1 active=0 native_logs_discarded=7` and exits 0.

## 0.17.0 M1–M2 voice lifecycle/transport checkpoint (Windows x86-64, Blood 0.0.26)

Branch `develop/0.17.0` from verified baseline `f5b42071`; M1 (optional voice connection lifecycle) and M2 (voice transport/session management) offline implementation. See [VOICE.md](VOICE.md) for architecture, API, M3/M4 boundaries and limitations. No DAVE implementation, audio playback, authenticated Discord operation or live voice connection was performed.

| Check | Result |
| --- | --- |
| `blood check` core/voice/voice-bench/CLI/hello + voice examples | `ok: check` |
| `blood lint` same set | `0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-voice examples/voice-commands examples/voice-recovery` | `picked=767 executed=767 passed=767 failed=0 skipped=0 refused=0` (736 baseline tests preserved + 4 Gateway bridge + 24 voice + 2 voice-command + 1 voice-recovery) |
| Existing benchmarks | **57/57** preserved; `blood bench apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler --samples 5 --min-ms 50 --json` exit 0 |
| New voice benchmarks | **11/11**; `blood bench apps/bdiscord-voice-bench --samples 10 --min-ms 200 --json` exit 0; medians recorded in [VOICE.md](VOICE.md) and [PERFORMANCE.md](PERFORMANCE.md) |
| Voice examples | `examples/voice-commands` 2/2 tests; `examples/voice-recovery` 1/1 test and offline executable prints `ok=true` summary; both check/lint/build/run offline |
| Stress/resource cleanup | 200-cycle package stress test and 100-cycle recovery example; active sessions/open WS/open UDP/unfinished frames all 0; fake transport/UDP active counts 0; 100-cycle example reported RSS ~4.07 MB -> 4.76 MB, heap ~1.16 MB, single-threaded (no voice threads) |
| Independent basic consumer | Fresh consumer depending only on `bdiscord`: lock/check/lint/1 test/build pass; run exits 2 without token; no voice dependency/native library |
| Independent optional voice consumer | Fresh consumer depending on `bdiscord_voice`: lock/check/lint/1 test/build/run pass (`voice-consumer-ok=true`); transitive `bdiscord` grant documented |
| Standalone bot | Available older private copy: check/lint/67 bot-owned tests/build pass against a snapshot of this tree; the separate 76-test bot branch referenced by 0.16 was not present in this workspace and was not re-executed |
| CLI/showcase | Builds pass; `bdiscord --version` reports `0.16.0`; `showcase --demo` exit 0 |
| Linux/macOS offline | Not performed: no Linux/macOS host, WSL or Docker; GitHub Actions remains blocked by the existing billing restriction |
| Live voice/DAVE | Not performed; media remains blocked until M3 DAVE and M4 audio/transport-encryption prerequisites are implemented |

**M1–M2 scope delivered:** optional `bdiscord_voice` package; `VoiceManager`/per-guild connection lifecycle with validation, timeouts, cancellation, multi-guild isolation, cleanup and diagnostics; additive core `GatewayBridge`/bridge-aware run entry points; injectable `VoiceTransport`/`VoiceUdp` seams with live `http.WsConn`/`std.sys.Net` layers; voice WebSocket handshake, heartbeats/ACK/sequence tracking, resume, bounded backoff/reconnect, close-code handling, endpoint changes, once-only Select Protocol, IP Discovery, Speaking state, bounded outbound queue and DAVE/media fail-closed boundary; derived-command and recovery examples; 11 voice benchmarks.

## 0.16.0 M7-A/M7-B release-candidate checkpoint (Windows x86-64, Blood 0.0.26)

Branch `develop/0.16.0` from M6 `fec450e`; M7-A/M7-B commits include REST path consistency, command-permission/CI/badge reconciliation, release notes/live plan/harness, live harness fixes, private deferred acknowledgement support, and standalone bot runtime dispatch/privacy fixes. Full notes: [release-notes-0.16.0-preview.md](release-notes-0.16.0-preview.md), [LIVE-VERIFICATION-0.16.0.md](LIVE-VERIFICATION-0.16.0.md), [PLATFORM-SUPPORT.md](PLATFORM-SUPPORT.md). M7-B focused live verification was executed on 2026-12-29; live defects were fixed and re-verified offline, followed by a final focused guided retest against corrected candidate `e5cabf5` (supervised counters/latency captured for runtime-status, public/private echo and cooldown; remaining interactive steps confirmed in the earlier guided attempt). The release was subsequently published as `v0.16.0-preview`; no v0.17.0 work is included.

| Check | Result |
| --- | --- |
| `blood check` SDK/CLI/showcase/benchmarks/tours and all eight `examples/m52-*` | `ok: check` |
| `blood lint` same set | `0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=736 executed=736 passed=736 failed=0 skipped=0 refused=0` (all 729 M7-A tests preserved + 7 M7-B privacy/reply regressions) |
| Benchmarks | **57** preserved; baseline `docs/performance-baseline-0.16.0-m6.json`; repeated timing/concurrency checks pass |
| Eight M5.2 examples | All check/lint/build/run offline; `m52-help` test passes |
| CLI/showcase/simulator | Built; `bdiscord 0.16.0`; `showcase --demo` exit 0; `try`/`inspect`/`doctor` verified |
| Standalone bot | Its own development branch: **76/76** bot-owned tests (67 preserved + 6 M7-A + 3 M7-B), check ok, lint 0, build ok; pinned to corrected candidate tag |
| Independent consumer | **9/9** tests, check ok, lint 0, build/run ok; pinned to corrected candidate tag |
| Exhaustive `AckStrategy` consumer | Compiles/runs `compat-ok` against both M7-A baseline and corrected candidate; `AckStrategy` unchanged |
| Release archives | Source zip/tar.gz and Windows zip rebuilt from corrected candidate; fresh extraction check/lint/tests/builds/executable versions/simulator/checksums verified; standalone bot excluded |
| Linux x86-64 offline | Not performed: no WSL, Docker, bash/sh, QEMU or Multipass; GitHub Actions billing restriction unresolved |
| Live verification | M7-B executed: 30-minute stability, 30 announcements, RESUME, REST pool/latency, synthetic warning/audit persistence, restart recovery and cleanup verified; live defects fixed; final focused guided retest against `e5cabf5` verified runtime-status, echo public/private/cooldown, admin panel, confirm/cancel and panel feedback (supervised counters/latency captured for runtime-status/echo/cooldown; remaining steps skipped in supervised retest) |

**M7-A/M7-B scope delivered:** REST path validation preserves legitimate encoded query parameters while still rejecting encoded path traversal; command-permission/OAuth2 wording reconciled; standalone bot upgraded with derived commands, typed options, read-only planning, collectors/confirmation/session, cache/typed events, top-level V2, offline inspect/doctor/help and fixed runtime dispatch; private deferred replies supported without changing the `AckStrategy` enum; local source/Windows archives and SHA-256 checksums rebuilt and verified; detailed live verification record and limitations documented.

## 0.16.0 M6 release-candidate hardening checkpoint (Windows x86-64, Blood 0.0.26)

Branch `develop/0.16.0` from M5.2 checkpoint `d799955`; M6 code/test commits `cfeca32`, `f5e70ab`, `95ecc0e`, `983adf0` and docs commit `6e572e2`. Full notes: [THREAT-MODEL.md](THREAT-MODEL.md), [PLATFORM-SUPPORT.md](PLATFORM-SUPPORT.md), [SECURITY.md](../SECURITY.md) and the internal milestone records. No authenticated Discord operations, publication, pushes, release tags, billing/account changes, repository security-setting changes or upstream compiler changes were performed; M7 has not started.

| Check | Result |
| --- | --- |
| `blood check` SDK/CLI/hello/bench packages + `examples/commands-tour` + all eight `examples/m52-*` | `ok: check` |
| `blood lint` same packages/examples | `0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=727 executed=727 passed=727 failed=0 skipped=0 refused=0` (718 M5.2 baseline preserved + 9 M6 tests) |
| Benchmarks | **57** preserved; final baseline `docs/performance-baseline-0.16.0-m6.json`; M5.2-vs-pre-M5.2 alternating pair medians +1.82%, -0.90%, +0.66%, three-run median +0.06% (28 faster/27 slower); M6-vs-M5.2 median +2.34% with host variance; allocations unchanged except prior logging floating rounding |
| Examples | all eight `examples/m52-*` check/lint/build/run offline; `m52-help` test passes; `examples/commands-tour` and showcase verified |
| Derived-command follow-up | Generated schema equals equivalent manual spec; required/optional, invalid choices, malformed numbers, length/numeric bounds, duplicate client/module registration, permission/middleware/cooldown/autocomplete and script subcommand verified |
| Security | `LogRecord` Show/json direct redaction, CLI `redact_sensitive_text`, encoded REST traversal rejection and credential-free simulator verified with synthetic fixtures; no independent audit or audited TLS/crypto claimed |
| Reliability | 100-attempt rate-limit contention (3 grants/97 denies, in-flight cleanup) and 256-collector expiry/cancel cleanup added; existing Gateway/worker/queue/cache/logging/journal/scheduler/shard tests preserved |
| Networking assessment | Isolated loopback package: `Client.Reactor` + `max_in_flight` and `Client.ReactorWithTls` + `ClientTls.Native` both passed 2/2 with `dials=1`, `reuses=1`; no transport replacement |
| Independent consumer | Candidate commit/archive: check ok, lint 0, **9/9** tests, build/run ok |
| Standalone bot | Candidate commit/archive: check ok, lint 0, **67/67** bot-owned tests, build ok; four dependency tests remain in SDK suite |
| CLI/showcase | Builds ok; `bdiscord --version` reports `0.16.0`; `showcase --demo` exit 0 |
| Linux x86-64 offline | **Not performed**: no WSL, Docker, bash/sh, QEMU or Multipass on host; GitHub Actions blocked by existing billing restriction. Procedure in [PLATFORM-SUPPORT.md](PLATFORM-SUPPORT.md) |
| Live verification | Not performed for M6; historical focused live verification remains `v0.15.0-preview` |

**M6 scope delivered:** derive runtime constraint enforcement and module duplicate registration; defensive log/CLI/REST-path corrections; 9 bounded security/reliability/derive regressions; networking capability assessment; final 57-benchmark baseline; release-candidate version bump; threat model, supported-platform matrix and Linux verification procedure; documentation refresh across current guides. **Not changed:** transport defaults, TLS provider defaults, voice/RPC/MCP, cross-process coordination, billing/account settings, release tags/publication.

## 0.16.0 M5.2 simplified command declarations checkpoint (Windows x86-64, Blood 0.0.26)

Branch `develop/0.16.0` after integrating Blood 0.0.26 (`e7b345a`) and adding M5.2 (`a65abfe`). Full guide: [M5.2-COMMAND-DECLARATIONS.md](M5.2-COMMAND-DECLARATIONS.md). No authenticated Discord operations, publication, pushes, release tags, billing changes or upstream compiler changes were performed; M6 has not started.

| Check | Result |
| --- | --- |
| `blood check` SDK/CLI/hello/bench packages + `examples/commands-tour` + all eight `examples/m52-*` | `ok: check` |
| `blood lint` same packages/examples | `0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=718 executed=718 passed=718 failed=0 skipped=0 refused=0` (713 baseline preserved + 5 M5.2) |
| Benchmarks | 57 (55 preserved + `bench_derived_command_registration` and `bench_derived_command_dispatch`) |
| Examples | all eight `examples/m52-*` independently build and run offline; `m52-ping` includes legacy and derived commands; `m52-help` test passes |
| Simulator/CLI | `try`/`inspect`/`doctor` verified with derived commands, choices/constraints, permission denial, modal/button workflow and `--subcommand` |
| Independent consumer | Candidate tag `v0.16.0-m5.2-candidate`: check ok, lint 0, **9/9** tests including a derived command, build/run ok |
| Standalone bot | Copy against M5.2 candidate: check ok, lint 0, **67/67** bot-owned tests, build ok; four dependency tests remain in SDK suite |
| Malformed declarations | Isolated compile-time checks verified unsupported types, missing descriptions, choices on user options, min on strings, min > max, invalid integer choices, mixed subcommands/groups and nested groups |
| Live verification | Not performed; no authenticated Discord operations |
| Linux verification | Not possible in this environment; live Linux networking remains unverified |

**M5.2 scope delivered:** opt-in `@derive(bdiscord.Command)` for struct slash commands and enum subcommands/groups, typed option decoding, doc-comment descriptions, type mapping, choices/constraints/localizations, `Client`/`CommandModule` `command_decl` registration through the existing `command_spec_typed` path, simulator `--subcommand` support, eight independently buildable examples and two derived-command benchmarks. Existing command APIs, deployment planning, authorization, middleware, cooldown, acknowledgement and effectful handler infrastructure are preserved; no automatic deployment or destructive synchronization is performed.

## 0.16.0 Blood 0.0.26 toolchain migration checkpoint (Windows x86-64, Blood 0.0.26)

Migration branch `migration/blood-0.0.26` from `dee7c6a`, integrated into `develop/0.16.0` at `0345490`; the previous Blood 0.0.25 baseline is preserved at `dee7c6a` / `baseline/blood-0.0.25`. Full compatibility review and evidence are in [MIGRATION-0.0.26.md](MIGRATION-0.0.26.md). No authenticated Discord operations, publication, pushes, release tags, billing changes or upstream compiler changes were performed; M6 has not started.

| Check | Result |
| --- | --- |
| Official toolchain | `blood-0.0.26-windows-x86_64.zip`, `UPGRADE.md`, `api-diff.txt`, `SHA256SUMS.txt` SHA-256 verified against release notes |
| Dependency lock | `blood pkg update` moved 6 deps to `5e39bf1df33b` (`v0.0.26`); `blood pkg lock` reports 6 verified dependencies |
| `blood check` SDK/CLI/hello/bench packages + `examples/commands-tour` | `ok: check` |
| `blood lint` same packages | `0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=713 executed=713 passed=713 failed=0 skipped=0 refused=0` (707 baseline preserved + 6 migration/follow-up) |
| Benchmarks | 55/55 preserved; alternating 3-pair comparison pair medians **-0.28%**, **+3.22%**, **+2.67%**; 3-run per-benchmark median **+5.51%** (17 faster/38 slower); allocations and heap bytes unchanged on all 55; host variance visible |
| CLI/showcase | `bdiscord 0.15.0`; `showcase --demo` exit 0; `try`/`inspect`/`doctor` and scripted scenario verified |
| Offline example | `examples/commands-tour` check/run exit 0 |
| Independent consumer | Candidate tag `v0.16.0-migration-0.0.26-candidate`: check ok, lint 0, **8/8** consumer tests, build/run ok, `try`/`inspect`/`doctor` verified |
| Standalone bot | Copy against candidate tag with direct `http` dep: check ok, lint 0, **67/67** bot-owned tests, build ok; the 4 dependency tests previously counted in 71 are covered by the SDK 713 suite |
| Cross-version state | Synthetic 0.0.25 journal snapshot/manifest and v1 file state loaded, updated and rehydrated under 0.0.26 |
| Live verification | Not performed; no authenticated Discord operations |
| Linux verification | Not possible in this environment; live Linux networking remains unverified |

**Migration findings:** `blood rewrite` is unavailable on Windows (manual rule review); 0.0.26 rejects undeclared package references (standalone bot copy needed a direct `http` dep and removal of a conflicting grant); dependency `entry` is no longer a root (consumer/bot test counts now count own tests; dependency tests remain in the SDK suite); partial `MESSAGE_UPDATE` cache snapshots are now merged; Gateway compression remains unsupported because `http.WsConn` exposes no WebSocket compression negotiation.

## 0.16.0 M4-M5.1 offline checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.16.0` from M3.1 commit `d0cd738`. M4 adds Gateway event coverage/intents/cache, M5 improves collectors and developer APIs, and M5.1 adds the offline `try`/`inspect`/`doctor` simulator. No M6/release preparation, authenticated Discord operations, publication, push, release tags, billing/security changes or upstream Blood changes were performed. Gateway coverage is recorded in [GATEWAY-EVENT-COVERAGE.md](GATEWAY-EVENT-COVERAGE.md); the derive experiment is retained in internal project records.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler` | `ok: check` |
| `blood lint ...` (same packages) | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=707 executed=707 passed=707 failed=0 skipped=0 refused=0` (696 M3.1 baseline preserved + 4 M4 + 4 M5 + 3 M5.1) |
| Benchmarks | 51 preserved + 4 new = **55**; raw candidate JSON in `docs/performance-baseline-0.16.0-m4-m5-candidate.json`; median delta **+3.33%** vs M3.1 candidate on the 51 common benchmarks (20 faster, 31 slower); allocations unchanged on all 51 common benchmarks |
| CLI and showcase builds | `bdiscord 0.15.0`; `showcase --demo` exit 0 |
| Offline simulator CLI | `bdiscord try ping --json`, `try echo --option text=hi --json`, `try confirm:1 --button --json`, `try --script-file ... --json`, `inspect --json`, `doctor --json` verified; no credential values printed |
| Offline example | `examples/commands-tour` check/run exit 0 offline |
| Independent consumer | Local candidate tag `v0.16.0-m5.1-candidate`: `blood check` ok; `blood lint` 0 findings; **8/8** native tests (4 dependency + 4 consumer); build ok; run exit 0; consumer `try ping --json` returned `consumer pong` through `simulator_main(consumer_app)` without dynamic route loading |
| Standalone bot | Copy against candidate tag: `blood check` ok; `blood lint` 0 findings; **71/71** native tests; build ok (separate private repository, not modified) |
| Derive experiment | Isolated temp package: custom struct and function `@deriver` emitted metadata functions; `1/1` test passed; conclusion retained in internal project records |
| Live verification | Not performed for M4-M5.1; no authenticated Discord operations |
| Linux offline verification | Not possible in this environment; live Linux networking remains unverified |

**M4 scope delivered:** typed Gateway event models/accessors for previously missing events, unknown-event capture, intent metadata/filtering, opcode 8 `GuildMembersRequest` payloads, bounded `GatewayCache` with `StreamState.cached_*` accessors and consistent invalidation, and `docs/GATEWAY-EVENT-COVERAGE.md`. Compression was investigated separately: `http.WsConn` has no documented zlib/zstd WebSocket compression support, so compression remains unsupported and is not advertised. Gateway reliability, heartbeat priority, RESUME, session budgets and rate limiting are unchanged.

**M5 scope delivered:** collector guild/message filters, idle expiry, bounded reaction keys, cancellation helpers and multi-collector matching; `Confirmation` and `InteractionSession`; `Client.command_metadata_json`/`help_text`/`component_metadata_json`; `Client.command_spec_typed`/`CommandModule.command_spec_typed` with `CommandPolicy`. Collectors remain event-driven and do not block the Gateway or occupy handler workers.

**M5.1 scope delivered:** `bdiscord try`/`inspect`/`doctor`, typed slash/button/select/modal simulation, permission/cooldown/script/REST outcome diagnostics, schema/plan inspection, credential-safe doctor output, and `simulator_main(app)` for independently compiled consumers. The CLI uses `simulator_demo_client` because dynamic route loading is unavailable; consumer apps pass their own route factory.

**M4-M5.1 limitations:** no authenticated live verification; no Linux verification; no Gateway compression; no derive-based command declaration committed (feasible experiment only); no M6/release preparation, publication, push or release tags. The simulator is offline only and does not execute real REST requests; `--rest-status` classifies planned actions rather than performing them.

## 0.16.0 M3.1 correctness/reliability checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.16.0` from M3 commit `9db6b97`. M3.1 addresses the eight high-priority and four medium-priority assessment findings before M4. No M4 work, authenticated Discord operations, publication, push or upstream Blood changes were performed. Official command limits and component rules were rechecked against Discord documentation on 2026-12-28.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: check` |
| `blood lint apps/bdiscord` | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=696 executed=696 passed=696 failed=0 skipped=0 refused=0` (689 M3 baseline preserved + 7 M3.1 regressions) |
| Benchmarks | 51 preserved; raw candidate JSON in `docs/performance-baseline-0.16.0-m3.1-candidate.json`; median delta **-2.57%** vs M3 candidate (38 faster, 13 slower); allocations unchanged on 50/51 (one logging floating-point rounding difference) |
| Flaky multi-shard tests | `m5v15 multi-shard supervisor runs scheduled tasks only on shard zero`: **0/50** failures normal, **0/50** under concurrent host load; `m5v15 shared rate limits suppress scheduled side effects across shards`: **0/50** normal, **0/50** under concurrent host load; original assertions preserved |
| CLI and showcase builds | `bdiscord 0.15.0`; `showcase --demo` exit 0 |
| Offline example | `examples/commands-tour` is a workspace member using `.Path { path: "../../apps/bdiscord" }`; `blood check` ok and `blood run` exit 0 offline from repository root and example directory; CI checks and runs it |
| Independent consumer | Local candidate tag `v0.16.0-m3.1-candidate`: `blood check` ok; `blood lint` 0 findings; `7/7` native tests; build ok; run exit 0 |
| Standalone bot | Copy against candidate tag: `blood check` ok; `blood lint` 0 findings; `71/71` native tests; build ok (separate private repository, not modified) |
| Live verification | Not performed for M3.1; no authenticated Discord operations |
| Linux offline verification | Not possible in this environment; live Linux networking remains unverified |

**M3.1 corrections delivered:** command deployment now rejects empty bulk replacement, enforces Discord's documented per-type limits (100 chat input, 15 user, 15 message, 1 global entry point; guild commands reject entry points) instead of an undocumented aggregate 100 limit, rejects `bulk_replace` combined with pruning, preserves read-only planning by default, reports planned/attempted/confirmed/failed/ambiguous/unattempted operations with per-item status and a safe error summary, returns partial reports after HTTP failures and malformed success responses, populates remote IDs from create/update/bulk responses, and normalizes Discord default contexts/integration types and canonical choices/localizations to prevent update churn. Typed command declarations gained fluent helpers, `Client.command_spec`/`context_menu_spec`, `CommandModule.command_spec`/`context_menu_spec`, and direct `Client.plan_command_specs`/`deploy_command_specs`. Bearer handling gained distinct empty-token errors, scope constants and shared-path coverage. Components V2 now propagates `PanelBuilder.ephemeral` through `MessageBuilder.panel` and follow-ups, counts the Container toward Discord's 40-component limit, validates duplicate component `id`/`custom_id`, attachment references, modal `disabled`/duplicate `custom_id`, allowed-mentions duplicates, flag bits, legacy poll/attachments/message_reference/embed shapes, and adds `V2Builder`, `CollapsibleBuilder.section_overflow`/`section_thumbnail_spec`, premium/emoji-only buttons, select min/max/disabled controls and multi-text sections. The multi-shard test harness now yields on simulated-clock timeouts so shards cannot starve each other; production Gateway timeout handling remains a blocking deadline return with no added delay.

**Corrected test expectations (official API):** `panel enforces 40 components and 4000 aggregate text characters` now counts the Container itself (12 sections + text + two separators = 40; a third separator exceeds 40). The M3 bulk-replace test now returns all three commands in the Discord response so remote IDs can be populated, and the M3 attachment-panel assertion validates an attachment-free V2 payload while attachment references are covered with matching attachment metadata in M3.1 regressions. All other 689 M3 baseline tests remain present and passing.

**M3.1 limitations:** batch edit command permissions remains disabled by Discord; Bearer scopes are documented constants but not verified locally; concurrent command registration is not prevented; component validation is structural; no authenticated live operations or publication. The REST layer retries only confirmed 429 responses; transport/5xx failures are never retried automatically.

## 0.16.0 M3 offline checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.16.0` from M2 follow-up commit `b8626ab`. M3 is an offline checkpoint; no M4 work, authenticated Discord operations, publication, billing changes or unrelated PR merges were performed. Endpoint status and permissions/intents/limitations are recorded in [ENDPOINT-COVERAGE.md](ENDPOINT-COVERAGE.md), verified against official Discord documentation on 2026-12-28.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler` | `ok: check` |
| `blood lint ...` (same packages) | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=689 executed=689 passed=689 failed=0 skipped=0 refused=0` (681 M2 baseline preserved + 8 M3 tests) |
| Benchmarks | 51 preserved; raw candidate JSON in `docs/performance-baseline-0.16.0-m3-candidate.json`; median delta **-1.72%** vs M2 candidate (29 faster, 22 slower); allocations unchanged on 50/51 (one logging floating-point rounding difference) |
| CLI and showcase builds | `bdiscord 0.15.0`; `showcase --demo` exit 0 |
| Independent consumer | Local candidate tag `v0.16.0-m3-candidate`: `blood check` ok; `blood lint` 0 findings; `7/7` native tests (4 dependency + 3 consumer); build ok; run exit 0 |
| Standalone bot | Copy against candidate tag: `blood check` ok; `blood lint` 0 findings; `71/71` native tests; build ok (separate private repository, not modified) |
| Live verification | Not performed for M3; no authenticated Discord operations |
| Linux offline verification | Not possible in this environment; live Linux networking remains unverified |

**M3 scope delivered:** typed application command models/CRUD (`commands.blood`), localization/contexts/integration types/permissions/option types, Bearer-token REST auth (`Rest.new_bearer`/`Rest.is_bearer`), command permission endpoints with Bearer-only edits, safe read-only-by-default deployment (`CommandDeploymentConfig`, `Client.plan_commands`/`deploy_commands` and guild/global wrappers) with explicit write/prune/bulk-replace opt-ins and concurrent-upsert handling; interaction metadata/resolved-data fields and accessors, Menu Action Item (`component_type` 26) parsing, `suggestions_pairs`, `Reply.defer_ephemeral`/`defer_ephemeral_plan`/`modal`, builder-based follow-up/edit helpers, `ModalBuilder.text_display`/`input_with_description`; Components V2 `MenuActionItem`, `OverflowMenuBuilder`, `MediaGalleryItem`, `ThumbnailSpec`, `CollapsibleBuilder`, `PanelBuilder.file`/`collapsible`/`section_overflow`/`section_thumbnail_spec`/`gallery_items`/`ephemeral`, `RowBuilder.overflow`, component count/text limits and raw validation (`message_data_valid`/`message_value_valid`/`components_valid`); general-purpose `examples/commands-tour`.

**M3 tests cover:** command spec validation (options, nested subcommands/groups, choices/autocomplete, bounds, channel/file types, localizations, contexts, integration types, permissions, handler, context menus, edits), command CRUD endpoints and malformed responses, Bearer auth and permission-edit rejection for bot tokens, safe deployment defaults and explicit CreateOnly/UpdateOnly/Replace/prune/bulk-replace behavior, concurrent upsert/type mismatch/malformed remote handling, legacy `SyncMode` preservation, interaction metadata/resolved data and malformed metadata, Menu Action Item parsing, autocomplete pairs, deferred ephemeral replies, builder-based follow-ups/edits/modals, modal text display/descriptions and limits, new component builders and limits, raw V2/legacy component validation and incompatible combinations, and credential/token redaction.

**M3 limitations:** batch edit command permissions is disabled by Discord and not implemented; Bearer scope (`applications.commands.permissions.update`) is not verified locally; concurrent command registration is not prevented (Discord POST is an upsert); component validation is structural and does not replace server-side authorization/content validation; no authenticated live operations or publication. One intermediate test run hit the existing timing-sensitive `m5v15 multi-shard supervisor runs scheduled tasks only on shard zero` test; the immediate rerun passed 689/689. The REST layer retries only confirmed 429 responses; transport/5xx failures are never retried automatically.

**Benchmark note:** the 51-benchmark suite is preserved. Final M3 candidate medians versus M2 candidate: median **-1.72%** (29 faster, 22 slower), allocations unchanged on 50/51 (one logging floating-point rounding difference). An initial run showed +8.25% and two extra dispatch allocations from `json_field` clones in raw message validation; switching top-level validation to `get_view` restored dispatch allocations and moved the median to -1.72%. Host variance is visible; no performance improvement is claimed.

## 0.16.0 M2 offline checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.16.0` from M1 commit `0be4700`. M2 is an offline checkpoint; no M3 work, authenticated Discord operations, publication, billing changes or unrelated PR merges were performed. Endpoint status and permissions/intents/limitations are recorded in [ENDPOINT-COVERAGE.md](ENDPOINT-COVERAGE.md), verified against official Discord documentation on 2026-12-28.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler` | `ok: check` |
| `blood lint ...` (same packages) | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=681 executed=681 passed=681 failed=0 skipped=0 refused=0` (664 M1 baseline preserved + 13 M2 tests + 4 M2 follow-up tests) |
| Benchmarks | 51 preserved; raw candidate JSON in `docs/performance-baseline-0.16.0-m2-candidate.json`; initial median delta **+8.86%** vs M1 candidate (6 faster, 45 slower) and **-2.62%** vs M6 candidate (31 faster, 20 slower); alternating 6-pair follow-up: pair medians -0.80% to +10.06%, 6-run per-benchmark median **+2.58%** (15 faster, 36 slower), allocations unchanged on all 51 |
| CLI and showcase builds | `bdiscord 0.15.0`; `showcase --demo` exit 0 |
| Independent consumer | Local candidate tag `v0.16.0-m2-candidate`: 6 verified dependencies; `blood check` ok; `blood lint` 0 findings; `6/6` native tests (4 dependency + 2 consumer); build ok; run exit 0 |
| Standalone bot | Copy against candidate tag: `blood check` ok; `blood lint` 0 findings; `71/71` native tests; build ok (separate private repository, not modified) |
| Live verification | Not performed for M2; no authenticated Discord operations |
| Linux offline verification | Not possible in this environment; live Linux networking remains unverified |

**M2 scope delivered:** users/DMs (`current_user`, `user`, `modify_current_user`, `current_user_guilds`, `current_user_guild_member`, `leave_guild`, `create_dm`, `create_group_dm`, `current_user_connections`); guild message search with 202 indexing handling; guild extras (`guild_with_counts`, `set_channel_positions`, `guild_role`, role/member permissions, role member counts, `modify_current_member`, `add_guild_member`); voice regions and voice states; modern pins (`channel_pins_page`, `pin_message_modern`, `unpin_message_modern`), reaction `type` page, typed message send/edit and `MessageBuilder` nonce/tts/enforce_nonce; thread start options, forum thread options, `ThreadEdit.reason`, active threads with members, thread member `with_member` and pagination; typed webhook management/execution including token paths and Slack/GitHub endpoints; invite target users and typed delete/create fields; current application/edit/activity instance; shared typed REST helpers and multipart error handling.

**M2 tests cover:** user lookup/modify validation and email redaction; current-user guild pagination, member lookup, leave guild and connections; DM/group-DM creation and token validation; guild message search filters, nested results, 202 indexing and malformed/validation errors; guild extras, role/member permissions, member counts, current-member edit and add-member 204/201; voice regions/states and edits; modern pin pagination, pin/unpin, reaction type pagination, typed message send/edit and nonce/tts/enforce_nonce; thread start/forum options, audit reason, active threads, thread member `with_member` and pagination; typed webhook management/execution, token redaction, no-Authorization token paths, Slack/GitHub payloads and validation; invite target users CSV/multipart/bulk/job status and typed delete/create; application current/edit/activity instance; additive channel/message model fields; shared typed helpers, multipart structured errors and destructive 500 no-retry behavior. M2 follow-up tests add malformed-response coverage across M2 families, structured 401/403 authorization errors for OAuth2-only endpoints, duplicate/stalled pagination boundaries, and bounded malformed webhook/invite/application payloads.

**M2 limitations:** no command deployment APIs (future APIs must default to read-only planning; destructive pruning/replacement require explicit opt-in); OAuth2 role connections, guild widget PNG, outgoing webhook events, Create Channel Invite `target_users_file` multipart and full application-command CRUD remain deferred; no authenticated live operations or publication. The REST layer retries only confirmed 429 responses; transport/5xx failures are never retried automatically.

**Benchmark note:** the 51-benchmark suite is preserved. The initial M2 candidate run versus M1 was median **+8.86%** (6 faster, 45 slower); versus M6 it was **-2.62%** (31 faster, 20 slower). Alternating baseline/candidate investigation (6 pairs, alternating order) produced pair medians from **-0.80% to +10.06%** and a 6-run per-benchmark median of **+2.58%** (15 faster, 36 slower), with dispatch benchmarks slower while cache/state benchmarks were mixed. Allocations are unchanged on all 51 benchmarks. The difference is dominated by host/code-layout variance; no optimization was attempted and no performance improvement is claimed.

## 0.16.0 M1 offline checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.16.0` from published `v0.15.0-preview` commit `408c0fa`; M0 compatibility guardrails commit `e3450d2`; M1 changes on the same branch. M0 and M1 are offline checkpoints; no M2 work, authenticated Discord operations, publication, billing changes or unrelated PR merges were performed.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler` | `ok: check` |
| `blood lint ...` (same packages) | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=664 executed=664 passed=664 failed=0 skipped=0 refused=0` (642 v0.15.0-preview baseline preserved + 6 M0 + 16 M1 tests) |
| Benchmarks | 51 preserved; raw candidate JSON in `docs/performance-baseline-0.16.0-m1-candidate.json`; median delta **-8.70%** vs M6 candidate (42 faster, 9 slower); allocations unchanged on all 51 (one logging benchmark floating-point rounding difference) |
| CLI and showcase builds | `bdiscord 0.15.0`; `showcase --demo` exit 0 |
| Independent consumer | Local candidate tag `v0.16.0-m1-candidate`: 6 verified dependencies; `blood check` ok; `blood lint` 0 findings; `5/5` native tests (4 dependency + 1 consumer); build ok; run exit 0 |
| Standalone bot | Copy against candidate tag: `blood check` ok; `blood lint` 0 findings; `71/71` native tests; build ok (separate private repository, not modified) |
| Live verification | Not performed for M0/M1; no authenticated Discord operations |
| Linux offline verification | Not possible in this environment; live Linux networking remains unverified |

**M0 scope delivered:** compatibility regression guardrails in `apps/bdiscord/m0_v016_tests.blood` covering existing `ApiError` literals/helpers, `ClientConfig`/`Client` and handler signatures, model literals, diagnostics keys/redaction, module/check/middleware/plan/scheduler APIs and enum/lifecycle values.

**M1 scope delivered:** `FieldError` and additive `ApiError` fields (`message`, `errors`, `truncated`); bounded credential-safe `parse_api_error_body`/`api_error_from_reply` with explicit body/depth/field/text limits and redaction; `Rest.checked_json`/`checked_json_reason`; generic `CursorPage<T: Discard>` verified on Blood 0.0.25; `MessagePage`, `ArchivedThreadsPage`, `JoinedPrivateArchivedThreadsPage`, `PinPage` and `AuditLogPage`; page helpers for existing endpoints (`Rest.messages_page`, `Guild.members_page`, `Guild.bans_page`, `Rest.reaction_users_page`, `Rest.poll_voters_page`, `ScheduledEvent.users_page`, `Thread.members_page`, `Rest.entitlements_page`, `Rest.sku_subscriptions_page`, `Rest.audit_log_page`, `Channel.archived_threads_page`, `Channel.joined_private_archived_threads_page`); additive model expansion (`User`, `Application`, `MessagePin`, `WebhookInfo`, `ResolvedData`, `Activity`, `ClientStatus`, `RoleColors`, `RecurrenceRule`, `ThreadMetadata` and defaulted fields on existing models); `AuditLog.parse_strict`.

**M1 tests cover:** nested Discord validation errors and code names; body/depth/field/message/path/code limits and `truncated`; credential redaction and terminal sanitization in messages and Show; typed REST error/JSON helpers; before/after message pagination; repeated-cursor, duplicate-id, malformed, oversized and wrong-channel rejection; member/ban/reaction/poll/scheduled-event/thread-member/entitlement/subscription/audit-log pages; archived public/private timestamp cursors and joined-private snowflake cursors; malformed archived responses; pure pin-page parser; strict audit parsing; additive model parsing for all new models and fields; old literals remain valid.

**M1 limitations:** no M2 endpoints (users/DM/search/new pins/webhooks/invites); `PinPage`/`parse_pin_page` model the paginated pins response but the new pins endpoint is not added; legacy `Channel.archived_threads` keeps its existing snowflake validation while the new `archived_threads_page` requires ISO8601 timestamps; model expansion covers selected fields only; no authenticated live operations or publication. **Recorded correction:** future command deployment APIs must default to read-only planning; destructive pruning/replacement require explicit opt-in. `SyncMode` is unchanged and no command deployment API was added in M1.

**Benchmark note:** the 51-benchmark suite is preserved. Candidate medians versus the M6 candidate are median **-8.70%** (42 faster, 9 slower) with host variance visible; no performance improvement is claimed. Allocations are unchanged on all 51 benchmarks (the async/file logging benchmarks show only floating-point rounding differences). `bench_audit_parse` remains at 7 allocations and 1688 heap bytes per iteration after avoiding a duplicate scheduled-event vector clone; `bench_attachment_parse` remains at 0 allocations while parsing the added attachment fields.

## 0.15.0-preview (M6) release verification (Windows x86-64, Blood 0.0.25)

Branch `develop/0.15.0` from M5 commit `5e70633`; M6 implementation commit `5a7cd3f`; annotated tag `v0.15.0-preview` published on the final merged tree. M6 offline verification and focused live verification were completed; no billing changes or unrelated Dependabot merges were performed.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler` | `ok: check` |
| `blood lint ...` (same packages) | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=642 executed=642 passed=642 failed=0 skipped=0 refused=0` (635 M5 baseline preserved + 7 additive M6 tests) |
| Benchmarks | 51 preserved; raw candidate JSON in `docs/performance-baseline-0.15.0-m6-candidate.json`; final median delta +6.10% vs M5 candidate (17 faster, 34 slower), allocations unchanged |
| CLI and showcase builds | `bdiscord 0.15.0`; `showcase --demo` exit 0 |
| Standalone bot | `blood check` ok; `blood lint` 0 findings; `71/71` native tests (63 preserved + 8 M6 tests); build ok (separate private repository) |
| Linux offline verification | Not possible in this environment: WSL is not installed and no Docker or Linux host is available. Live Linux networking remains unverified. |
| Live verification | Focused live verification completed in the authorized test category; see [LIVE-VERIFICATION-0.15.0.md](LIVE-VERIFICATION-0.15.0.md). v0.15.0 guided sample n=12; v0.14.0 guided sample skipped; controlled RESUME PASS for both; cleanup verified. |
| Source and Windows archives | Fresh extraction verified: source archive `blood check` ok, `blood lint` 0 findings, `642/642` tests, both builds (`bdiscord 0.15.0`, `showcase --demo` exit 0); Windows archive `bdiscord.exe --version` -> `bdiscord 0.15.0` and `showcase.exe --demo` exit 0; source zip contains `workspace.blood` and `file_security.blood`; SHA-256 checksums verified |

**Official documentation verified:** Discord interaction `app_permissions`, application command `default_member_permissions`, permission bitfields and application command permissions were checked against the official Discord documentation before implementing M6 application-permission parsing and checks.

**M6 scope delivered:** `parse_permission_bits`, `app_permissions`, `default_member_permissions` and `has_app_permission`; `Event.app_permissions`/`Event.app_has_permission`; `Check.app_permission_all`/`Check.app_permission_any` evaluated separately from member permissions; `SlashCall.app_permissions`; expanded credential-key redaction (`passphrase`, `certificate`, `private`, `mnemonic`, `recovery`, `verifier`, `assertion`, exact `pin`/`otp`/`totp`/`jwt`/`nonce`/`csrf`/`xsrf`/`seed`/`pkce`); `file_security.blood` with `PRIVATE_FILE_MODE` (`0600`), `private_file_mode_supported`, `secure_file_mode` and `secure_existing_file`; private POSIX modes applied to log/state/journal/manifest/backup files with fail-closed `permission failed` handling; standalone bot composition of `http.Client.Reactor` + `HttpPoolMetrics.Reactor`, `StateBackend.Journal`, `Log.AsyncFile` with worker/shutdown/join, and `RateLimits.Shared`, plus `BOT_LOG_ASYNC_QUEUE_CAPACITY` validation.

**M6 tests cover:** application-permission parsing and checks separate from member permissions, Administrator implication, missing/malformed/overflowing fields failing closed, `default_member_permissions` parsing; expanded credential-key redaction; pooled local HTTP keep-alive connection reuse (`dials=1`, `reuses=1`); private POSIX file modes for state/journal/log files where supported; standalone bot config validation, journal persistence across restarts, async file logging drain/redaction, shared rate limits across runtime scopes, credential redaction and private file modes.

**M6 security review:** reviewed credential isolation, redaction, storage file permissions and failure handling. The token remains environment-only and is not written to files or logs; interaction tokens remain in memory; `LogRecord.redacted()` covers the expanded key set while caller-provided `message` text remains unsanitized; private state/journal/manifest/backup/log files are tightened to owner-only POSIX permissions and permission failures fail closed; Windows has no POSIX mode bits and the helpers are no-ops there. No audited TLS/crypto, HTTP interaction signature verification, OAuth2 command permissions or voice/DAVE support is claimed.

**M6 live verification summary:** focused live verification was completed in a dedicated authorized test category with the dedicated test application/token. The controlled v0.14.0/v0.15.0 comparison verified Gateway stability and controlled RESUME for both versions, HTTP pooling counters for v0.15.0 (`dials=1`, `reuses=10` per 11-request probe) versus `ClientFetch` without pool counters for v0.14.0, journal persistence/restart recovery, async logging/flush behavior, shared rate-limit and unfinished-work counters, and representative commands/panels/modals/tickets. The REST latency comparison measured a **29.7% median reduction** (v0.14.0 n=40 median 276.5 ms vs v0.15.0 n=40 median 194.5 ms); the 500 ms p95 target is not claimed achieved. The v0.15.0 guided interaction sample was n=12 (receipt-to-ack median 323.6 ms, queue wait median 0.415 ms, HTTP duration median 316.3 ms); the v0.14.0 guided interaction sequence was skipped, so no v0.14.0 real-interaction latency sample was collected. The sample is small and p95 is not statistically reliable; no p95 improvement is claimed. All temporary test channels and commands were removed; the pre-existing channel and 14 pre-existing commands were preserved; token hits in evidence were 0. See [LIVE-VERIFICATION-0.15.0.md](LIVE-VERIFICATION-0.15.0.md) for details and limitations.

**M6 post-verification gap resolution:** the original 1000-record async logging probe (`written=27 dropped=0`) exposed a real counter-loss defect: the async worker/drain published a stale local metrics snapshot over concurrent `emit` drops. The fix adds `LogControl.attempted()`/`filtered()`/`enqueued()`/`in_flight()`/`rejected()`/`failed()`, merges per-record deltas into shared state, and adds regression tests for concurrent drops, filtered records, write failures and shutdown draining. General identity: `attempted == filtered + written + rejected + failed + queued + in_flight`; `dropped == rejected + failed`; `enqueued == written + failed + queued + in_flight`. Queue overload increments `rejected`/`dropped` without blocking or setting `last_error`. The corrected offline load accounts for all 1000 records (`attempted=1000 filtered=0 enqueued=35 written=35 rejected=965 dropped=965 failed=0`, `queued=0`/`in_flight=0` after shutdown). The guided Ctrl-C diagnostics gap was traced to temporary instrumentation timer/monitor joins in the guided build, not the repository bot; a focused repository-bot Ctrl-C test printed `run:`/`run_diagnostics`, and `signal_watch_loop` now keeps the watcher open until done and ignores repeated signals during graceful shutdown. Focused tests verify the watcher behavior, cooperative stop with unfinished-work reporting, and async log flushing on shutdown.

**M6 limitations and boundaries:** the 64-shard bound (`max_shards` 1..=64), shard-zero-only scheduling/background jobs and single-process-only coordination remain. Separate processes have independent IDENTIFY gates, rate-limit books, presence pacing and scheduler state; there is no cross-process lock, leader election, shared IDENTIFY budget or exactly-once scheduled-job guarantee. Persistent scheduler state may duplicate jobs across processes. Manual shard processes must coordinate IDENTIFY externally. `Log.AsyncFile` still requires the caller to fork the worker and call `LogControl.shutdown()` before joining it; `flush()`/`shutdown()` remain explicit barriers and must not be called from Gateway/acknowledgement paths. No audited TLS/crypto, HTTP interaction signature verification, OAuth2 command permissions or voice/DAVE support is claimed.

## 0.15.0 M5 offline checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.15.0` from M4 commit `b927568`. M5 is an offline checkpoint; no authenticated live testing, publication, unrelated features or upstream compiler changes were performed.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler` | `ok: check` |
| `blood lint ...` (same packages) | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=635 executed=635 passed=635 failed=0 skipped=0 refused=0` (617 M4 baseline preserved + 18 additive M5 tests) |
| Benchmarks | 51 preserved; raw candidate JSON in `docs/performance-baseline-0.15.0-m5-candidate.json` |
| Standalone bot | `63/63` native tests preserved (separate private repository) |
| Live verification | Not performed for M5; the v0.14.0-preview guided live record remains historical |

**Official documentation verified:** Discord Gateway sharding requirements (`GET /gateway/bot` shard count, `(guild_id >> 22) % num_shards`, 2500 guilds per shard, `max_concurrency` IDENTIFY buckets, 1000 IDENTIFY per 24h globally with RESUME excluded, reconnectable vs fatal close codes, 120 sends per 60s per connection, presence 5 per 20s and opcode 3 fields) were checked against the official Gateway and opcode documentation before implementation.

**M5 scope delivered:** safe shard discovery with bounded shard counts (1..=64) and session-budget validation; single-process shard supervision with shared `StartGate`, shared ambient `RateLimits`, shared `BackgroundScheduler` (only shard zero ticks it) and shared cooperative `RunControl`; independent per-shard `GatewaySession` state and `RunReport`; aggregated `ShardSupervisorReport` diagnostics; bounded restart policy (`max_restarts`, `restart_backoff_ms`, `stop_on_fatal`); cooperative shutdown on fatal/invalid configuration; presence payload validation and opcode 3 encoding; `GatewayPacer` outbound pacing (5 presence per 20s and 120 sends per 60s per connection) with critical heartbeat/IDENTIFY/RESUME priority and presence send deadlines capped before the next heartbeat; runtime presence queue coalescing; shared rate-limit coordination across shards; shard-zero-only scheduled tasks and background jobs; scheduler restore-failure readiness handling and worker shutdown; bounded `Log.AsyncFile` queue diagnostics (`queued`/`capacity`) and non-blocking heartbeat verification.

**M5 tests cover:** presence payload validation/encoding and invalid inputs; pacer send/presence windows, coalescing, critical-frame priority and send deadlines; initial presence sent after heartbeat priority; runtime presence queue coalescing; discovery/config bounds and session budget; multi-shard startup with independent state and aggregate diagnostics; multi-shard reconnect/RESUME with independent shard state; RESUME consuming no IDENTIFY permit; fatal close stopping all shards without retry; bounded transient retry and `max_restarts=0`; scheduled tasks only on shard zero; shared rate limits across concurrent shard tasks and suppression of scheduled side effects; effectful background jobs only on shard zero; scheduler readiness failure failing closed without connecting; scheduler shutdown stopping ticks; async logging bounded queue memory and heartbeat progress while the logger worker is blocked.

**M5 limitations and cross-process boundaries:** all coordination is single-process only. Separate processes have independent IDENTIFY gates, rate-limit books, presence pacing and scheduler state; there is no cross-process lock, leader election, shared IDENTIFY budget or exactly-once scheduled-job guarantee. Persistent scheduler state may duplicate jobs across processes. Manual shard processes must coordinate IDENTIFY externally. `Client.to_config` does not copy routes, observers, collectors or scheduled tasks; use a custom `ShardClientFactory` layer when shards need them. Presence updates may be coalesced or dropped under saturation or reconnect. `Log.AsyncFile` still requires the caller to fork the worker and call `LogControl.shutdown()` before joining it; `flush()`/`shutdown()` remain explicit barriers and must not be called from Gateway/acknowledgement paths. No authenticated live verification or publication was performed.

## 0.15.0 M4 offline checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.15.0` from M3 follow-up commit `5f1b395`. M4 is an offline checkpoint; no live testing, publication, unrelated features or upstream compiler changes were performed.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler` | `ok: check` |
| `blood lint ...` (same packages) | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=617 executed=617 passed=617 failed=0 skipped=0 refused=0` (610 M3 follow-up baseline preserved + 7 additive M4 tests) |
| Benchmarks | 51 total: 49 preserved + 2 logging benchmarks; raw candidate JSON in `docs/performance-baseline-0.15.0-m4-candidate.json` |
| Standalone bot | `63/63` native tests preserved (separate private repository) |
| Live verification | Not performed for M4; the v0.14.0-preview guided live record remains historical |

**M4 scope delivered:** synchronous `Log.File` now uses bounded append instead of whole-file rewrite; opt-in `Log.AsyncFile(config)` with bounded queue (`async_queue_capacity`, default 1024, max 65536), dedicated `Log.async_file_worker`, `LogAsyncRuntime.worker_state()`, `LogControl.shutdown()` and `Log.async_file_drain`; non-blocking `emit` that only enqueues under a short mutex; worker file I/O outside the mutex; rotation, drop counters, flush barriers, graceful shutdown and filesystem-failure reporting; credential redaction and existing synchronous logging APIs preserved.

**M4 tests cover:** sync append preserving existing valid content; async enqueue without disk I/O and redacted flush; concurrent async writers (4 x 20 records); queue saturation and shutdown drain; rotation and retained-file bounds; filesystem failure via `std.sys.Fs.Empty` and invalid config; queue-capacity validation. The M3 follow-up tests cover stale-writer rejection after another instance writes or compacts and backup recovery failing closed when the backup plus journal cannot cover the latest snapshot.

**M4 limitations:** `Log.File` remains synchronous and must not be used on Gateway/acknowledgement paths; `Log.AsyncFile` requires the caller to fork the worker and call `LogControl.shutdown()` before joining it; `flush()`/`shutdown()` are explicit barriers and must not be called from Gateway/acknowledgement paths; no compression or cross-process log locking; no authenticated live verification or publication.

## 0.15.0 M3 follow-up offline checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.15.0` from M3 commit `3a4fa13`. Two focused follow-up checks completed before M4.

| Check | Result |
| --- | --- |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=610 executed=610 passed=610 failed=0 skipped=0 refused=0` (608 M3 baseline preserved + 2 follow-up tests) |
| Benchmarks | 49 preserved |
| Stale writer check | Two separately hydrated journal instances: the stale instance returns `StateError { kind: "stale" }` after the other writes or compacts; a fresh instance sees both acknowledged records |
| Backup coverage check | Backup recovery succeeds when the journal covers the manifest snapshot sequence; fails closed with `kind: "incomplete"` when it cannot, and when the manifest is missing |
| Background scheduler stability | Scheduler loop signals readiness after its first tick; the timing-sensitive background-job starvation test passed 10/10 focused runs and 2/2 full-suite runs without weakening assertions |
| Standalone bot | `63/63` native tests preserved |

## 0.15.0 M3 offline checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.15.0` from M2 commit `a254d76`, with merged `main` documentation corrections (`507f191`). M3 is an offline checkpoint; no M4 work, authenticated live testing or publication was performed.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler` | `ok: check` |
| `blood lint ...` (same packages) | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=608 executed=608 passed=608 failed=0 skipped=0 refused=0` (598 M2 baseline preserved + 1 additional M2 contention regression test + 9 M3 tests) |
| Benchmarks | 49 total: 46 preserved (35 original + 6 effectful + 3 scheduler + 2 reservation) + 3 storage benchmarks; raw candidate JSON in `docs/performance-baseline-0.15.0-m3-candidate.json` |
| Standalone bot | `63/63` native tests preserved (separate private repository) |
| Cross-process lock verification | Separate helper process held the advisory lock; `StateBackend.Journal.hydrate` returned `locked`; after release hydrate succeeded (`locked=true child_ok=true after_ok=true`) |
| Live verification | Not performed for M3; the v0.14.0-preview guided live record remains historical |

**M3 scope delivered:** opt-in `StateBackend.Journal(config)` with checksummed CRC32 snapshot/journal records, periodic snapshots, bounded journal size/record count, retained backups, v0.14.0 version-1 JSON migration, interrupted-compaction/truncated-tail/backup recovery, fail-closed corruption handling, advisory per-operation locking via `std.sys.Fs.try_lock_path`, and explicit `journal_sync` atomic-vs-durable semantics. Existing `StateBackend` APIs and `StateBackend.File`/`Memory` behaviour are preserved.

**M3 tests cover:** checksummed journal persistence and restart recovery; put/put_if_absent/take/increment/remove/prune/clear replay; periodic compaction and backup rotation; interrupted compaction with stale records plus new records; truncated trailing records; complete corrupt records fail closed; v0.14.0 JSON migration with backup; incompatible snapshot and journal versions; corrupt snapshot checksum; capacity bounds (entries, key, value, total, journal bytes); failed append leaves memory unchanged; concurrent writes serialize; advisory lock contention returns `locked`; backup recovery when primary snapshot is missing; atomic (`journal_sync=false`) restart persistence; config validation. The additional M2 contention test covers four concurrent workers competing for an interaction bucket with exactly one remaining request, ambiguous completion not refunding, and bot-book isolation.

**M3 limitations:** the advisory lock is held per operation, not for the lifetime of the backend; it coordinates cooperating processes using the same backend and does not claim guarantees beyond Blood's filesystem advisory locking. `journal_sync=false` is atomic but not power-loss durable. No SQL backend, no cross-process lock beyond Blood's advisory lock, no authenticated live verification and no publication.

## 0.15.0 M2 offline checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.15.0` from M1 commit `ea89b29`. M2 is an offline checkpoint; no M3 work, authenticated live testing or publication was performed.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler` | `ok: check` |
| `blood lint ...` (same packages) | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=598 executed=598 passed=598 failed=0 skipped=0 refused=0` (588 M1 baseline tests preserved + 10 additive M2 tests) |
| Benchmarks | 46 total: 44 preserved (35 original + 6 effectful + 3 scheduler) + 2 new reservation benchmarks; raw candidate JSON in `docs/performance-baseline-0.15.0-m2-candidate.json` |
| Standalone bot | `63/63` native tests preserved (separate private repository) |
| Live verification | Not performed for M2; the v0.14.0-preview guided live record remains historical |

**M2 scope delivered:** atomic rate-limit reservations before HTTP (`RateBook.reserve`/`complete`/`complete_ambiguous`/`cancel`, `RateLimits` service ops, `rate_limit_acquire`); bounded per-bucket capacity (256), in-flight reservations (1024) and per-book global pacing (default 50 requests/second); bucket epochs and `min` reconciliation for out-of-order responses; no capacity refund after a request may have been sent and pre-send-only cancellation; preserved bot/interaction/webhook isolation; `RestReply`/`RateLimit` `limit` and `scope` parsing; reservation integration in `Rest.perform_shared`, `worker_http`, `HandlerRuntime.request_once` and `ack_http`; opt-in `RuntimeConfig.ack_workers` (default 1, range 1..=4).

**M2 tests cover:** concurrent workers cannot consume the same remaining capacity; out-of-order responses cannot restore consumed capacity; ambiguous completion never refunds and cancel refunds only before send; bounded deadline-aware global pacing; bot/interaction/webhook isolation; `rate_limit_acquire` waits within the deadline and expires when the wait cannot fit; shared REST waits for bucket reset; `X-RateLimit-Limit`/`X-RateLimit-Scope` parsing; credential-free reservation diagnostics; concurrent acknowledgement workers respect reservations (one callback sent when capacity is 1).

**M2 limitations:** no authenticated live verification; the 500 ms p95 target remains a measurement objective, not a guarantee; reservation state is per-process and coordinated across independent clients only through `RateLimits.snapshot`/`adopt`; higher acknowledgement concurrency is opt-in and defaults to one worker.

## 0.15.0 M1 offline checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.15.0` from published `v0.14.0-preview` (`ba37bc3`). M1 is an offline checkpoint; no M2 work, authenticated live testing or publication was performed.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench apps/bdiscord-bench-effect apps/bdiscord-bench-scheduler` | `ok: check` |
| `blood lint ...` (same packages) | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=588 executed=588 passed=588 failed=0 skipped=0 refused=0` (578 v0.14.0 baseline tests preserved + 10 additive M1 tests) |
| Benchmarks | 44 preserved: 35 original + 6 effectful + 3 scheduler; baseline and candidate raw JSON in `docs/performance-baseline-0.15.0-m1-*.json` |
| Pooled HTTP feasibility | Blood 0.0.25 `http.Client.Reactor` against a local HTTP/1.1 keep-alive server: two sequential GETs returned `200/200`, `dials=1`, `reuses=1` |
| Standalone bot | `blood check` ok; `blood lint` 0 findings; `63/63` native tests preserved (separate private repository) |
| Live verification | Not performed for M1; the v0.14.0-preview guided live record remains historical |

**M1 scope delivered:** additive acknowledgement latency metrics (`AckLatencyMetrics`, `RunReport.ack_latency`, `RunReport.diagnostics_json()` `ack_latency` object); optional `HttpPoolMetrics` service with `Noop` and `Reactor` layers; additive `Client.run_report_controlled_effectful_with_pool_metrics` entry point; deadline-aware acknowledgement processing with a single HTTP attempt, known rate-limit waits only when they fit the remaining deadline, timeout capped to the remaining budget, no retry of ambiguous callbacks, and an acknowledgement claim gate for deferred interactions; one acknowledgement worker remains the default.

**M1 tests cover:** queue-wait and HTTP-duration buckets; known rate-limit wait that fits; known wait that exceeds the deadline (no HTTP); expired acknowledgement cancellation (no HTTP); ambiguous callback not retried; duplicate deferred acknowledgement claim suppressed; acknowledgement queue saturation; pooled reactor connection failure and dial counter; shutdown draining queued acknowledgements; credential-free diagnostics; effectful run integration with default no-op pool metrics.

**M1 limitations:** no live Discord latency measurement; the 500 ms p95 target is an objective, not a guarantee; connect/TLS/header phase timings are not exposed by the current `http.Client` service and are not reported; `ClientFetch` consumers keep the no-op pool metrics and remain compatible; higher acknowledgement concurrency is not enabled pending M2 atomic rate-limit reservations.

## 0.14.0-preview release (Windows x86-64, Blood 0.0.25)

Branch `develop/0.14.0`; M7 release on top of the M6 checkpoint. Published as the `v0.14.0-preview` GitHub pre-release. Focused offline and guided live verification completed on Windows x86-64; Linux and GitHub Actions remain unverified because the existing GitHub Actions billing restriction is unresolved.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: check` |
| `blood lint apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=578 executed=578 passed=578 failed=0 skipped=0 refused=0` (576 M6 tests preserved + 2 new M7 tests; full suite run 3 times) |
| `blood build --dev apps/bdiscord-cli -o bdiscord` | ok (`bdiscord 0.14.0`) |
| `blood build --dev apps/hello -o showcase` | ok |
| Benchmarks | 44 preserved: 35 original + 6 effectful + 3 scheduler; raw M7 runs in `docs/performance-baseline-0.14.0-m7.json`, `...-m7-effect.json`, `...-m7-scheduler.json` |
| Standalone bot | `blood check` ok; `blood lint` 0 findings; `63/63` native tests (49 original preserved + 14 new; run 3 times); build ok |
| Independent consumer | `blood pkg add` from local tagged repo: 6 verified dependencies; `blood check` ok; `blood lint` 0 findings; `7/7` tests (4 dependency + 3 consumer: effectful handler/state/REST/restart, background job, effectful event + immediate guard); build ok; run exit 0 |
| Source and Windows archives | fresh extraction verified; source archive check ok, lint 0 findings, `578/578` tests, both builds; Windows archive `bdiscord 0.14.0` and `showcase --demo` exit 0; SHA-256 checksums verified |

**M7 SDK scope delivered:** additive `ClientConfig.effectful_events`/`Client.effectful_events` opt-in routing of non-interaction Gateway events to `AppHandlers.event` in effectful runs (`READY`/`RESUMED` ingested but not dispatched; event replies delivered to `/channels/<channel>/messages`; event jobs counted in `RunReport.effect` without acknowledgement counters); additive default `HandlerRuntime` ops `begin_immediate`/`end_immediate`/`immediate_active`; `HandlerRuntime.Live` blocks mutating REST methods during `AckStrategy.Immediate` handler execution before callback confirmation with `RestOutcome.NotSent` and `error: "ack_pending"`.

**M7 SDK tests cover:** effectful `GUILD_MEMBER_ADD` event routing through `AppHandlers.event` with channel delivery; immediate acknowledgement blocking a mutating REST request before callback confirmation while the callback still completes.

**M7 standalone bot scope delivered:** durable guild configuration and runtime-configurable welcome messages without recompilation; durable warnings and audit history; permission- and hierarchy-checked moderation with confirmed REST results; dynamic tickets with duplicate prevention, ownership checks, closing, ambiguous-creation recovery and restart recovery; conditional background jobs with cooperative cancellation; persistent redacted file logging and shared rate limits across preflight/runtime; immediate acknowledgement used only for modal opening; deferred acknowledgement failure blocks moderation mutation.

**M7 standalone bot tests cover:** runtime config validation; welcome config persistence/restart/render; warnings/audit restart; moderation permission/hierarchy/success/partial-failure/ambiguous outcomes; ticket duplicate/ownership/close/restart/partial-failure/ambiguous/recover/not-found release; ticket reconcile job; conditional announcement job disabled/enabled/ambiguous/cancel; cooperative running-job cancellation; persistent redacted logging across restart; shared rate-limit suppression after preflight 429; effectful welcome event; effectful immediate modal open; effectful failed deferred ack blocking moderation; effectful concurrent ticket requests; effectful `AppHandlers.job` announcement.

**Final guided live verification (Windows x86-64, Blood 0.0.25):** a 10-15 minute guided Gateway and real-user interaction session was run against the dedicated test application and authorized test category. The standalone bot repository remains private and separate.

| Live check | Result |
| --- | --- |
| Interactions verified | `/runtime-status` (effectful handler), `/panel`, Refresh button, Welcome topic select, Feedback button, feedback modal open/submit, Close button, `/ticket-open`, duplicate `/ticket-open` rejection, `/ticket-close` with the optional `channel` option |
| Deferred response with confirmed REST | `/ticket-open` deferred acknowledgement, created the ticket channel through confirmed REST, and edited the original response; duplicate open rejected; `/ticket-close` deleted the ticket channel |
| Ticket channel scope finding | `/ticket-close` invoked inside the ticket channel was filtered by `ClientConfig.interaction_scope`; the intended flow in the configured interaction channel with the `channel` option passed |
| Initial modal follow-up failure and fix | First feedback modal submission was acknowledged (deferred type 5) but the follow-up edit failed because a modal submit's webhook `@original` points at the panel message and the ephemeral edit was rejected (HTTP 400). Standalone bot commit `7451f06` sends the feedback acknowledgement as an ephemeral follow-up; retest passed and the user confirmed the "Feedback received locally..." message |
| Acknowledgement latency | 18 interactions received and acknowledged, 0 failed, 0 expired. **Measured bot-side receipt-to-callback latency:** min 305 ms, median 420 ms, p95 941 ms, max 941 ms. **Estimated end-to-end latency** (interaction snowflake creation to callback accepted, using a measured monotonic-to-wall-clock offset): min 154 ms, median 298 ms, p95 804 ms, max 804 ms. The end-to-end figure is an estimate, not a direct client-side measurement |
| No expired interactions | `expired_jobs=0`, `ack_expired=0`, `ack_failed=0`; final guided session `acknowledgements_succeeded=4`, `acknowledgements_failed=0`, `deliveries_succeeded=3`, `deliveries_failed=0`, `ack_deferred=3`, `ack_immediate=1`, `unfinished_jobs=0`, `unfinished_acks=0`, `unfinished_effect_jobs=0`, `unfinished_background_jobs=0`; Gateway `connections=1 ready=1 acks=14 interrupted=false resume_sent=0 resumed=0 close=close_requested completion=stopped` |
| Cleanup | Temporary test messages, channels and 18 test commands deleted; pre-existing channel and 14 pre-existing commands preserved; no test processes; token hits in evidence 0; interaction tokens redacted from evidence logs |
| Tests/benchmarks preserved | SDK 578/578, standalone bot 63/63, 44 benchmarks (35 original + 6 effectful + 3 scheduler) |

**M7 limitations:** effectful event routing is opt-in and bypasses pure event routes when enabled; immediate acknowledgement cannot open a modal after a deferred acknowledgement and cannot perform `HandlerRuntime` REST mutations before callback confirmation, but `StateBackend` writes and direct `http.Client` calls are not gated; modal submit `@original` points at the message that opened the modal, so the standalone bot sends feedback as an ephemeral follow-up; `ClientConfig.interaction_scope` filters commands outside the configured interaction channel; `StateBackend.File` is single-file/single-owner with no cross-process lock; background persistence is not exactly-once; cancellation is cooperative; `Log.File` is synchronous and must not be called from Gateway heartbeat/acknowledgement paths; no SQL backend.

**Not verified for M7:** live Linux networking, GitHub Actions (jobs fail immediately with no steps because the existing billing restriction is unresolved), destructive moderation (stub tests only), a successful live warning against a real member (test data plus live permission/hierarchy denials), HTTP interaction signature verification, OAuth2 command permissions, voice/DAVE, TLS/crypto audit, and v0.15.0 work.

## Unreleased 0.14.0 M6 checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.14.0`; M6 commit on top of the M5 checkpoint. No publication, no authenticated Discord operations and no upstream compiler changes.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: check` |
| `blood lint apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=576 executed=576 passed=576 failed=0 skipped=0 refused=0` (566 preserved + 10 new M6 tests; full suite run 3 times) |
| `blood build --dev apps/bdiscord-cli -o bdiscord` | ok |
| `blood build --dev apps/hello -o showcase` | ok |
| Alternating baseline/candidate benchmarks (3 pairs) | baseline `5042f3a` vs candidate `693c517`: median **-0.60%** (18 faster, 17 slower), allocations unchanged; raw candidate run in `docs/performance-baseline-0.14.0-m6.json` |
| Separate 6 effectful benchmarks | median of 3 runs: `bench_effect_ack_strategy` 2.61 ns, `bench_effect_prepare_allow` 58.80 ns, `bench_effect_prepare_deny` 141.64 ns, `bench_rest_result_show` 106.68 ns, `bench_state_backend_memory_get` 37.87 ns, `bench_state_backend_memory_put` 278.55 ns; raw run in `docs/performance-baseline-0.14.0-m6-effect.json` |
| Separate 3 M6 scheduler benchmarks | median of 3 runs: `bench_background_tick_idle` 274.07 ns, `bench_background_tick_due` 491.05 ns, `bench_background_add_cancel` 21.11 ns; raw run in `docs/performance-baseline-0.14.0-m6-scheduler.json` |
| Independent Blood consumer package | `blood check` ok; `2/2` tests passed (M5 effectful handler + M6 background job) |

**M5 edge checks completed before M6:** failed/expired deferred acknowledgement gates handler execution (`ack_failed`, no protected operations); cooldown release is skipped when a REST attempt occurred so ambiguous/partially successful outcomes keep the cooldown; `AckStrategy.Immediate` provides the fast-response modal-opening path and the deferred-modal limitation is documented; autocomplete uses a dedicated bounded queue/worker and stays responsive while interaction workers are saturated; credential redaction and cooperative cancellation tests remain green.

**M6 scope delivered:** `BackgroundJobSpec`, `BackgroundJobInvocation`, `BackgroundJobOutcome`, `BackgroundJobResult`, `BackgroundJobInfo`, `BackgroundJobMetrics`; `BackgroundScheduler` service with `Local`, `Persistent` and `Noop` layers; `AppHandlers.job`; bounded 32-job/32-result capacity; configurable intervals, initial delays, `max_runs` and deadlines; coalesced missed intervals (no catch-up bursts); cooperative cancellation of scheduled and running jobs; conditional automation through `HandlerRuntime`, `StateBackend` and confirmed REST results; shared `RateLimits`; structured results/metrics on `RunReport.background` and `unfinished_background_jobs`; no automatic retries of ambiguous/failed/timed-out outcomes; optional bounded persistence through `StateBackend`; dedicated background queue/workers isolated from Gateway heartbeats, acknowledgements and interaction workers.

**M6 tests cover:** deterministic tick scheduling, coalescing and `max_runs`; capacity/validation and scheduled cancellation; persistent restart recovery and corrupt persisted state; persistent storage failure reporting; conditional automation and ambiguous REST outcome without retry; background jobs not starving heartbeat/interaction acknowledgements; cooperative cancellation of a running job; cooperative stop cancelling active work and reporting 4 unfinished queued jobs; queue saturation without catch-up burst; background job storage failure reporting.

**M6 limitations:** persistence is optional and bounded by `StateBackend` limits; it stores job specs/schedule state only (results/metrics are in-memory). Crash recovery may skip or repeat an occurrence; **exactly-once execution is not claimed**. Cancellation is cooperative (handlers must check `HandlerRuntime.is_cancelled(cancel)` or use cancellation-aware waits). Background workers are capped at 4 and queue at 256; scheduler capacity is 32 jobs. No automatic retry of ambiguous/failed/timed-out outcomes. No SQL backend; no live Discord verification.

**Benchmark investigation:** the M5 checkpoint's +5.3% reading was not reproduced under alternating baseline/candidate runs on the same host (median -0.60%, 18 faster, 17 slower, allocations unchanged), confirming host-load variance rather than a consistent regression. No improvement is claimed.

**Not verified for M6:** authenticated live Discord operations, publication, fresh consumer from a tag, Linux networking, GitHub Actions, standalone-bot migration, and M7 work.

## Unreleased 0.14.0 M5 checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.14.0`; M5 commit on top of the M4 checkpoint. No publication, no authenticated Discord operations and no upstream compiler changes.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: check` |
| `blood lint apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=562 executed=562 passed=562 failed=0 skipped=0 refused=0` (548 preserved + 14 new M5 tests; full suite run 3 times) |
| `blood build --dev apps/bdiscord-cli -o bdiscord` | ok |
| `blood build --dev apps/hello -o showcase` | ok |
| Existing 35 benchmarks | exit 0; final 3-run set median +5.3% vs 0.13.2 baseline (6 faster, 28 slower), allocations unchanged; high host-load variance (M4 worktree on same host gave median -6.6% vs M5); no improvement claimed; raw run in `docs/performance-baseline-0.14.0-m5.json` |
| Separate effectful benchmarks (6) | median of 3 runs: `bench_effect_ack_strategy` 2.72 ns, `bench_effect_prepare_allow` 57.50 ns, `bench_effect_prepare_deny` 156.28 ns, `bench_rest_result_show` 114.89 ns, `bench_state_backend_memory_get` 38.78 ns, `bench_state_backend_memory_put` 339.22 ns; raw run in `docs/performance-baseline-0.14.0-m5-effect.json` |
| Independent Blood consumer package | `blood check` ok; `blood test --engine native` 1/1 passed; verifies config read, state persistence, deterministic stub REST, actual result inspection and restart recovery |

**M5 scope delivered:** `AppHandlers` service router; `HandlerRuntime`/`HandlerRuntime.Live(token, config)`; validated `RuntimeConfig`; `RestOutcome`/`RestResult` with redacted `Show`; `HandlerMetrics`; `AckStrategy`/`effect_ack_strategy`; `EffectMetrics` on `RunReport.effect` and `RunReport.unfinished_effect_jobs`; effectful run entry points including `run_report_controlled_effectful_with_transport` for injected `RateLimits`/`GatewayTransport`. Policy preparation runs permission, checks, guards, middleware, ownership and cooldown before protected operations; cooldowns are released on failure, timeout, cancellation or saturation. Effectful workers are bounded (queue 1–1024, workers 1–4), duplicate interactions are rejected, autocomplete is never deferred, modal/component updates use type 6 only with a source message, and REST calls are single-attempt with confirmed success/failure/ambiguous/not-sent outcomes and no automatic retry of unsafe mutations. Existing pure handler APIs and all prior public APIs are unchanged.

**M5 tests cover:** end-to-end effectful run with config read, state persistence, confirmed REST result inspection, deferred ack and edit; permission denial before handler; middleware/ownership/cooldown denial before handlers; slow handler with heartbeat acknowledgements and callback-before-REST ordering; queue saturation safe overload; cooperative timeout cancellation without retry; autocomplete immediate reply and timeout empty choices without deferral; modal defer vs deferred-update based on source message; storage failure and cooldown release; concurrent interactions and duplicate protection; REST outcome classification and shared M2 rate-limit suppression; credential-redacted logging and `RestResult` body redaction; cooperative stop cancelling active work and reporting unfinished effect jobs.

**M5 limitations:** handler cancellation is cooperative (handlers must check `HandlerRuntime.is_cancelled(ctx.cancel)` or use cancellation-aware waits; forced termination is not possible); effectful REST calls are single-attempt and never automatically retry unsafe mutations; `Log.File` remains synchronous and must not be called from Gateway heartbeat/acknowledgement paths; effectful workers are capped at 4 and queue at 1024; no SQL backend; no live Discord verification.

**Not verified for M5:** authenticated live Discord operations, publication, fresh consumer from a tag, Linux networking, GitHub Actions, and M6–M7 scheduler/background-job SDK implementation.

## Unreleased 0.14.0 M4 checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.14.0`; M4 commit on top of the M3 checkpoint. No publication, no authenticated Discord operations and no upstream compiler changes.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: check` |
| `blood lint apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=548 executed=548 passed=548 failed=0 skipped=0 refused=0` (539 preserved + 9 new M4 tests; full suite run 3 times) |
| `blood build --dev apps/bdiscord-cli -o bdiscord` | ok |
| `blood build --dev apps/hello -o showcase` | ok |
| Benchmarks | 35 benchmarks, exit 0; median of 3 full-suite runs vs 0.13.2 baseline: median delta -1.84% (23 faster, 12 slower), allocations unchanged; raw run in `docs/performance-baseline-0.14.0-m4.json` |

**M4 scope delivered:** public `StateBackend` service with explicit `hydrate(now_ms)`; `StateBackendConfig` bounds (entries, key, value, total serialized size, default TTL) with a 4 MiB default file target; `StateBackend.Memory(config)` and `StateBackend.File(config)` reference layers; versioned JSON storage (`version: 1`); atomic writes via `std.sys.Fs.write_atomic`; fail-closed corruption/version/size/config handling; in-memory consistency on write failure; atomic increments with `u64.MAX` saturation; atomic conditional writes; TTL persistence across restarts; `StateStore` and all existing public APIs unchanged.

**M4 tests cover:** default 4 MiB config and validation; memory bounds/TTL/conditional writes/overflow/capacity; total serialized-size bound; file persistence and restart recovery with TTL expiry and prune; incompatible version and corrupt/duplicate-key files failing closed without overwrite; file bounds/capacity without truncation and oversized-file rejection; write failure via `std.sys.Fs.Empty` leaving memory unchanged; 4-task concurrent increments (40 total) and 4-task conditional claims (exactly one winner) persisted across restart; invalid config and unhydrated access.

**M4 limitations:** the file backend is single-file, single-owner; there is no cross-process lock, so multiple processes can overwrite each other's updates even though each write is atomic. Each mutation serializes the whole state document and rewrites the file atomically, so throughput is bounded by `max_total_bytes` and filesystem speed. The layer mutex is held during file I/O. No SQL backend is implemented or claimed. `hydrate` does not prune expired entries from disk; reads treat them as absent and `prune(now_ms)` removes and persists them.

**M5 integration concern (recorded, not changed in M4):** M3 `Log.File` writes synchronously and holds its layer mutex during file I/O. M5 must not call filesystem logging from Gateway heartbeat or acknowledgement paths; route logs through a bounded worker or non-blocking sink so filesystem latency cannot delay heartbeats or acknowledgements.

**Not verified for M4:** live Discord operations, publication, fresh consumer from a tag, Linux networking, GitHub Actions, and M5–M7 effectful handler/scheduler SDK implementation.

## Unreleased 0.14.0 M3 checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.14.0`; M3 commit on top of the M2 checkpoint. No publication, no authenticated Discord operations and no upstream compiler changes.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: check` |
| `blood lint apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=539 executed=539 passed=539 failed=0 skipped=0 refused=0` (528 preserved + 11 new M3 tests) |
| `blood build --dev apps/bdiscord-cli -o bdiscord` | ok |
| `blood build --dev apps/hello -o showcase` | ok |
| Benchmarks | 35 benchmarks, exit 0; median of 3 full-suite runs vs 0.13.2 baseline: median delta -0.765% (22 faster, 13 slower), allocations unchanged; raw run in `docs/performance-baseline-0.14.0-m3.json` |

**M3 scope delivered:** `Log.File(LogFileConfig)` and `Log.Stdio(min_level)` effectful layers implementing `std.Log` and `LogControl`; bounded JSON Lines file logging with configurable rotation; credential-field redaction; failure handling and synchronous flush barrier; `LogRecord.emit()` and `Client.log_effectful(...)`. Existing pure logging APIs and default `std.Log.Null` behaviour are preserved.

**M3 tests cover:** config validation bounds; redacted JSON Lines and flush; level filtering; rotation at `max_bytes` with retained-file bounds; 4 concurrent writers × 20 records with valid JSON lines and no loss; invalid config; malformed existing file (invalid UTF-8) failing closed without overwriting; filesystem failure via `std.sys.Fs.Empty`; stdio capture and filtering; `LogRecord.emit`/`Client.log_effectful`; silent `std.Log.Null` default.

**M3 limitations:** writes are synchronous (no background log queue or buffering); each append reads and rewrites the active file, so throughput is bounded by `max_bytes` and filesystem speed; the layer mutex is held during file I/O (serializing concurrent writers); rotation keeps plain files only (no compression); caller-provided message text is not auto-sanitized (credential-like field keys are redacted, matching the existing `LogRecord.redacted` contract); `flush()` is a synchronous barrier and returns false after a failed write.

**Not verified for M3:** live Discord operations, publication, fresh consumer from a tag, Linux networking, GitHub Actions, and M4–M7 effectful handler/storage/scheduler SDK implementation.

## Unreleased 0.14.0 M2 checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.14.0`; M2 commit on top of the M1 checkpoint. No publication, no authenticated Discord operations and no upstream compiler changes.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: check` |
| `blood lint apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=528 executed=528 passed=528 failed=0 skipped=0 refused=0` (520 preserved + 8 new M2 tests) |
| `blood build --dev apps/bdiscord-cli -o bdiscord` | ok |
| `blood build --dev apps/hello -o showcase` | ok |
| Benchmarks | 35 benchmarks, exit 0; median of 3 full-suite runs vs 0.13.2 baseline: median delta -0.21% (18 faster, 17 slower), allocations unchanged; raw run in `docs/performance-baseline-0.14.0-m2.json` |

**M2 scope delivered:** public `RateLimits` service and `RateLimitState` with separate bot/interaction/webhook books; `RateLimits.Local` and injectable `RateLimits.Shared`; shared REST/preflight/run entry points; `RateLimitState.diagnostics_json` counts only. Existing `WorkerLimits`/`RunLimits`, `Rest.book`/`Rest.adopt` and all existing REST APIs are preserved.

**M2 tests cover:** three-way book separation; bucket isolation and exact deadline expiry; concurrent observations across 4 tasks; bounded route/deadline caches (<=256 entries); preflight REST → worker HTTP sharing in both directions; shared sync preflight suppression; snapshot/adopt without shortening; injectable state isolation; credential-free keys and diagnostics; shared run entry validation.

**Not verified for M2:** live Discord operations, publication, fresh consumer from a tag, Linux networking, GitHub Actions, and M3+ structured logging layers.

## Unreleased 0.14.0 M1 checkpoint (Windows x86-64, Blood 0.0.25)

Branch `develop/0.14.0` from published `origin/main` `5042f3ab89472f602a59afd3ee17e411ca043aed` (`v0.13.2-preview`). No publication, no authenticated Discord operations and no upstream compiler changes.

| Check | Result |
| --- | --- |
| Effectful-router integration spike (isolated workspace `router-spike`, packages `core`/`runtime`/`app`) | `blood check` ok; `blood test --engine native` 7/7 passed, stable across 3 runs |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: check` |
| `blood lint apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=520 executed=520 passed=520 failed=0 skipped=0 refused=0` (507 baseline preserved + 13 new M1 tests) |
| `blood build --dev apps/bdiscord-cli -o bdiscord` | ok; `bdiscord --version` -> `bdiscord 0.13.2` |
| `blood build --dev apps/hello -o showcase` | ok; `showcase --demo` exit 0 |
| Benchmarks | 35 benchmarks, exit 0; median of 3 full-suite runs vs 0.13.2 baseline: median delta -2.425% (32 faster, 3 slower), allocations unchanged; raw run in `docs/performance-baseline-0.14.0-m1.json` |
| Public API | Additive only: sync modes/report/collisions, `RunReport.scope_filtered`, typed context-menu contexts/policy APIs |
| Credential hygiene | New code logs no tokens, interaction tokens or payloads; diagnostics add only counters |

**M1 scope delivered:** safe command synchronization (`SyncMode.Replace`, `CreateOnly`, `PlanOnly`, `SyncReport`, `CommandCollision`, `sync_guild_mode`, `sync_global_mode`, `plan_guild`, `plan_global`); interaction-scope diagnostics (`RunReport.scope_filtered`, `DispatchState.scope_filtered`, `DeliveryCount` scope counters); typed context-menu policies/cooldowns (`ContextMenuContext`, `Client.context_menu_typed`, `CommandModule.context_menu_typed`, `CommandModule.context_menu_policy`).

**Spike evidence:** single `AppHandlers` service router across independent packages; bounded dispatch workers with separate ack and heartbeat workers; slow 40 ms effectful operations did not block heartbeats or acknowledgements; permission/check/middleware/ownership/cooldown ran before effectful calls; storage failed closed on corruption, enforced bounds without truncation, used `std.sys.Fs.write_atomic`, recovered across restarts and survived concurrent writers; JSON Lines log redaction; bounded job concurrency, cooperative cancellation and no retry after destructive `RetryAfter`.

**Not verified for M1:** live Discord operations, publication, fresh consumer from a tag, Linux networking, GitHub Actions, and M2+ effectful handler/storage/logging/scheduler SDK implementation. `bench_middleware_dispatch` measured ~64% faster than the 0.13.2 baseline; this is recorded as an observed layout/compiler or baseline effect, not claimed as an optimization.

## v0.13.2-preview — Blood 0.0.25 toolchain compatibility (Windows x86-64)

Windows x86-64, Blood 0.0.25 (`#02fef4fd`, store vintage `#e480e909`), branch `release/0.13.2-preview` from the published `v0.13.1-preview` merge commit (`f9fdedc874a6b03fd1635327798a683070e01133`). This release is offline-verified and focused live-verified, and is published as the `v0.13.2-preview` pre-release; source and Windows archives and SHA-256 checksums are published with the release. Blood 0.0.24 remains available for comparison.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: check` |
| `blood lint apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=507 executed=507 passed=507 failed=0 skipped=0 refused=0` |
| `blood build --dev apps/bdiscord-cli -o bdiscord` | `ok`; `bdiscord --version` → `bdiscord 0.13.2` |
| `blood build --dev apps/hello -o showcase` | `ok`; `showcase --demo` exit 0; `showcase --plan 4 2 4` printed four shard rows |
| CLI demonstrations | 12 offline commands produced identical output to Blood 0.0.24 |
| Benchmarks | 35 benchmarks; median delta +0.02% vs Blood 0.0.24 (17 faster, 18 slower); allocations unchanged; see [PERFORMANCE.md](PERFORMANCE.md) |
| Fresh consumer from published tag | 6 verified dependencies; check ok; lint 0 findings; tests 5/5; build ok; run without token exits 2 |
| Fresh consumer lock | `bdiscord 0.13.2`, tag `v0.13.2-preview`, content hash `blake3:3da14194c903a925c7a188e9711fa4d1d4669c8c636fadf85364ccbd9f014860` |
| Published source and Windows archives | downloaded and verified; fresh extraction and SHA-256 checksums verified |
| Published assets | downloaded and SHA-256 verified; fresh consumer from public tag verified |
| Toolchain | Blood 0.0.25 Windows x86-64 archive SHA-256 `5a1b0c39c73243f5371d05e60f9f9880255f1d8e3b5069a86c4c77f4bf81b914` verified; Blood 0.0.24 retained |
| Dependency lock | `blood pkg update` updated 6 commits and 2 refs to v0.0.25 commit `427981f4d5a53da52eaa1f70b75170bd23c2de46`; all package content hashes unchanged |
| Public API | No changes; 507 existing tests preserved |
| CI configuration | Workflow updated to Blood 0.0.25 and pinned action commits; GitHub Actions is not currently running for this repository and was not run |
| Credential hygiene | Current tree, release artifacts and live logs scanned for tokens and private identifiers; none found |
| Live verification | Completed for v0.13.2-preview: 5-minute Gateway stability, controlled RESUME, representative slash/button/select/modal interactions; see below |

**Not verified for 0.13.2:** live Linux networking, GitHub Actions execution, voice/DAVE, OAuth2 command permissions, HTTP interaction signature verification and TLS/crypto audit. Unauthorized/permission-denial, autocomplete and module authorization checks were last live-verified for 0.13.1-preview; the 0.13.1-preview live verification record below remains historical.

## v0.13.2-preview — focused live verification (Windows x86-64)

Windows x86-64, Blood 0.0.25, package content hash `blake3:3da14194c903a925c7a188e9711fa4d1d4669c8c636fadf85364ccbd9f014860`. The authorized test guild was the bot's only guild; no other server was used. No existing member roles were changed and no rate limits were intentionally triggered.

| Check | Result |
| --- | --- |
| 5-minute Gateway stability | `connections=1 ready=1 acks=7 interrupted=false resume_sent=0 resumed=0 close=close_requested completion=stopped` |
| Unexpected reconnections | 0 |
| Delivery counters | `acknowledgements_succeeded=5 acknowledgements_failed=0 deliveries_succeeded=10 deliveries_failed=0 rate_limited=0 queue_saturated=0 expired_jobs=0 duplicate_interactions=0` |
| Unfinished work | `unfinished_jobs=0 unfinished_acks=0` |
| Task counters | `due=5 enqueued=5 skipped=0 saturated=0 cancelled=1 finished=0 timed_out=0` |
| Controlled RESUME | `connections=2 ready=1 acks=4 interrupted=true resume_sent=1 resumed=1 recovery_acks=2 close=close_requested completion=completed` — PASS |
| Representative interactions | AUTH button, AUTH select (`Alpha`), modal open and submit, and `/bloodverify note:hello` each ran once; protected REST actions executed once each; no duplicate interactions |
| Cleanup | temporary channel and temporary commands deleted; DM test message deleted; DM channel deletion attempted (Discord did not allow bot deletion); token hits in live logs: 0; no leftover live processes |

**Live permission-denial note:** the 0.13.2 focused run did not repeat unauthorized/permission-denial, autocomplete or module authorization checks; those were last live-verified for 0.13.1-preview. The 0.13.2 DM test message was deleted; the DM channel retains pre-existing unrelated messages and could not be deleted by the bot.

**Not live-verified for 0.13.2:** unauthorized/permission-denial, autocomplete and module authorization checks, live Linux networking, GitHub Actions, voice/DAVE, OAuth2 command permissions, HTTP interaction signature verification, TLS/crypto audit and live mid-run per-task cancellation. The 0.13.1-preview live verification record below remains historical.

## v0.13.1-preview — security and repository quality hotfix (Windows x86-64)

Windows x86-64, Blood 0.0.24, branch `hotfix/0.13.1-preview` from the published `v0.13.0-preview` commit (`994db5047b5d31a2521bdf562dfb47188ba02a83`). This hotfix is offline-verified and focused live-verified. It is published as the `v0.13.1-preview` pre-release; source and Windows archives and SHA-256 checksums are published with the release.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: check` |
| `blood lint apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=507 executed=507 passed=507 failed=0 skipped=0 refused=0` |
| `blood build --dev apps/bdiscord-cli -o bdiscord` | `ok`; `bdiscord --version` → `bdiscord 0.13.1` |
| `blood build --dev apps/hello -o showcase` | `ok`; `showcase --demo` exit 0; `showcase --plan 4 2 4` printed four shard rows |
| Baseline preservation | All 492 v0.13.0-preview tests remain present; 15 new Blood-native security regression tests added |
| Fresh consumer from published tag | 6 verified dependencies; check ok; lint 0 findings; tests 5/5; build ok; run without token exits 2 |
| Fresh consumer lock | `bdiscord 0.13.1`, tag `v0.13.1-preview`, content hash `blake3:52527d13d19392e09c5b8b50b57bc2a66d6074920dfbd4710e666ee8cf948389` |
| Published source and Windows archives | downloaded and verified; fresh extraction and SHA-256 checksums verified |
| Published assets | downloaded and SHA-256 verified; fresh consumer from public tag verified |
| CI configuration | Workflow updated to Blood 0.0.24 and pinned action commits; GitHub Actions is not currently running for this repository and was not run |
| README presentation | GitHub GFM render reviewed in a browser at 1280×900; relative links, logo path and external badge URLs checked |
| Documentation hygiene | Valid UTF-8, no mojibake or broken relative links; historical reports organized under `docs/history/` |
| Credential hygiene | Current tree and release artifacts scanned for tokens, private identifiers, personal paths and local stores; none found |
| Live verification | Completed for v0.13.1-preview: 15-minute Gateway stability, controlled RESUME, authorized/unauthorized component interactions, module permission checks, ownership, middleware and autocomplete; see below |

The 15 security regression tests cover: module guards on component routes; module middleware and failure handlers on component routes (including preservation of route-level guards and middleware); autocomplete parent checks; autocomplete parent middleware; sticker multipart CR/LF and boundary injection rejection; sticker audit reason header; structured log redaction for key/session/bearer/auth/webhook fields; `RestReply` Show body redaction and bucket sanitization; terminal sanitizer C1/bidi/zero-width/format handling; compacted live transport slot lookup; REST path traversal/control validation (including C1 controls); webhook token character validation; `Rest.get_cached` token-path bypass; bounded collector registration; and observation of every REST rate-limit attempt.

**Not verified for 0.13.1:** live Linux networking, GitHub Actions execution, voice/DAVE, OAuth2 command permissions, HTTP interaction signature verification, TLS/crypto audit and live mid-run per-task cancellation. The 0.13.0-preview live verification record below remains historical; the focused 0.13.1 live verification checklist and recorded results are in [LIVE-VERIFICATION.md](LIVE-VERIFICATION.md).

## v0.13.1-preview — authorized live verification (Windows x86-64)

Windows x86-64, Blood 0.0.24, package content hash `blake3:52527d13d19392e09c5b8b50b57bc2a66d6074920dfbd4710e666ee8cf948389`. The authorized test guild was the bot's only guild; no other server was used. No existing member roles were changed and no rate limits were intentionally triggered.

| Check | Result |
| --- | --- |
| 15-minute Gateway stability | `connections=1 ready=1 acks=22 interrupted=false resume_sent=0 resumed=0 close=close_requested completion=stopped` |
| Unexpected reconnections | 0 |
| Delivery counters | `acknowledgements_succeeded=19 acknowledgements_failed=0 deliveries_succeeded=22 deliveries_failed=0 rate_limited=0 queue_saturated=0 expired_jobs=0 duplicate_interactions=0` |
| Unfinished work | `unfinished_jobs=0 unfinished_acks=0` |
| Task counters | `due=15 enqueued=15 skipped=0 saturated=0 cancelled=1 finished=0 timed_out=0` |
| RSS (31 samples, 30 s) | first 9.71 MiB; max 12.72 MiB; at 10 min 12.70 MiB; final 12.71 MiB; 10 min to final +16 KiB; last 5 min -8 KiB |
| Controlled RESUME | `connections=2 ready=1 acks=5 interrupted=true resume_sent=1 resumed=1 recovery_acks=3 close=close_requested completion=completed` — PASS |
| Authorized component interactions | AUTH button, AUTH select (Alpha), modal open and submit, PERM check (Manage Guild), PERM admin (Administrator) and `/bloodverify note:hello` each ran once; protected REST actions executed once each; no duplicate interactions |
| Unauthorized component interactions | OWNER deny (ownership), MW deny (module middleware), GUARD deny (module guard), ROUTE MW (route middleware), ROUTE GUARD (route guard), EXACT deny (exact route module guard) and DM PERM deny (permission check) were rejected before handlers; handler runs 0; protected REST actions 0; failure handler messages observed |
| Autocomplete authorization | Authorized `/bloodauto_ok` returned `alpha`/`beta` suggestions and ran the handler once; `/bloodauto_deny` returned no choices with `CHECK_DENY`; `/bloodauto_mw` returned no choices with `MW_BLOCK`; denied handlers ran 0 times |
| Cleanup | temporary channel and temporary commands deleted; DM test message deleted; DM channel remains empty (Discord did not allow bot deletion); token hits in live logs: 0 |

**Live permission-denial note:** the authorized human user is the test guild owner and therefore has administrator permissions. Permission denial was verified in a temporary DM with the same authorized user, where `member.permissions` is 0; no roles were changed. The DM test message was deleted and the DM channel remains empty.

**Not live-verified:** live Linux networking, GitHub Actions, voice/DAVE, OAuth2 command permissions, HTTP interaction signature verification, TLS/crypto audit and live mid-run per-task cancellation.

## v0.13.0-preview — authorized live verification (Windows x86-64)

Windows x86-64, Blood 0.0.24, `v0.13.0-preview` candidate package code at `9a9fe818ad9bb554a3cb2fa8eef06a8d101d7cc79` (workspace docs HEAD `803fda2`). Authorized 60-minute soak used a previously authorized private test category (identifier redacted); the rotated token was read from a restricted local file and was not printed.

| Check | Result |
| --- | --- |
| 60-minute Gateway soak | `connections=1 ready=1 acks=87 interrupted=false resume_sent=0 resumed=0 close=close_requested completion=stopped` |
| Unexpected reconnections | 0 |
| Delivery counters | `acknowledgements_succeeded=10 acknowledgements_failed=0 deliveries_succeeded=64 deliveries_failed=0 rate_limited=0 queue_saturated=0 expired_jobs=0 duplicate_interactions=0` |
| Unfinished work | `unfinished_jobs=0 unfinished_acks=0` |
| Task counters | `due=60 enqueued=60 skipped=0 saturated=0 cancelled=1 finished=0 timed_out=0` |
| RSS (120 samples, 30 s) | first 11.80 MiB; max 12.27 MiB; at 10 min 12.25 MiB; final 11.00 MiB; 10–60 min growth **-1.25 MiB** |
| Callback request-start latency | min 666 ms; median 690 ms; **p95 718 ms**; max 718 ms across 10 callbacks |
| Original latency target | **MISSED** — 718 ms p95 vs 500 ms target (218 ms over) |
| Callback `http.Client.open` duration | 399–532 ms (separate post-start phase) |
| Controlled RESUME diagnostic | `connections=2 ready=1 acks=6 interrupted=true resume_sent=1 resumed=1 recovery_acks=4 close=close_requested completion=completed` — PASS |
| Cleanup | temporary channel and `/bloodverify` command deleted; token hits in live logs: 0 |

**Latency measurement distinction:** the 718 ms p95 is **interaction snowflake creation → callback request start** (`http.Client.open` start), using OS boot time plus the monotonic clock. It is **not** Discord-confirmed acknowledgement latency. The `http.Client.open` duration (399–532 ms) is a separate phase after request start; total to response headers was approximately 1065–1205 ms. Existing logs do not timestamp interaction receipt, so the pre-open split between Discord Gateway delivery, SDK dispatch/handler, acknowledgement queue/worker scheduling and HTTP client setup cannot be isolated without new instrumentation. No rate-limit suppression, queue saturation, expiry or duplicate interactions occurred. No production code change or broad optimization rewrite was made.

**Manual observations:** real `/bloodverify` slash command, button, select menu, modal open and modal submission were performed by the user. Deferred-plan edits/actions were observed (`Verified note=hello mw=1 count=1`, `Deferred action: hello`, `Verified note=cooldown1 mw=2 count=2`, `Deferred action: cooldown1`); a second invocation within 5 seconds showed the private cooldown message. The callback log recorded 10 requests total (8 during the guided interaction window and 2 later); the exact types of the two later callbacks were not independently identified.

**Not live-verified:** live mid-run per-task cancellation (pre-run cancellation and shutdown stop were verified), component `owner_param` binding (live routes used `Check.guild_only()`), structured log sink output, live Linux networking, GitHub Actions, voice/DAVE, OAuth2 command permissions, HTTP interaction signature verification and TLS/crypto audit.

## v0.13.0-preview — M7/M8 offline verification (Windows x86-64)

Windows x86-64, Blood 0.0.24, branch `develop/0.13.0` at `9a9fe818ad9bb554a3cb2fa8eef06a8d101d7cc79` (candidate tag `v0.13.0-preview` created only in a temporary local clone; not pushed or published). At the time of the M7/M8 offline checkpoint, no authenticated live testing had been performed; the authorized live results are recorded above.

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: check` |
| `blood lint apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench` | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello` | `picked=492 executed=492 passed=492 failed=0 skipped=0 refused=0` |
| `blood bench apps/bdiscord-bench --samples 10 --min-ms 200 --json` | 35 benchmarks, exit 0; raw results in `docs/performance-baseline-0.13.0-m6.json` |
| `blood build --dev apps/bdiscord-cli -o bdiscord` | ok; `bdiscord 0.13.0` |
| `blood build --dev apps/hello -o showcase` | ok; `showcase --demo` exit 0 |
| Fresh consumer from local candidate tag | 6 verified dependencies; check ok; lint 0 findings; tests 4/4; build ok; run without token exits 2 |
| Fresh consumer lock | `bdiscord 0.13.0`, commit `9a9fe818ad9bb554a3cb2fa8eef06a8d101d7cc79`, hash `blake3:14b723f36a95625dd557cb93fe98685b057aa6823ab578c29350badf01b871bc` |
| `examples/dx-tour` fresh consumer | check ok; lint 0 findings; build ok; offline run exit 0 |
| Existing examples (`minimal-bot`, `feature-tour`, `management-tour`) | 6 verified dependencies each; check ok; build ok; offline exits 2/0/0 |
| Package integrity | lock pins exact commit and content hash; no token stored in repository; fresh consumer without token exits 2 |
| Live 60-minute soak | **Not run**; checklist in `docs/LIVE-VERIFICATION.md`; requires separate authorization |

The 485 M5–M6 checkpoint tests remain present (0 missing); 7 new M7/M8 regression tests bring the total to 492. New tests cover the 32-task bound and cancellation recovery, `max_runs`, bounded `catch_up`, saturation recovery on the next interval, caller-provided log messages not being auto-sanitized, diagnostics counts, and task timeout/initial-delay validation.

**Offline vs live:** the M7/M8 checks above are offline. At that checkpoint no authenticated live testing, live soak, push, tag publication, release, billing change or v0.14.0 work had been performed; the authorized live soak is recorded above. Live Linux networking, GitHub Actions, voice/DAVE, OAuth2 command permissions, HTTP interaction signature verification and TLS/crypto audit remain unverified/separate.

## Historical verification records

Verification records for 0.12.1 and earlier are preserved in [docs/history/testing-0.4-to-0.12.md](history/testing-0.4-to-0.12.md).
