# Blood 0.0.29 compiler migration

> **Historical test-count clarification (added during v0.18.0-preview release preparation):** the record below is preserved. Its reported **942 executions** correspond to **932 unique tests** = **910 pure/offline** + **22 strict native**; the explicit `examples/music-bot-core` step (10 tests) repeated tests already included in the 910-test main pure/offline lane. Current-facing accounting is corrected in [TESTING.md](TESTING.md) and [release-notes-0.18.0-preview.md](release-notes-0.18.0-preview.md).

> **Status:** **published as the `v0.17.0-preview` GitHub pre-release.** The migration was
> implemented on release branch `feat/voice-audio-0.17.0`, based on `develop/0.17.0` at
> `8ce1147deb8089b308d81c9fe77462048d684e0b` and cleanly merged with `origin/main`
> (`b346894aba08133944fa62a6eaaf44ca5bde6a47`) at `4f0edd6`. Local rollback branch
> `rollback/develop-0.17.0-blood-0.0.28` preserves `8ce1147`. The previous `v0.16.0-preview`
> release remains on Blood 0.0.26 and is unchanged. Core SDK/CLI/showcase/core-benchmark and
> optional voice/audio/music package versions are aligned to `0.17.0`. No live Discord operation
> has been performed under Blood 0.0.29. Blood 0.0.28 and 0.0.26 toolchains remain available in
> separate versioned local directories; no global PATH or system install was changed.

## 1. Official release and toolchain verification

- Official Blood **0.0.29** Windows x86-64 archive `blood-0.0.29-windows-x86_64.zip` was
  downloaded and verified against the official `SHA256SUMS.txt`:
  `d171ec135ccffc0ef69a218c25bcb349578775ad614adc26799cbc832d1388bb`. Extracted binary
  `blood --version` reports `blood 0.0.29 (#1d5852f2, store vintage #0a10e4f8)`.
- Official `UPGRADE.md` was verified against the release checksums:
  `9f085a314f563451457ccfb4f6b19a84758a0cff08388e2edea7af7c963f7492`. Official source
  release commit: `e81cbcb1b714fe58b5f7105029795fb685385674` (`v0.0.29`).
- Official Linux x86-64 archive checksum (for CI pinning, not locally executed):
  `9b79537d6096747979ea1d63d92a14aacd4a041ab8e1b4c6e8e74329ab421083`.
- `blood rewrite` is unavailable on Windows ("requires Linux or macOS on a live filesystem"),
  so the 0.0.29 migration rules in `UPGRADE.md` were reviewed manually before editing. Full
  36-package `blood check` and `blood lint` passed after the source changes below.

## 2. Relevant upstream changes in Blood 0.0.29

- **`std.os.Fd` ownership and virtual descriptors:** raw descriptor round-tripping with
  `std.os.from_raw`/`std.os.into_raw` required FFI/`std.os.Libc` access, and virtual descriptors
  are represented as `std.os.Fd` (negative raw descriptors in simulated layers). Pure-Blood
  voice code must not gain an FFI dependency just to keep an open file handle.
- **`std.Log.Sim`:** a new simulation layer (`std.Log.Sim` with `std.sim.Log.events()`,
  `records()`, `len()`, `clear()`) captures effectful `std.Log` records without file I/O and
  makes redaction behavior directly testable.
- **`@sealed`, impl/layer visibility and package-scoped impl keys:** `pub`/`priv` on `impl`
  methods and `layer` operations is rejected; bare/`@derive` impl blocks referencing private
  declarations become package-hidden; `impl` keys are package-scoped. No source changes were
  required in this repository beyond the already clean check result.
- **Manifests/installer:** `Ffi.links` accepts per-target `Link` entries while legacy
  `Ffi.{common,macos,linux,windows}` sections remain accepted during cutover; no manifest
  rewrite was required. Local `file://` Git sources used transitively by voice/provider
  consumers require `BLOOD_PKG_ALLOW_LOCAL=1` during local consumer testing; this is a local
  test convenience, not a publication path.
- **Networking/crypto/other:** IPv6 HTTP dialing, pooled TLS 1.3 socket reuse and RSA/ECDSA
  crypto additions change no Discord Blood paths directly; this repository still uses
  pure-Blood `tls.Unaudited` for CLI/examples/tests and does not add custom cryptography or
  mandatory AWS-LC/native TLS. No removed API references (`http.ClientTls`,
  `tls.UnauditedStore`, `http.Client.ReactorWithTls`, etc.) existed in the tree.

## 3. Changes implemented

- **Lockfile:** `blood pkg update` under 0.0.29 moved the six official `.Blood` packages
  (`html`, `http`, `schedule`, `tls`, `tls.io`, `verify`) from `c3b7430d145e` (`v0.0.28`) to
  `e81cbcb1b714` (`v0.0.29`, content hashes updated in `package.lock`). `verify` remains
  test-only.
- **Owned stream descriptors:** `apps/bdiscord-voice/audio_stream.blood` replaces
  `StreamSlot.fd_raw: i32` with owned `Option<std.os.Fd>`. Open/read/replace/dispose paths use
  linear cleanup (`stream_dispose_slot`, `stream_prepare_source`) and close descriptors on
  every error path; closed slots are disposed after replacing them out of the provider table.
  No FFI capability, `std.os.Libc` import or raw-descriptor conversion was added to pure
  `bdiscord_voice`, preserving the optional native provider boundary.
- **Numeric command-schema comparison:** `apps/bdiscord/sync.blood` now compares numeric
  option bounds (`min_value`, `max_value`, `min_length`, `max_length`) semantically through
  `schema_number`/`same_schema_number` instead of raw JSON number text. This fixes false
  `schema_diff` collisions such as Discord returning `0.0`/`200.0` while the local builder
  emits compact `0`/`200` (observed in private M7-C Phase D preview evidence for `/volume` and
  `/seek`; no live deployment was performed). A new regression in
  `apps/bdiscord/m1_v014_tests.blood` covers equivalent bounds and a real changed bound.
- **Effectful logging coverage:** `apps/bdiscord/m3_v014_tests.blood` adds a `std.Log.Sim`
  test verifying redacted credential fields, verbatim safe fields, level filtering and
  `std.sim.Log` event counts for `LogRecord.emit()` and `Client.log_effectful`; existing
  nested/null logging tests remain intact.
- **Preflight/CI:** `examples/music-bot-production/preflight.blood` and its tests now require
  `blood 0.0.29` (rejecting 0.0.28/0.0.26). `.github/workflows/ci.yml` pins the official
  0.0.29 Linux (`9b79537d...`) and Windows (`d171ec13...`) archives in all jobs; hosted
  Actions remains unavailable because of the existing billing restriction.
- **Docs:** README badges (Blood 0.0.29, verified test count), requirements, installation,
  migration, compatibility, testing, performance, platform-support, security, contributing,
  example READMEs and changelog updated; published `v0.16.0-preview` (Blood 0.0.26) and the
  historical M7-B (0.0.26) / M7-C Phase C (0.0.28) live records remain clearly labeled.

## 4. Public API and consumer compatibility

- No public REST, Gateway, command, voice, DAVE, audio, music, CLI or simulator API was removed
  or renamed; `apps/bdiscord` remains version `0.16.0` and voice/provider packages remain
  `0.17.0`. Existing optional provider boundaries and FFI isolation are unchanged.
- `examples/music-bot-production` preflight now expects Blood 0.0.29. Historical preflight
  output and private M7-B/M7-C configuration/evidence were not modified.
- Consumers using a local `file://` snapshot continue to need `source:` root grants, a direct
  `tls` dependency and `tls.Unaudited` (or another `tls.Tls` provider) where they name it. For
  local snapshot consumers with transitive local dependencies (voice/Opus/DAVE/FFmpeg), set
  `BLOOD_PKG_ALLOW_LOCAL=1` while running `blood pkg lock`/checks; never use `file://` sources
  for published dependencies.
- Fresh isolated consumer installs were verified under Blood 0.0.29 against a fresh local
  snapshot of the migrated source: core (6 deps, check/lint, 1/1 test, build, run exits 2
  without token), voice (1/1, `voice-consumer-ok=true`), Opus (1/1, `available=true
  integrity=true version=1.6.1 active=0`), DAVE (1/1, `available=true integrity=true
  protocol=1 active=0 logs_discarded=7`), FFmpeg (1/1, `available=true
  missing_fail_closed=true`), and the standalone private bot in an isolated temporary copy
  (6 deps, check/lint 0 findings, **76/76** tests, build ok). Original private bot files and
  launchers were untouched.

## 5. Verification (Windows x86-64, Blood 0.0.29)

| Check | Result |
| --- | --- |
| Workspace `blood check` | `ok: check` across all 36 CI packages (core, optional voice/providers, interop, workload, benches, CLI/hello, all 20 examples) |
| Workspace `blood lint` | `ok: 0 lint findings` across the same 36 packages |
| Main pure/offline lane (`--engine native --skip-tag native`) | `picked=910 executed=910 passed=910 failed=0 skipped=0 refused=0` |
| Explicit `examples/music-bot-core` pure step | `picked=10 executed=10 passed=10 failed=0 skipped=0 refused=0` |
| Strict native provider lane (`--tag native`) | `picked=22 executed=22 passed=22 failed=0 skipped=0 refused=0` (requires official libdave/libopus in ignored `vendor/` directories and FFmpeg; both verified hashes) |
| Distinct offline executions (historical report; later reconciled) | **942** historical executions = **932 unique tests** (**910** pure/offline + **22** strict native) + 10 repeated `examples/music-bot-core` tests |
| Package counts | `apps/bdiscord` **732/732**; `apps/bdiscord-voice` **115/115**; `apps/hello` **17/17**; `examples/music-bot-production` **27 pure + 1 native**; `examples/music-bot` **7/7**; `examples/music-bot-core` **10/10** |
| CLI / showcase / examples | `bdiscord --version` prints `bdiscord 0.16.0`; `showcase --demo` ok; `commands-tour`, `dx-tour`, `feature-tour`, `management-tour` run exit 0; music-bot simulator all 20 scenario flags true (`media_frames=8`, `active_udp=0`, `active_voice=0`); `m52-ping try` and `m52-help inspect/doctor` exit 0 |
| Production example checks | Preflight positive **11/11** (`blood_compiler` = `blood 0.0.29`, official libopus 1.6.1 and libdave 1.3.0 verified); wrong-compiler preflight fails closed exit 1; `help` exit 0; missing-env `plan`, `deploy` without preview/apply, `cleanup-apply` without apply and demo `music-bot -- live` exit 2 |
| Workload / native providers | `scripts/run-workload.ps1` with Blood 0.0.29 passes overall `ok=true` (raw [workload-0.17.0-0.0.29.json](workload-0.17.0-0.0.29.json)): native 3-guild **121** frames verified through official libopus+libdave, 14 contexts and 6 DAVE sessions closed with 0 active final; scale/capacity/stress/concurrency and poll-budget cases pass; process CPU avg **22.754%** over **6.661 s** (single host run, host variance applies) |
| Benchmarks | **87/87** preserved (`ok=true`; **57** core + **30** voice/DAVE/audio/music) with raw [performance-baseline-0.17.0-0.0.29-core.json](performance-baseline-0.17.0-0.0.29-core.json) and [performance-baseline-0.17.0-0.0.29-voice.json](performance-baseline-0.17.0-0.0.29-voice.json) (`--samples 5 --min-ms 50 --json`). Single-run comparison to 0.0.28: core median per-benchmark delta +1.52% (24 faster/33 slower), voice +9.31% (9 faster/21 slower), wide dispersion consistent with host/compiler variance; allocation counters unchanged on 81/87 (six core counters differed); no scheduling path changed and no performance improvement is claimed |
| Existing soak evidence | No new soak was run under 0.0.29 because no playback scheduling or pump-cadence path changed. The corrected 1800 s production-config soak in [soak-0.17.0-m7c-0.0.28.json](soak-0.17.0-m7c-0.0.28.json) remains historical Blood 0.0.28 evidence (`ok=true`, synthetic in-process, 0 underruns). |

## 6. Live verification status and limitations

- **No live Discord operation was performed under Blood 0.0.29.** Accepted live evidence is
  unchanged: M7-B minimal live verification at `ac2734b` under Blood **0.0.26** (DAVE protocol
  1, encrypted audible generated tone, clean shutdown/cleanup) and the M7-C Phase C short
  encrypted playback smoke test at `3709e5f` under Blood **0.0.28** (DAVE protocol 1,
  `aead_aes256_gcm_rtpsize`, owner-confirmed audible Demo Tone, equal 938 frames
  played/encrypted/sent, bounded clean shutdown). The private Phase B manifest and 17
  temporary deployed commands, and the 14 pre-existing commands, were not touched; no
  deployment, cleanup, deletion or start occurred.
- **M7-C Phase D is paused.** Broader M7-C single-owner controls, reconnect/RESUME,
  second-participant/authorization scenarios, moderator/DJ role flows, multi-guild live
  operation, extended live playback and audio receive/recording remain **UNVERIFIED**.
- Hosted GitHub Actions remains blocked by the existing billing restriction; CI YAML pins
  0.0.29 but was not executed here. Linux and macOS remain unverified; only Windows x86-64
  offline verification is claimed.
- `tls.Unaudited` and upstream crypto/TLS remain unaudited; no custom cryptography was added
  and optional AWS-LC/TLS providers remain opt-in. Native libdave/libopus/FFmpeg remain
  optional ignored local dependencies for the strict native lane only.

## 7. Rollback

- `rollback/develop-0.17.0-blood-0.0.28` points to
  `8ce1147deb8089b308d81c9fe77462048d684e0b` and preserves the Blood 0.0.28 workspace;
  `develop/0.17.0` remains at that commit.
- Reverting the 0.0.29 migration commits and restoring `package.lock` to
  `c3b7430d145e` (`v0.0.28`) with the preserved Blood 0.0.28 compiler restores the previous
  offline baseline. Live evidence and private M7 artifacts are unchanged by rollback.
