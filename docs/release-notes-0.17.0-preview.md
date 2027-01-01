# Discord Blood v0.17.0-preview — Encrypted Voice, Audio Playback and Interactive Music Controls

> **Historical test-count clarification (added during v0.18.0-preview release preparation):** the historical publishing record below is preserved. Its reported **942 executions** correspond to **932 unique tests** = **910 pure/offline** + **22 strict native**: the explicit `examples/music-bot-core` step passed 10 tests that were already included in the 910-test main pure/offline lane, so those 10 tests were executed twice. The 0.18 release candidate corrects current-facing accounting and removes the duplicate CI step without losing coverage. See [release-notes-0.18.0-preview.md](release-notes-0.18.0-preview.md) and [TESTING.md](TESTING.md).

> **Status:** published as the `v0.17.0-preview` GitHub pre-release. Builds with **Blood 0.0.29** on Windows x86-64. The previous published `v0.16.0-preview` pre-release remains unchanged on Blood 0.0.26. No live Discord verification has been performed under Blood 0.0.29; historical live playback evidence was recorded under Blood 0.0.26 and Blood 0.0.28. Linux, macOS and hosted GitHub Actions remain unverified. See [Verification](#verification), [Historical live playback evidence](#historical-live-playback-evidence), [Release artifacts](#release-artifacts) and [Known limitations](#known-limitations).

Discord Blood is a Discord SDK and bot CLI written entirely in Blood. Version 0.17.0-preview adds an optional voice, audio-playback and music-control stack while keeping the core SDK pure-Blood, dependency-light and source-compatible. Version 0.17.0-preview is additive for `v0.16.0-preview` applications except for the Blood 0.0.27+ requirement to wire an explicit `tls.Tls` provider. **Blood 0.0.29 is required.**

## Highlights

- **Optional voice lifecycle and transport (`bdiscord_voice`):** per-guild `VoiceManager` sessions, Gateway bridge (`VOICE_STATE_UPDATE`/`VOICE_SERVER_UPDATE`), voice WebSocket/UDP handshake, IP Discovery, Select Protocol, heartbeats/ACK/sequence tracking, bounded reconnect/backoff, resume preserving UDP/Select Protocol state, close-code classification, IPv4/IPv6 endpoint handling, bounded queues, effectful command runtime, per-guild isolation, redacted diagnostics and cleanup.
- **Encrypted media transport:** offline RTP/transport encryption with `aead_aes256_gcm_rtpsize` and `aead_xchacha20_poly1305_rtpsize` modes, RTP Opus packetization, media readiness separated from voice/DAVE readiness, opt-in fail-closed transmission and key/state cleanup.
- **Official DAVE integration (`bdiscord_voice_dave`):** optional provider for official `discord/libdave` v1.3.0 loaded through an isolated C ABI shim; SHA-256/protocol validation, DAVE gateway opcodes, epochs, key packages, proposals/commits/welcomes, invalid-commit/welcome recovery, protocol-0 downgrade handling, official frame encryption/decryption, MLS group/frame interoperability and explicit session/resource cleanup.
- **Audio playback and streaming:** bounded `AudioPlayer` and `StreamingAudioPlayer`, PCM/WAV/Ogg Opus/Opus-frame/synthetic sources, pre-buffering, volume, pause/resume/seek/cancel/stop, scheduling/drift/underrun/overrun metrics, bounded queues, context ownership and cleanup.
- **Official libopus and FFmpeg providers:** optional `bdiscord_voice_opus` provider for official Xiph.Org libopus 1.6.1 (isolated dynamic-loading shim, verified contexts and cleanup) and optional `bdiscord_voice_ffmpeg` local CLI bridge (protocol whitelist, bounded output/timeout, fail-closed missing/error paths). Neither is required for core or pure voice.
- **Music queue, player, policy and runtime:** bounded `MusicQueue`, `MusicPlayer`, `PlayerManager`, `MusicPolicy`/`MusicAction` and `MusicRuntime` with repeat/shuffle/history, stable track IDs, pagination, queue editing, requester/DJ/moderator policy, cooldowns, destructive confirmation, stale-panel rejection, refresh throttling, provider-aware capacity, reconnect/session-replacement readiness restoration and graceful shutdown.
- **Interactive music examples:** reusable `examples/music-bot-core` app/config; offline `examples/music-bot` with 17 slash commands and a Components V2 control panel, policy/safety and simulator (no native codec required); optional `examples/music-bot-production` composing official libopus/libdave, real effectful dispatch, self-user resolution, periodic pumping, cooperative cancellation and graceful shutdown.
- **Blood 0.0.29 migration:** lockfile moves the six official `.Blood` packages to `e81cbcb1b714` (`v0.0.29`); pure voice stream descriptors use owned `Option<std.os.Fd>` with linear cleanup (no FFI/`std.os.Libc` added); numeric command-schema bounds compare semantically (`0` equals `0.0`); a `std.Log.Sim` test verifies redacted effectful log capture; preflight/CI/docs require Blood 0.0.29.
- **Developer experience and documentation:** offline simulator/tours, native-provider measurement runners, workload/soak runners, `docs/VOICE.md`, `docs/MUSIC.md`, `docs/MIGRATION-0.0.29.md`, updated API/installation/testing/performance/threat-model/platform-support guides and badges.

## Versioning and compatibility

| Component | Version / requirement |
| --- | --- |
| Core SDK (`bdiscord`), CLI, showcase, core benchmark | **0.17.0** |
| Optional voice/audio/music packages and examples | **0.17.0** |
| Compiler | **Blood 0.0.29** (Windows x86-64 archive SHA-256 `d171ec135ccffc0ef69a218c25bcb349578775ad614adc26799cbc832d1388bb`; Linux x86-64 CI pin `9b79537d6096747979ea1d63d92a14aacd4a041ab8e1b4c6e8e74329ab421083`) |
| TLS provider | Explicit `tls.Tls` required; pure-Blood `tls.Unaudited` default in CLI/tests/examples; optional official `tls.awslc`/`crypto.awslc` opt-in |
| Published release | `v0.17.0-preview` is published as the current GitHub pre-release on Blood 0.0.29; the previous `v0.16.0-preview` pre-release remains on Blood 0.0.26 |

- Existing REST, Gateway, command, deployment, voice/DAVE/audio/music, CLI and simulator public APIs remain source-compatible; new struct fields/defaults and optional packages are additive.
- `source:` is required on root `Grant` entries; consumers naming `tls.Unaudited` need a direct `tls` dependency and must remove conflicting transitive TLS grants.
- No custom cryptography is added to the SDK; Blood TLS/crypto remain upstream pre-alpha implementations and are unaudited.
- Local snapshot consumers that pull packages through transitive `file://` sources need `BLOOD_PKG_ALLOW_LOCAL=1` for Blood package commands; this is a local testing convenience, not a publication path.

## Installation

Install using the published `v0.17.0-preview` tag with Blood 0.0.29:

```sh
blood new mybot
cd mybot
blood pkg add github:ayoubboto/discord-blood@v0.17.0-preview --path apps/bdiscord --dry-run
blood pkg add github:ayoubboto/discord-blood@v0.17.0-preview --path apps/bdiscord
blood pkg lock
```

See [INSTALL.md](INSTALL.md) for the exact manifest, minimal bot, local snapshot fallback, optional voice/music provider manifests and platform requirements. Do not use the older `v0.16.0-preview` tag with Blood 0.0.29.

### Optional native dependencies

| Provider | Library / tool | Behavior |
| --- | --- | --- |
| `bdiscord_voice_dave` | Official `discord/libdave` v1.3.0 | Dynamically loaded via small C ABI shim; pinned library/archive SHA-256; fail-closed when missing, incompatible or integrity-mismatched; not linked into core/pure voice |
| `bdiscord_voice_opus` | Official Xiph.Org libopus 1.6.1 | Dynamically loaded via small C ABI shim; pinned source/Windows DLL SHA-256; explicit isolated contexts with cleanup; fail-closed when missing/invalid |
| `bdiscord_voice_ffmpeg` | User-installed FFmpeg CLI (9.0.1 verified locally on Windows) | Local-path-only protocol whitelist, bounded output/timeout and fail-closed missing/error paths; not bundled |
| `bdiscord` / `bdiscord_voice` | None | No native library, FFI grant or codec dependency; ordinary bots need only core `bdiscord` |

Provider binaries are ignored local dependencies and are never committed. Strict native tests require the verified libraries and FFmpeg; core and pure voice consumers do not.

## Verification

> All results below are Windows x86-64 offline verification. No live Discord operation was performed under Blood 0.0.29.

| Check | Result |
| --- | --- |
| Full workspace `blood check` / `blood lint` | `ok: check` / **0 lint findings** across 36 packages |
| Workspace tests (historical report; later reconciled) | **942 executions** = **932 unique tests** (**910 pure/offline** + **22 strict native**) + 10 repeated `examples/music-bot-core` tests |
| Package counts | `apps/bdiscord` **732/732**, `apps/bdiscord-voice` **115/115**, `apps/hello` **17/17**, `examples/music-bot-production` **27 pure + 1 native**, `examples/music-bot` **7/7**, `examples/music-bot-core` **10/10** |
| Benchmarks | **87/87** preserved and passing (57 core + 30 voice/DAVE/audio/music); raw 0.0.29 JSON recorded |
| CLI / showcase / simulator | `bdiscord --version` = `bdiscord 0.17.0`; `showcase --demo` exit 0; commands/dx/feature/management tours, music-bot simulator (all 20 flags true), `m52` `try`/`inspect`/`doctor` pass |
| Production preflight | **11/11** positive under Blood 0.0.29 with aligned SDK versions (`core/voice/production 0.17.0`); wrong-compiler and missing-env negatives fail closed |
| Fresh isolated consumers | Core, voice, Opus, DAVE, FFmpeg: **1/1** each; lock/check/lint/build/run pass; core exits 2 without token |
| Isolated standalone bot verification | **76/76** tests; check/lint/build pass (private source not included in release archives) |
| Workload / poll-budget | `ok=true`; native 3-guild 121 frames through official libopus+libdave; 14 contexts / 6 DAVE sessions closed with 0 active final; scale/capacity/stress/concurrency and poll-budget pass |
| Source archive | Built with `tools/package-public.ps1`; 458 files, 12 metadata/tooling files excluded; fresh extraction check ok, lint 0 findings, **749/749** tests (core SDK 732 + hello 17; CLI 0 tests); all 36 public app/example package trees present |
| Windows release archive | `bdiscord.exe` reports `bdiscord 0.17.0`; `showcase.exe --demo` exits 0; source workspace, docs, examples, licenses and `PACKAGE-README.txt` included; SHA-256 verified on fresh extraction |
| Documentation / hygiene | 73 Markdown files valid UTF-8 with relative links/assets resolving; new JSON/SVG parse; no tracked credentials, private identifiers, personal paths or binaries; public archives contain no private tooling or credentials |

<details>
<summary>Test-count reconciliation and verification notes</summary>

- **Historical 942-execution report (later reconciled to 932 unique tests):** the combined pure lane reported **910/910** and the explicit `examples/music-bot-core` run passed **10/10**; later audit established that those 10 tests were already included in the main pure/offline lane, so the **942 executions** = **932 unique tests** (**910 pure/offline** + **22 strict native**; libdave 6, libopus 8, FFmpeg 1, interop 1, workload 5, production composition 1) + 10 repeated executions. The published record is preserved with this clarification.
- **749 extracted source-archive tests:** the fresh-extraction smoke command selected `apps/bdiscord` (732), `apps/bdiscord-cli` (0) and `apps/hello` (17) with `--skip-tag native`. The remaining 193 tests are optional voice/provider/example suites (171) and strict native tests (22), not selected in that smoke command; the archive contains all required public source, dependencies and examples.
- One initial full-lane run hit a host-timing overrun in an existing wall-clock audio test; focused reruns passed 5/5 and the full-lane rerun passed 910/910 without weakening assertions.
- Release verification: version alignment (`core/CLI/showcase/benchmark 0.17.0`, voice/production 0.17.0), explicit `bdiscord` package capabilities for documented `blood pkg add` dry-run install, preflight positive/negative, fresh consumer installs, source/Windows archive extraction and binary smoke tests, checksums, documentation links, and license/hygiene checks were verified for the release.

</details>

## Historical live playback evidence

No live Discord verification was performed under Blood 0.0.29. Accepted live evidence remains historical:

| Blood version | Scope and result |
| --- | --- |
| 0.0.26 | Minimal dedicated-test-resource verification: DAVE negotiation (protocol 1), encrypted outbound generated-tone playback confirmed audible by the owner, bounded clean shutdown and guarded cleanup restoring pre-existing commands |
| 0.0.28 | Short encrypted playback smoke test: DAVE protocol 1, transport mode `aead_aes256_gcm_rtpsize`, owner-confirmed audible synthetic Demo Tone, equal **938** frames played/encrypted/sent, bounded clean shutdown and zero active resources |

Broader live controls, reconnect/RESUME, second-participant/authorization, moderator/DJ roles, multi-guild live operation, extended live playback and audio receive/recording remain unverified. Additional manual Discord testing remains deferred and is not a blocker for preview release preparation; it must be completed before claiming broader live support.

## Performance observations

- All **87** benchmarks pass under Blood 0.0.29 and remain present (57 core + 30 voice/DAVE/audio/music); raw files: [performance-baseline-0.17.0-0.0.29-core.json](performance-baseline-0.17.0-0.0.29-core.json) and [performance-baseline-0.17.0-0.0.29-voice.json](performance-baseline-0.17.0-0.0.29-voice.json).
- A single-run comparison with Blood 0.0.28 showed core median **+1.52%** (24 faster/33 slower) and voice **+9.31%** (9 faster/21 slower), with wide dispersion consistent with host/compiler variance; allocations were unchanged on 81/87 (six core counters differed). These are observations only, **not a confirmed improvement or regression**; no performance claim is made.
- No new soak was run because playback scheduling/pump cadence did not change. The corrected 1800-second synthetic production-config soak remains historical Blood 0.0.28 evidence (`ok=true`, 0 underruns; synthetic in-process; [soak-0.17.0-m7c-0.0.28.json](soak-0.17.0-m7c-0.0.28.json)).
- Workload/poll-budget evidence: [workload-0.17.0-0.0.29.json](workload-0.17.0-0.0.29.json).

## Release artifacts

Published in the `v0.17.0-preview` GitHub pre-release:

- `discord-blood-0.17.0-preview-source.zip` — public source tree from the candidate commit; no binaries, credentials or local stores.
- `discord-blood-0.17.0-preview-source.tar.gz` — public source tree in tar.gz form.
- `discord-blood-0.17.0-preview-windows-x86_64.zip` — Windows x86-64 `bdiscord.exe`, `showcase.exe`, source workspace, docs, examples, licenses and `PACKAGE-README.txt`.
- `SHA256SUMS` and `SHA256SUMS.txt` — SHA-256 checksums for the three archives.

Verify checksums from the directory containing `SHA256SUMS`:

- PowerShell: `Get-FileHash <file> -Algorithm SHA256`
- Linux/macOS: `sha256sum -c SHA256SUMS`

## License and attribution

Discord Blood is released under the MIT License. The source and Windows archives include `LICENSE` and preserved upstream notices under `licenses/` (`THIRD-PARTY-NOTICES.md`, `UNICODE-LICENSE.txt`, `opus-COPYING.txt`); no upstream notice or attribution was removed.

## Known limitations

- **No live Discord verification under Blood 0.0.29.** Historical live evidence comes from Blood 0.0.26 and Blood 0.0.28 only. Broader live controls, reconnect/RESUME, second-participant/authorization, moderator/DJ roles, multi-guild live operation, extended live playback and audio receive/recording remain unverified.
- **Linux/macOS and GitHub Actions:** Linux and macOS are unverified; hosted GitHub Actions remains blocked by the existing billing restriction (workflow jobs fail before running steps). Only Windows x86-64 offline verification is claimed.
- **TLS/crypto:** Blood `pkg/tls` and crypto remain pre-alpha and unaudited; no independent security audit is claimed. No custom cryptography was added.
- **Optional native providers:** libdave/libopus/FFmpeg require separately installed, verified local files for native provider use/strict tests; core and pure voice consumers do not.
- **Audio/media limits:** streaming Ogg partial-boundary volume conversion fails closed (`UnsupportedFormat`/`TrackFailed`); exact in-memory conversion is supported. No audio receive/recording exists.
- **SDK limits:** single-process shard coordination, cooperative cancellation, no HTTP interaction signature verification and existing Gateway WebSocket compression limits remain.
- **Local snapshot testing:** transitive `file://` snapshot consumers need `BLOOD_PKG_ALLOW_LOCAL=1` for package commands (local testing only).

## Remaining verification checklist

- [ ] Live Discord verification under Blood 0.0.29: join, DAVE negotiation, encrypted audible playback, bounded shutdown/cleanup.
- [ ] Broader interactive slash/panel controls live, including second-participant/authorization, moderator/DJ roles, multi-guild isolation and reconnect/RESUME.
- [ ] Extended live playback stability and long-running session checks.
- [ ] Linux x86-64 and macOS offline verification.
- [ ] Hosted GitHub Actions once the billing restriction is resolved.
- [ ] Independent review/audit of optional provider runtime behavior and upstream TLS/crypto.

## Reviewer and publication guidance

- **Core migration/fixes:** `package.lock`, `apps/bdiscord-voice/audio_stream.blood`, `apps/bdiscord/sync.blood`, `apps/bdiscord/m1_v014_tests.blood`, `apps/bdiscord/m3_v014_tests.blood`, `apps/bdiscord/main.blood`, product package manifests, `examples/music-bot-production/preflight*.blood`, `.github/workflows/ci.yml`.
- **Voice/audio/music implementation:** `apps/bdiscord-voice/`, `apps/bdiscord-voice-dave/`, `apps/bdiscord-voice-opus/`, `apps/bdiscord-voice-ffmpeg/`, `examples/music-bot-core/`, `examples/music-bot/`, `examples/music-bot-production/`.
- **Documentation/evidence:** `docs/MIGRATION-0.0.29.md`, `docs/TESTING.md`, `docs/PERFORMANCE.md`, `docs/VOICE.md`, `docs/MUSIC.md`, `docs/workload-0.17.0-0.0.29.json`, `docs/performance-baseline-0.17.0-0.0.29-*.json`, `docs/THREAT-MODEL.md`, `docs/PLATFORM-SUPPORT.md`.
- **Verification status:** published as a GitHub pre-release from the approved release-candidate tree; live Discord verification under Blood 0.0.29 remains outstanding.
