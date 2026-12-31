# Blood 0.0.28 compiler migration and local integration

> **Status:** **unpublished local development integration.** Blood 0.0.28 was migrated on branch
> `migration/blood-0.0.28` from `f0b8d80` and locally fast-forward integrated into
> `develop/0.17.0`; local rollback branch `rollback/develop-0.17.0-blood-0.0.26` preserves
> `f0b8d80`. The published `v0.16.0-preview` release remains on Blood 0.0.26 and is unchanged.
> No push, tag, publication or Discord credentials access occurred during the migration. The
> migration itself performed no live operation; a later separately authorized M7-C Phase C short
> encrypted playback smoke test passed under Blood 0.0.28 at `3709e5f` (audible confirmed, DAVE
> protocol 1, 938 equal frames, bounded clean shutdown; 17 temporary commands remain deployed and
> 14 pre-existing commands preserved), followed by focused offline diagnostics corrections. Blood
> 0.0.26 toolchain and all existing private M7-B/M7-C verification artifacts are preserved
> independently.
## 1. Official release change summary

- **Blood 0.0.27** (official notes and `UPGRADE.md` reviewed completely) introduces explicit
  `tls.Tls` and `crypto.Crypto` capabilities, removes `http.ClientTls`/`http.ClientTls.Native`/
  `http.Client.ReactorWithTls` and `tls.UnauditedStore`/`tls.UnauditedFromStore`, requires the
  backend to be provided once at `main` or `test` (`tls.Unaudited`, optional OpenSSL then, or
  fail-closed `tls.Disabled`), adds `tls.Server`/server operations and P-384, adds `jwt`/`pg`
  `crypto.Crypto` needs, requires root `Grant.source:`, tightens ownership/capability/`fork`/
  `provide`/`@deriver` checks, relaxes `std.Box` to linear types, adds default service-op params,
  adds `Ffi.archives`, and updates HTTP static-file/redirect behavior plus `http.h2.grpc_*`/MCP/etc.
- **Blood 0.0.28** (official notes and `UPGRADE.md` reviewed completely) replaces Linux-only
  OpenSSL crypto/TLS backends with cross-platform statically linked official AWS-LC + Argon2
  backends (`crypto.awslc`, `tls.awslc`) using pinned `Ffi.archives`; adds TLS 1.3 server support
  and related TLS helpers; makes `--read-only-store` allow on-demand pinned `Ffi.archives`
  fetches while `--frozen`/`--offline`/`BLOOD_OFFLINE=1` stay strictly offline; adds default OTLP
  User-Agent and MCP helpers; fixes compiler/LSP/audio/UI/performance items. Store/cache/wire/hot
  ABI versions are unchanged from 0.0.27.
- **Discord Blood exposure:** no direct `jwt`, `pg`, `sql.pg`, MCP, gRPC, OTLP, `bsqlite`,
  `sqlite`, raw `ClientTls`, `tls.UnauditedStore` or OpenSSL references exist in this repository.
  The migration affects explicit TLS capability/provider wiring, manifests/lockfile, preflight
  compiler check, CI pins/checksums and docs. No DAVE/libopus/FFmpeg/native provider changes were
  needed; `Ffi.archives` is not required by Discord Blood's optional dynamic-library providers.

## 2. Initial compatibility assessment (before source edits)

Official Windows x86-64 archive `blood-0.0.28-windows-x86_64.zip` was hash-verified against the
release notes and `SHA256SUMS.txt` (`sha256:096ab95093b94792736121437f43f5eed7a240d14030196c126db79dd1f6aa0b`)
before execution; `blood --version` reports `blood 0.0.28 (#905363dd, store vintage #b6a0044a)`.
Blood 0.0.26 remains executable independently.

1. Unmodified 0.0.28 `blood check .` / `blood check apps/bdiscord` rejected `workspace.blood`:
   `Grant needs a field 'source'` (root grants in `workspace.blood` and four standalone
   example manifests lacked `source:`). `package.lock` also rejected `http`/`verify` pinned to
   `refs/tags/v0.0.26` for toolchain 0.0.28.
2. After adding `source:` and running 0.0.28 `blood pkg update`/`pkg lock`, the first source
   errors were capability/provider wiring only:
   - `missing_provider`: `http.Client.Reactor`/`http.ClientFetch` layers need `tls.Tls` in
     `apps/bdiscord/m1_v015_tests`, `m6_v015_tests`, `apps/hello`, `apps/bdiscord-cli`,
     `examples/music-bot` plan and `examples/music-bot-production` main;
   - `service_wiring`: `GatewayTransport.Live`, `VoiceTransport.Live`/`LiveLoopback` live helpers
     and layers needed `needs { tls.Tls }`; `Client.start*`, `exec_words`, live `Client.run*`
     entry points propagated it; `m2_v014_tests` shared-run stub test needed `tls.Unaudited`;
     voice loopback test server function needed `needs { tls.Tls }`.
3. No references existed to removed `http.ClientTls`/`ClientTlsError`/`ClientTlsHost`/
   `ClientTlsRoots`/`ClientTlsStep`/`ClientTls.Native`/`ReactorWithTls`, `tls.UnauditedStore`/
   `UnauditedFromStore`, `tls.io.Stream.from_session`, `tls.io.Wire.step_client_handshake`, or
   OpenSSL providers. No ownership/linear-value, type, DAVE, audio/music or native-provider
   compatibility errors occurred. `blood lint` reported 0 findings after migration. No silent
   behavior changes from 0.0.28 (`otel` User-Agent, `std.cli.report`, UI/audio motion) affect
   Discord Blood's message/voice/audio paths.

## 3. Changes implemented

- **Toolchain/dependencies:** verified/extracted official Blood 0.0.28 into a dedicated versioned
  local toolchain directory (no PATH/global install). Updated `package.lock` via 0.0.28
  `blood pkg update`/`pkg lock`: `html`, `http`, `schedule`, `tls`, `tls.io`, `verify` move from
  `5e39bf1df33b` (`v0.0.26`) to `c3b7430d145e` (`v0.0.28`; hashes in `package.lock`). `verify`
  remains test-only.
- **Manifests/grants:** root `Grant` entries in `workspace.blood` and example manifests add
  `source:` (`.Blood` for first-party packages; no first-party grant needed `.Git`). Added
  `Dep { name: "tls", source: .Blood, caps: [.Fs] }` to `apps/bdiscord`, `apps/bdiscord-voice`,
  `apps/bdiscord-cli`, `apps/hello`, `examples/music-bot`, `examples/music-bot-production` and
  `examples/minimal-bot`; removed conflicting transitive `bdiscord -> http -> tls` grants in
  workspace/examples where `tls` became a direct dependency.
- **Core Gateway/Voice transport:** `apps/bdiscord/transport.blood` adds `tls.Tls` to
  `GatewayTransport.Live`, `live_remove_slot`/`live_transport_shutdown`;
  `apps/bdiscord-voice/transport.blood` adds `tls.Tls` to `VoiceTransport.Live`/
  `LiveLoopback` and all live helper functions (`live_voice_connect`, send/next/close/abort/
  shutdown), because `http.WsConn`/socket operations now require it.
- **Public entry points:** `apps/bdiscord/workers.blood` adds `tls.Tls` to live
  `Client.run*`/`run_managed`/`run_report*`/`run_controlled*`/`run_effectful*`/`gateway_run`
  functions (fake-transport functions unchanged); `apps/bdiscord/api.blood`
  `Client.start`/`start_controlled` and `apps/bdiscord/main.blood` `exec_words` propagate
  `tls.Tls`. `apps/hello/main.blood`/`recovery.blood` and production
  `run_production_live_until`/`run_production_live_main` add `needs { tls.Tls }`.
- **Root providers:** CLI (`apps/bdiscord-cli/main.blood`), `apps/hello/main.blood`, minimal-bot,
  `examples/music-bot` plan and `examples/music-bot-production/main.blood` provide
  `tls.Unaudited` in the same root `provide` block as `http.ClientFetch`/`Client.Reactor`; tests
  using `http.Client.Reactor` and the voice live loopback test provide `tls.Unaudited` locally.
- **Preflight:** `examples/music-bot-production/preflight.blood` now accepts `blood 0.0.28` and
  rejects 0.0.26/0.0.25; `preflight_tests.blood` updated. Historical M7-B/M7-C live evidence was
  produced under Blood 0.0.26 and is not reclassified.
- **Regression tests:** `apps/bdiscord/tls_provider_tests.blood` (five tests) covers the
  `tls.Disabled` fail-closed regression (`http.TlsErrorKind.Disabled` on a reachable local TCP
  peer), the `tls.Unaudited` `http.ClientFetch` loopback request, and controlled localhost HTTPS
  integration coverage using synthetic in-test P-256 certificates and an isolated in-process
  `std.sys.TlsRoots` test layer (no system trust-store changes, no validation disabling): a
  successful HTTPS exchange with correct hostname SAN, wrong-hostname rejection mapped to
  `TlsErrorKind.HostnameMismatch`, untrusted-root rejection mapped to `TlsErrorKind.UnknownCa`,
  and repeated fresh-scope success/failure cycles asserting `ClientFetchCtrl.open_body_count()`
  returns to 0 and the provider remains reusable. `tls.Unaudited` remains unaudited; no audited
  TLS or production security is claimed. All 918 prior tests preserved, plus five
  TLS/HTTPS-provider tests, two deferred-component regressions, one production player-config
  regression, and newly included CI coverage for pure `examples/m52-help`,
  `apps/bdiscord-voice-interop` rollover and the explicit `examples/music-bot-core` step: final
  integrated verification main pure/offline lane **908/908**, explicit music-bot-core pure
  **10/10** (**918** pure/offline), strict native **22/22** (**940** distinct executions; includes
  the post-smoke strict JSON diagnostics and lifetime counter regressions).
- **Examples/docs/CI:** added the four standalone non-workspace examples (`examples/dx-tour`,
  `feature-tour`, `management-tour`, `minimal-bot`) as Blood 0.0.28 workspace members with local
  `.Path` dependencies and removed stale pre-0.0.28 manifest grants/published-tag claims;
  verified each as an independent consumer against a fresh local
  0.17.0 snapshot (lock 6 deps, check/lint/build pass; offline tours run; minimal-bot exits 2
  without token). Corrected `docs/WORKSHOP.md` compiler version and rewrote INSTALL/README/
  minimal-bot/example instructions to separate the unreleased Blood 0.0.28 local-snapshot flow
  from the published Blood 0.0.26 `v0.16.0-preview` flow; no tag/dependency was published.
  `.github/workflows/ci.yml` pins Blood 0.0.28 Linux/Windows downloads/checksums
  (`6722f48e...` Linux, `096ab950...` Windows), reconciles check/lint over every workspace and
  standalone example, adds `examples/m52-help` and `apps/bdiscord-voice-interop`'s pure rollover
  test to the pure test lane, adds an explicit `examples/music-bot-core` pure step so its 10
  tests are not omitted by multi-target selection, and keeps interop's real-provider native test
  and all native-provider jobs in trusted push/dispatch runs. Consumer smoke manifests use
  `source:` grants, direct `tls` dependency and `tls.Unaudited`. Updated README badge/
  requirements, INSTALL/QUICKSTART/CONTRIBUTING/SECURITY/PLATFORM-SUPPORT/API/COMPATIBILITY/
  TESTING/PERFORMANCE/VOICE/MUSIC/THREAT-MODEL/ARCHITECTURE/ROADMAP/INDEX/MIGRATION/CHANGELOG,
  M7B/M7C/M7-live-plan, production/music/minimal-bot READMEs, plus the new M7-D plan. Historical
  `v0.16.0-preview` release notes/live record and 0.0.26 migration record remain accurate and
  unchanged.

## 4. Public API / consumer compatibility

- Existing REST, Gateway, voice, DAVE, audio, music, CLI, derived-command and simulator APIs
  are unchanged. The unavoidable source-compatibility impact is Blood 0.0.27/0.0.28's explicit
  `tls.Tls` capability requirement: live `Client.start*`/`run*`/`exec_words`/`gateway_run` and
  `GatewayTransport.Live`/`VoiceTransport.Live`/`LiveLoopback` layers now carry
  `needs { tls.Tls }`; any helper calling them must thread that need and root `main`/`test`
  must provide a `tls.Tls` layer. Existing stub/fake-transport entry points do not require
  `tls.Tls`.
- Consumer manifest changes: add `Dep { name: "tls", source: .Blood, caps: [.Fs] }` if naming
  `tls.Unaudited` (or optional `tls.awslc`), add `source:` to root `Grant`s, remove stale
  transitive `Grant { via: ["bdiscord", "http", "tls"], ... }` when adding direct `tls`, and add
  `tls.Unaudited` to the root provider block. Exact minimal manifest/source is in
  [INSTALL.md](INSTALL.md) and `examples/minimal-bot/`.
- Independent consumers tested against local snapshot `7b0d22d`: core (6 deps), voice (7), Opus
  (8/FFI), DAVE (8/FFI), FFmpeg (8) all lock/check/lint/test/build pass and run with expected
  output; isolated 76-test standalone bot (6 deps) passed check/lint/build and **76/76** tests
  after applying the same manifest/provider migration in the temporary copy only. Original
  private bot, launchers and M7-B/M7-C evidence untouched.

## 5. TLS and cryptography provider assessment

| Option | Compatibility/consumer requirements | Native/offline implications | Assessment |
| --- | --- | --- | --- |
| **Pure-Blood `tls.Unaudited`** (selected default for CLI/tests/examples) | `Dep { name: "tls", source: .Blood, caps: [.Fs] }`; provide `tls.Unaudited` at root; `std.sys.TlsRoots` still supplies roots (platform roots live or `Empty` in tests); no extra native libraries or FFI grants. Same pure-Blood TLS 1.3/X.509 code used before the 0.0.27 capability refactor; supports Discord HTTPS/WSS with existing certificate/hostname/time validation. | Zero additional native dependencies; works in offline builds using the compiler's `.Blood` package lock; no `Ffi.archives` fetch. Same unaudited pure-Blood cryptography/TLS limitation as before. | **Recommended default for this migration**: minimum technically correct change, preserves optional-provider isolation and offline reproducibility, no new binary-size/runtime dependency. |
| **Official `tls.awslc` + `crypto.awslc`** (optional opt-in, not promoted to default) | Add `Dep { name: "crypto.awslc", source: .Blood, allow_ffi: true }` and `Dep { name: "tls.awslc", source: .Blood, allow_ffi: true, caps: [.Fs, .Random] }` plus `tls`/`crypto` deps, root FFI grant for `blood_tls_*`/`blood_crypto_*` symbols, and provide `crypto.awslc.Sys`/`Live`, `tls.awslc.Sys`/`Live`. `tls.awslc` implements TLS 1.3 client and server, SAN-only DNS/IP, strict path/expiry checks, ALPN, P-384, record/idle caps, no session tickets, pinned static AWS-LC (`v5.19.0`) + Argon2 (`20190702`) archives via `Ffi.archives`. AWS-LC lacks `RsaPssPss*` explicit schemes; PBKDF2 > `INT_MAX` iterations returns `InvalidParams`. | Cross-platform pinned targets: `linux-x64`, `linux-arm64`, `macos-arm64`, `macos-x64`, `windows-x64`, `ios-arm64`, `ios-sim-arm64`, `android-arm64`; archives download from official `anoma.ly` URL on first build/fetch into `v1/pkgs/native/<sha256>/` (shared cache) or can be prefetched with `blood pkg fetch` when lock exists; `--frozen`/`--offline`/`BLOOD_OFFLINE=1` stay strictly offline and fail closed if archive is absent. Static linking removes system OpenSSL/CMake/NASM/Perl/Go requirements and dynamic libssl/libcrypto; binaries will grow due to statically linked AWS-LC/Argon2 and add FFI/native archive license/attribution obligations (upstream AWS-LC/Argon2 notices and shim source in `pkg/crypto/awslc`, `pkg/tls/awslc`). | **Validated as optional provider option from official 0.0.28 source/manifests; not made mandatory and not built/measured locally in this minimal migration.** Recommended for a separate future decision if native TLS/crypto performance or a non-unaudited pure-Blood path is desired (AWS-LC itself remains officially early/unaudited and bindings are unaudited). |
| `http.ClientTls` / `tls.UnauditedStore` / OpenSSL (`tls.openssl`, `crypto.openssl`) | Removed upstream in 0.0.27/0.0.28. | N/A | Not usable; no references existed in Discord Blood. |
| `tls.Disabled` | Plaintext-only/local tests; fails every TLS operation with `tls.Error.Disabled`. | No native dependency. | Supported fail-closed layer for tests/plaintext-only contexts; regression-tested. |

No alternative cryptographic algorithms or custom cryptography were added. Certificate validation,
hostname/SAN verification, time checks and encryption readiness remain enforced by Blood's
providers; `tls.Disabled` never falls back to plaintext on `wss://`/`https://` requests.

## 6. Native dependency compatibility

- Official `libdave` v1.3.0 and `libopus` 1.6.1 dynamic-loading shims/providers compile and
  pass all strict native tests under Blood 0.0.28 (`bdiscord_voice_dave`, `bdiscord_voice_opus`,
  `bdiscord_voice_interop`, `bdiscord_voice_workload`, production composition): **22/22**.
- FFmpeg optional CLI bridge compiles/tests unchanged; no FFmpeg executable install/system-wide
  dependency was needed/performed (test fixture/missing-dependency behavior unchanged).
- No `Ffi.archives` entries needed for libdave/libopus (they remain dynamically loaded installed
  libraries verified by SHA-256/version); AWS-LC `Ffi.archives` are isolated to optional
  `tls.awslc`/`crypto.awslc` and not pulled by basic SDK consumers.
- Missing-provider negative behavior remains fail-closed; all native provider libraries were
  copied into the isolated worktree's ignored vendor paths only for local offline testing.

## 7. Verification and performance comparison

All measurements are Windows x86-64, same host, offline/no Discord network; host variance applies.

| Metric | Blood 0.0.26 baseline | Blood 0.0.28 migration |
| --- | --- | --- |
| Full suite | **918** (896 pure + 22 strict native) | main pure lane **908** + explicit music-bot-core pure **10** (**918** pure/offline) + strict native **22** = **940** distinct executions (preserves prior tests; adds TLS/HTTPS, deferred-component, production-config, strict-JSON-diagnostics and lifetime-counter regressions plus newly included interop pure/m52-help/core coverage) |
| Core / voice tests | core pure 723; total 918 | core pure **730** (incl. five TLS/HTTPS tests and two deferred-component tests); full suite **940** distinct incl. explicit core/m52-help/interop pure coverage; production **27 pure + 1 native**; voice **115/115** |
| Production / voice / music-bot | 26 / 113 / 7 | 27 / 115 / 7 |
| Benchmarks preserved | 57 core + 30 voice = 87 | 57 core + 30 voice = 87 |
| Clean CLI build (fresh compiler DB, PollTasks) | **7,212 ms**, peak WS **1,088.5 MB** | **5,410 ms**, peak WS **1,106.5 MB** |
| Incremental CLI build (touch edit) | **2,000 ms**, peak WS **139.1 MB** | **1,767 ms**, peak WS **133.5 MB** |
| CLI `--dev` binary size | **5,752,320 bytes** | **5,830,656 bytes** (+78,336 / +1.36%) |
| Showcase `--dev` binary size | **4,743,680 bytes** | **4,826,624 bytes** (+82,944 / +1.75%) |
| Warm full pure-test wall time (3 samples) | 14.57, 16.16, 14.63 s | 18.47, 16.88, 18.31 s (median 18.31 vs 14.63 s; single-host noise/run order, not an improvement claim) |
| Benchmark 3-run medians (57 core) | baseline | median per-benchmark delta **-2.97%** (42 faster / 15 slower) |
| Benchmark 3-run medians (30 voice) | baseline | median per-benchmark delta **-2.89%** (23 faster / 7 slower) |
| Allocation counters | baseline | unchanged on 82/87 benchmarks; 5 core file/journal/log benchmarks measured lower alloc/heap bytes under 0.0.28 |
| Workload runner overall | `ok=true`, CPU **22.685%**, elapsed **6.819 s** | `ok=true`, CPU **21.414%**, elapsed **6.786 s** |
| Native workload (3 guilds, 121 frames) | ok, 14 contexts/6 DAVE sessions closed, elapsed 337 ms | ok, 14 contexts/6 DAVE sessions closed, elapsed 338 ms |
| Poll-budget 1/3/5/10/16/31 tick median us | 1754/5022/6904/8214/9605/13531 | 1814/5146/6719/7598/8941/12715 |
| Poll-budget fairness/deadlines/cleanup | 0 ms spread, 0 missed, gap 21 ms, drift 1 ms | 0 ms spread, 0 missed, gap 21 ms, drift 1 ms |
| 600 s offline soak | `ok=true`, 90,078 frames, 0 underruns, 3 overruns, max drift 359 ms, 840 missed deadlines (historical M7-C run; [`soak-0.17.0-migration-0.0.26.json`](soak-0.17.0-migration-0.0.26.json)) | `ok=true`, 90,138 frames, **0 underruns/0 overruns**, drift median/p95/p99/max **5/9/10/22 ms**, 3 missed deadlines (0.0033%), 0 dropped/skipped/failed, 726 contexts closed/0 active, CPU 1.095% avg (host-variance difference; no improvement claim; [`soak-0.17.0-migration-0.0.28.json`](soak-0.17.0-migration-0.0.28.json)) |
| In-repo REST/direct benchmark samples | `json_decode` 157.0 ns, `json_string` 11.6 ns, `multipart_build` 338.2 ns | `json_decode` 155.2 ns (-1.2%), `json_string` 10.9 ns (-6.4%), `multipart_build` 321.7 ns (-4.9%) |
| Gateway samples | `event_parse_chunk` 1892.9 ns, `ingest_message` 1958.0 ns | `event_parse_chunk` 1943.9 ns (+2.7%), `ingest_message` 1841.6 ns (-6.0%) |

The benchmark deltas are small, mixed-direction, single-host measurements with host-load
variance and a compiler-version difference; no broad speedup claim is made. Raw benchmark JSON
files for both toolchains are kept as migration evidence; the 5 allocation changes are in
`bench_log_async_emit_append`, `bench_log_file_append`, `bench_state_file_put`,
`bench_state_journal_put` and `bench_state_journal_put_durable` (lower counts/bytes under
0.0.28).

Final integrated M7-C reruns after the production-config, deferred-component and soak-metric
corrections preserve **87/87** benchmarks (`ok=true`; raw
[`performance-baseline-0.17.0-m7c-0.0.28-core.json`](performance-baseline-0.17.0-m7c-0.0.28-core.json)
and [`...-voice.json`](performance-baseline-0.17.0-m7c-0.0.28-voice.json)), report workload
`ok=true` with CPU avg **21.271%** over **6.758 s** (raw
[`workload-0.17.0-m7c-0.0.28.json`](workload-0.17.0-m7c-0.0.28.json)), and record a corrected
1800-second wall-clock offline soak with the effective production player config (`ok=true`, raw
[`soak-0.17.0-m7c-0.0.28.json`](soak-0.17.0-m7c-0.0.28.json)): 3 guilds, **269,721** frames, 0
underruns, 51 overruns, original-deadline lateness median/p95/p99/max **5/9/21/503 ms**,
post-recovery max drift **196 ms**, 2,835 missed deadlines (1.05%), 0 dropped/skipped/delayed/
failed tracks, 2,160 bounded contexts closed/0 active, clean final cleanup, CPU avg 1.102%.
The soak is synthetic in-process codec/sink + synthetic stream provider, not live
Discord/native-provider audio; observed outliers are reported without asserting a
host-scheduling cause or claiming improvement over the earlier 600-second migration run.

Post-smoke focused diagnostics corrections (accepted Phase C, Blood 0.0.28): fixed the missing
`timing` object closing brace in `ProductionDiagnosticsSnapshot.json` and added strict
full-record JSON parser regressions across lifecycle/failure/redaction/emitted records (also
JSON-encoding `ProductionSafetyStatus.stop_reason`); added persistent per-guild lifetime counters
across stop/destroy/leave/shutdown (`PlayerManager`/`MusicRuntime.lifetime_metrics`) and exposed
current-track `timing` vs session `lifetime` separately in production diagnostics with
deterministic overrun tests; reconciled the smoke test's 938 equal frames played/encrypted/sent
(18.76 s at 20 ms/frame) to manual command timing/sampling rather than counter discrepancy; and
updated the M7-C checklist A1/A2/E2/slash-vs-deferred/panel Refresh/test-count documentation.
Final offline counts after these corrections: main pure lane **908/908** + explicit
music-bot-core pure **10/10** (**918** pure/offline) + strict native **22/22** (**940** distinct),
production **27 pure + 1 native**, voice **115/115**, **87** benchmarks preserved. No playback
scheduling change or new long soak was required.

## 8. Documentation/CI and rollback

- CI workflow compiler pins/checksums now target Blood 0.0.28 (`v0.0.28` Linux/Windows URLs and
  official SHA-256; consumer smoke manifests updated). The check/lint inventory now includes all
  workspace and standalone examples; the main pure test lane includes `examples/m52-help` and
  `apps/bdiscord-voice-interop`'s pure rollover test, with an explicit `examples/music-bot-core`
  pure step so its tests are not omitted by multi-target selection; native-provider tests remain
  in trusted push/dispatch jobs (not in the untrusted pure lane). Workflow was not executed on
  GitHub (billing restriction; no settings changed).
- Rollback: `f0b8d80` is preserved unchanged on local branch
  `rollback/develop-0.17.0-blood-0.0.26` and in the preserved Blood 0.0.26 toolchain. To roll
  back locally, reset/checkout the integrated branch to that rollback branch/commit (without
  touching user changes or pushing), then re-run Blood 0.0.26 `blood pkg lock`/`check` as needed.
  Blood 0.0.26 and all private M7-B/M7-C artifacts are independent of the migration worktree and
  0.0.28 toolchain; the migration worktree may be removed if no longer needed.
- Optional future improvements (not performed; unrelated refactors deferred): use `tls.awslc`/
  `crypto.awslc` selectively behind a documented consumer opt-in if native TLS/crypto performance
  or non-pure-Blood backend is required after its own audit/benchmark/license review; evaluate
  Blood 0.0.27/0.0.28 linear/resource and `Ffi.archives` improvements for optional provider
  packaging; consider service-op default parameters/typed `fork` in future maintainability work;
  do not replace official `libdave`/`libopus` or refactor unrelated SDK code merely because new
  compiler features exist.
