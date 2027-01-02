# Discord Blood v0.21.0-preview — Voice Audio Engine, Processing, Music Framework & Audio Sources

> **Status:** **`v0.21.0-preview` is published as a GitHub pre-release on 2027-01-02.** Builds with **Blood 0.0.30** on Windows x86-64. The previous published `v0.20.0-preview`, `v0.19.0-preview` and `v0.18.0-preview` pre-releases remain on Blood 0.0.30; `v0.17.0-preview` remains on Blood 0.0.29 and `v0.16.0-preview` remains on Blood 0.0.26. Their release notes, tags, assets and evidence remain preserved. No live Discord, OAuth2, webhook-registration or endpoint-delivery operation was performed under Blood 0.0.29 or Blood 0.0.30. Linux, macOS and hosted GitHub Actions remain unverified. The published tag and assets are immutable; the original tagged snapshot retains historical release-candidate wording in its immutable files, while current-main documentation records publication status. See [Verification](#verification), [Test-count reconciliation](#test-count-reconciliation), [Release artifacts](#release-artifacts) and [Known limitations](#known-limitations).

Discord Blood is a Discord SDK and bot CLI written entirely in Blood. Version 0.21.0-preview advances the optional voice, audio-playback and music stack across four cohesive batches: deterministic streaming audio engine hardening, a configurable Blood-native audio-processing pipeline with opt-in genuine overlapping crossfade, a richer bounded music framework with playlists/persistence/search/settings/diagnostics, and bounded metadata extraction plus an extensible audio-source provider layer. The core SDK, CLI, command framework, REST/Gateway runtime and existing public APIs remain source-compatible, and **Blood 0.0.30 remains required with no compiler migration or lockfile change from `v0.20.0-preview`.**

## Highlights

### Batch 1 — Audio engine

- **Streaming Ogg Opus boundary correction:** `OpusFrame` carries Ogg boundary metadata (`trimmed`, `trim_start`, `trim_end`, bounded `leading_packets`); `AudioStreamProvider.Builtin` retains pre-skip and final-granule metadata for local and in-memory Ogg sources; `StreamingAudioPlayer` repacks partial boundaries into aligned 20 ms frames when volume is non-unity, preserving leading pre-skip packets for stateful decoders. Full frames keep the existing per-frame volume path, repack carry is bounded, and codec contexts close on completion, failure, cancellation, stop, destroy and volume disable. The previous M5.7 fail-closed partial-boundary behaviour is intentionally replaced by successful repacking with exact playable duration metadata. See [V021-AUDIO-ENGINE.md](V021-AUDIO-ENGINE.md).
- **Seek and metadata probing:** local Ogg Opus files are validated and indexed after `info()` and are seekable; seeking resolves to the next packet boundary, reports the actual start in additive `StreamChunk.start_samples`, and retains bounded pre-roll/priming for stateful decoders. Ogg metadata scanning is bounded to 64 MiB / 2 s, guarded against byte and time overrun, and runs on an independent descriptor outside the provider mutex before results are published only if the original handle is still open. See [V021-AUDIO-ENGINE.md](V021-AUDIO-ENGINE.md).
- **Mid-repack configuration and timing:** volume/processing changes during trimmed/processing repack requeue prepared output into bounded raw-PCM carry and reprocess remaining audio under the new settings instead of dropping samples; returning to unity volume with processing disabled releases the codec and restores the zero-copy fast path. Scheduling tracks cumulative scheduled samples from an anchor time to avoid fractional-frame deadline drift, supports sample-accurate seek/position in streaming and in-memory players, and aligns gapless `MusicPlayer` transitions to the previous track's exact end deadline. Bounded prefetch/queue growth, transient voice-recovery cleanup and lifecycle cleanup are covered by regressions. See [V021-AUDIO-ENGINE.md](V021-AUDIO-ENGINE.md).

### Batch 2 — Audio processing and overlapping crossfade

- **Disabled-by-default processing pipeline:** `AudioProcessingConfig` adds bounded 48 kHz stereo PCM16 processing with validated dB master gain, sample-accurate linear fade-in/out, continuous low/high shelf equalizer bands/bass/treble controls, soft clipping prevention with optional hard-clamp fallback, and stats/JSON. Per-player streaming APIs and `MusicPlayer`/`PlayerManager`/`MusicRuntime` settings integrate with the pipeline while preserving the default unity-volume zero-copy path and the original two-context worst-case budget. See [V021-AUDIO-PROCESSING.md](V021-AUDIO-PROCESSING.md).
- **Boundary and overlapping crossfade:** legacy non-overlapping boundary fade remains the default when `overlap_crossfade = false`. Opt-in genuine overlapping crossfade (`enabled = true`, `overlap_crossfade = true`, `crossfade_ms > 0`) opens a bounded incoming `CrossfadeLane` and mixes the outgoing and incoming streams in sample-aligned 960-sample chunks with complementary linear envelopes, per-lane processing, mix clipping prevention/hard clamp, short-track clamping and bounded 20 ms/960-sample final partial chunks. Queue/now-playing/history advance at overlap start; skip/stop/seek/pause/reconnect/DAVE-transition/repeat/destroy/failure paths close or preserve both lanes as appropriate, and the incoming lane's decoder/processing state is promoted on fade completion. Worst-case overlap reserves 4 contexts per player; default/disabled paths remain at most 2. See [V021-AUDIO-PROCESSING.md](V021-AUDIO-PROCESSING.md).
- **Runtime capacity and release-prep hardening:** `PlayerManager`/`MusicRuntime` recompute the effective player limit from the configured cap and current overlap context budget on creation, joins, `ensure_player`, `set_processing` and guild settings; enabling overlap later with active players that exceed the new budget fails closed with `.Capacity` (rolling back `set_processing` transactionally), and guild-settings updates validate prospectively before committing. Crossfade promotion (`finish_crossfade`/`cancel_crossfade_to_next`) clears unaccepted prepared mixed frames, and mixed-frame limiter/clipping statistics are retained in crossfade state and merged into the promoted lane processor diagnostics. See [V021-AUDIO-PROCESSING.md](V021-AUDIO-PROCESSING.md).

### Batch 3 — Music framework

- **Playlists:** bounded `Playlist`/`PlaylistLibrary` (up to 64 playlists, 200 tracks each, validated names/ids and aggregate source-byte budget) with create/delete/rename/add/remove/move/search pagination and manager/runtime enqueue helpers. See [V021-MUSIC.md](V021-MUSIC.md).
- **Queue persistence and restore safety:** versioned bounded JSON serialization of current/upcoming/history over the existing optional `StateBackend` capability (`MusicQueueStore.StateBackend`, player/manager `save_queue`/`restore_queue`, runtime helpers) with oversize/corrupt/version mismatch fail-closed behavior, local-path policy for file sources and an explicit custom-provider allowlist. Restore never auto-plays: a non-empty restored queue sets `restored_pending_authorization` and blocks start/resume/skip/previous until `authorize_restored_queue` revalidates every retained source under the current policy. See [V021-MUSIC.md](V021-MUSIC.md).
- **Navigation, settings, inactivity and diagnostics:** bounded queue search and history pagination, explicit next navigation, restoreable shuffle/unshuffle with `shuffle_saved`, per-guild validated `GuildPlayerSettings` overrides, paused/alone inactivity disconnect policies with resource cleanup, extended `MusicPolicy` actions, consolidated `MusicPlayerDiagnostics` and manager counters, and panel/command improvements (Unshuffle/History/search/processing state). See [V021-MUSIC.md](V021-MUSIC.md).

### Batch 4 — Audio source architecture

- **Metadata extraction:** bounded `AudioMetadataConfig`/`AudioMetadata` with accurate WAV PCM labels (`pcm_u8`, `pcm_s16`, `pcm_s24`, `pcm_s32`, `pcm_f32`), Ogg Opus/OpusTags parsing, synthetic/PCM/frame metadata and chunked local-file reads (256 KiB `read_at` chunks, cancellation/timeout checks between chunks, descriptor cleanup); additive `AudioStreamInfo` codec/title/artist/album/size fields and `StreamingAudioPlayer.metadata()`. See [V021-AUDIO-SOURCES.md](V021-AUDIO-SOURCES.md).
- **Extensible bounded source provider:** `AudioSourceProvider` service with `Local(config)` wrapper over an injected `AudioStreamProvider`: bounded handle table/leases with stale-handle rejection and idempotent close, per-operation timeout/cancellation checks, frame clamping, bounded metadata extraction, custom-spec forwarding and `audio_source_read_bounded` open-first/always-close helper deriving custom metadata after open when local extraction is unsupported. See [V021-AUDIO-SOURCES.md](V021-AUDIO-SOURCES.md).
- **Optional FFmpeg metadata probing:** isolated `bdiscord_voice_ffmpeg.Ffmpeg.probe_metadata`/`FfmpegMediaMetadata` with local-path validation, `file` protocol whitelist, bounded output/timeout/parsing and pre-spawn cancellation; `ffmpeg_run_cancel` avoids spawning for a pre-cancelled token. FFmpeg/ffprobe remain optional user-installed tools and are not bundled. The offline `examples/voice-audio` example adds a metadata/provider scenario. See [V021-AUDIO-SOURCES.md](V021-AUDIO-SOURCES.md).

## Review corrections and release-preparation hardening

The four stacked feature PRs were merged in approved order **#73 → #70 → #72 → #71** after independent review and correction of findings F1–F10:

- F1 bounded pre-skip pre-roll priming on Ogg seek; F2 raw-PCM carry and reprocessing on mid-repack volume/processing changes; F3 bounded Ogg metadata probe outside the provider mutex; F4 genuine opt-in overlapping dual-lane crossfade; F5 codec release at unity volume; F6 restored-queue source policy/authorization gate; F7 `MusicQueue.json` `shuffle_saved`; F8 bounded custom-provider metadata/handle cleanup in `audio_source_read_bounded`; F9 documented cooperative timeout/cancellation limits and provider layering; F10 accurate WAV bit-depth codec labels.
- Three non-blocking review observations were also corrected as hardening defects during release preparation: runtime overlap-capacity re-evaluation/transactional settings validation with fail-closed `.Capacity`; clearing prepared mixed frames on crossfade promotion/`cancel_crossfade_to_next`; merging mixed-frame limiter/clipping stats into the promoted processor. Deterministic regressions cover each correction.
- v0.21 release stress regressions added in `apps/bdiscord-voice/release_v021_tests.blood`: six-guild overlapping playback with bounded per-guild contexts and full cleanup, and ten repeated playback/seek/skip/cancellation cycles verifying zero leaked codec contexts.

## Scope classification and boundaries

| Category | Included in v0.21.0-preview |
| --- | --- |
| **Implemented optional voice/audio/music functionality** | Streaming Ogg boundary repacking and seek/gapless scheduling; 48 kHz processing pipeline; opt-in overlapping dual-lane crossfade with dynamic capacity checks; playlists, bounded queue persistence/restore authorization, search/history/shuffle, per-guild settings and inactivity policies; bounded metadata extraction and `AudioSourceProvider.Local`; optional FFmpeg metadata probe. |
| **Default compatibility** | Processing and overlapping crossfade are disabled by default; original unity-volume zero-copy path and two-context worst-case budget are preserved when disabled; core SDK and existing public APIs remain source-compatible; queue persistence is explicit/opt-in. |
| **Explicitly out of scope** | No five official silence frames are sent on playback breaks (Speaking still clears immediately); no external HTTP(S)/SSRF streaming provider is added; no DAVE send-boundary changes; no inbound audio receive/recording; no bundled native provider binaries or FFmpeg; no remote metadata fetching or built-in SSRF policy. |
| **Cooperative bounds** | Provider timeout/cancellation checks are cooperative (before/after upstream calls and between local-file chunks), not preemptive cancellation of blocking OS/upstream calls; custom providers own their internal bounds, fetching, authorization and cancellation. Audio processing intentionally uses stateful shelf filters rather than high-order biquad peaks; no audiophile equalization or loudness-normalization claim is made. |
| **Persistence limitations** | Queue persistence relies on the existing optional `StateBackend` single-writer model and its value cap; playlists are in-memory per manager and are not automatically persisted. Restore requires explicit authorization and never starts playback automatically. |

## Migration guidance

### From `v0.20.0-preview` (Blood 0.0.30) to `v0.21.0-preview` (Blood 0.0.30)

1. Keep the verified official **Blood 0.0.30** toolchain. No compiler migration, `.Blood` lockfile update or `source:`/`tls.Tls` wiring change is required.
2. Update `bdiscord`, any optional `bdiscord_*` packages and `examples/music-bot*`/`examples/voice-*` dependencies to the same `v0.21.0-preview` tag, then refresh with `blood pkg update` and `blood pkg lock`.
3. Run `blood check`, `blood lint`, `blood test --engine native --skip-tag native` and `blood build --dev`.

Behavior and scope notes when adopting the new features:

- Existing core bots need no changes. Pure `bdiscord_voice` remains free of mandatory native dependencies; optional DAVE/Opus/FFmpeg providers keep their separate packages.
- Partial-boundary Ogg volume conversion no longer fails closed; it repacks into reference frames and preserves exact playable duration metadata (the native regression expectation was updated accordingly).
- Processing and overlapping crossfade are opt-in. Use `AudioProcessingConfig { enabled: true, ... }`; set `overlap_crossfade: true` only when you want the dual-lane 4-context budget. Runtime capacity checks reject enabling overlap if active players already exceed the new provider-context budget.
- Restored queues require `authorize_restored_queue` before playback; file-path and custom-provider allowlists are enforced on decode and revalidated on authorization.
- Metadata extraction and `AudioSourceProvider.Local` are local/in-memory bounded layers; streaming playback still uses `AudioStreamProvider` underneath. Remote providers must implement their own fetching, authorization, cancellation and bounds.
- Core Gateway/sharding/shared-state/rate-limit behavior from `v0.20.0-preview` is preserved unchanged; see [release-notes-0.20.0-preview.md](release-notes-0.20.0-preview.md).

See [MIGRATION.md](MIGRATION.md), [INSTALL.md](INSTALL.md), [COMPATIBILITY.md](COMPATIBILITY.md), [VOICE.md](VOICE.md), [MUSIC.md](MUSIC.md) and the v0.21 feature guides for details.

## Versioning and compatibility

| Component | Version / requirement |
| --- | --- |
| Release-facing SDK (`bdiscord`), CLI, showcase (`hello`), core/voice benchmark packages | **0.21.0** |
| Optional voice/audio/music packages and applicable release-facing examples (`examples/music-bot*`, `examples/voice-*`) | **0.21.0** |
| Independent helper/demo/benchmark manifests (`apps/bdiscord-bench-effect`, `apps/bdiscord-bench-scheduler`, `examples/commands-tour`, `examples/dx-tour`, `examples/feature-tour`, `examples/management-tour`, `examples/minimal-bot`, `examples/m52-*`, `examples/http-interactions`, `examples/oauth2-tour`) | **0.1.0** (preserved) |
| Compiler | **Blood 0.0.30** (Windows x86-64 archive SHA-256 `cd2afe5aeeb4a63d72cf7800b27bb349a99b069ddbae7592852778dbf9fddbec`; Linux x86-64 CI pin `634709a5df3dcea0b6922ad6d48c426cfe92987f1457c4a13e678ab4915cf1ab`) |
| Lockfile | Unchanged `package.lock` (`c28f09053cb2` / Blood 0.0.30 official `.Blood` packages) |
| TLS provider | Explicit `tls.Tls` required; pure-Blood `tls.Unaudited` default in CLI/tests/examples; optional official `tls.awslc`/`crypto.awslc` opt-in |
| Release status | `v0.21.0-preview` published as a GitHub pre-release on 2027-01-02 on Blood 0.0.30 (tag `v0.21.0-preview`, merge commit `add0f281e3a8e8263fec8204906bf9698372ac24`); previous published `v0.20.0-preview` remains on Blood 0.0.30 |

- No custom cryptography is added to the SDK; Blood TLS/crypto remain upstream pre-alpha unaudited implementations.
- Local snapshot consumers that pull packages through transitive `file://` sources need `BLOOD_PKG_ALLOW_LOCAL=1` for Blood package commands; this is a local testing convenience, not a publication path.

## Installation

Install the `v0.21.0-preview` release with Blood 0.0.30:

```sh
blood new mybot
cd mybot
blood pkg add github:ayoubboto/discord-blood@v0.21.0-preview --path apps/bdiscord --dry-run
blood pkg add github:ayoubboto/discord-blood@v0.21.0-preview --path apps/bdiscord
blood pkg lock
```

You can also build the CLI from this workspace and run `bdiscord new mybot`, which generates a ready-to-lock project pinned to `v0.21.0-preview` (or pass `--tag`). Historical `v0.20.0-preview`, `v0.19.0-preview` and `v0.18.0-preview` tags remain available on Blood 0.0.30; do not use `v0.17.0-preview` or older tags with Blood 0.0.30. See [INSTALL.md](INSTALL.md) for complete manifests, optional native dependency manifests, CLI build notes and historical installation paths.

## Verification

> All results below are Windows x86-64 offline verification of the `v0.21.0-preview` release source tree under Blood 0.0.30. No live Discord operation was performed. Strict native and consumer verification used an isolated temporary copy with separately installed, hash-verified official providers (not committed or bundled).

| Check | Result |
| --- | --- |
| Full workspace `blood check` / `blood lint` | `ok: check` / **0 lint findings** across **38 packages** |
| Workspace tests | **1133/1133 unique tests passing**: **1111/1111 pure/offline** + **22/22 strict native** |
| New regression tests | **33** new pure/offline tests over the 1078-pure/1100-unique `v0.20.0-preview` baseline; **0** baseline tests removed |
| Per-package source declarations | `apps/bdiscord` **900 pure**, `apps/bdiscord-voice` **148 pure** (+33), `apps/hello` **17 pure**, `examples/music-bot` **7 pure**, `examples/music-bot-production` **27 pure + 1 strict native**, `examples/m52-help` **1 pure**, voice examples **6 pure** (commands 2, runtime 2, recovery 1, audio 1), provider packages **5 pure + 21 strict native** (dave 1+6, opus 2+8, ffmpeg 1+1, interop 1+1, workload 5 native), `examples/music-bot-core` **0 direct test declarations**, all other apps/examples packages **0**. Totals: **1111 pure + 22 strict native = 1133 unique tests** |
| Benchmarks | **87/87 available** (`ok=true`; 57 core + 30 voice/DAVE/audio/music; single-sample availability run). A same-host measured comparison against `v0.20.0-preview` commit `f603192` (`--samples 3 --min-ms 20 --json`, 87/87 compared) showed median per-benchmark delta **-0.03%** (43 faster / 44 slower — host variance; no speedup claim), allocations unchanged in 84/87, and expected increases in three music snapshot/diagnostics/shuffle benchmarks from the new fields; opus-frames allocations/copies were unchanged with higher heap bytes per iteration |
| CLI / showcase / simulator | `bdiscord --version` = `bdiscord 0.21.0`; `showcase --demo` exit 0; commands/dx/feature/management tours exit 0; music-bot simulator all 20 flags true (`media_frames=8`, `udp_packets=9`, `active_udp=0`, `active_voice=0`); OAuth2 offline tour exit 0 and outputs RFC 7636 PKCE S256 challenge/scopes; HTTP interactions example without `DISCORD_PUBLIC_KEY` exits 2 without opening a socket; `m52` `try`/`inspect`/`doctor` pass |
| Scaffold / deploy fixtures | `bdiscord new` dry-run and file creation validate offline; generated manifest pins `v0.21.0-preview` and generated README requires Blood 0.0.30 or newer for default, maps historical `v0.20.0-preview`/`v0.19.0-preview`/`v0.18.0-preview` to Blood 0.0.30 (older historical mappings and custom-tag guidance preserved); `bdiscord deploy` read-only preview passes and missing/invalid `--commands-file` fails exit 2 |
| Production preflight | **11/11 positive** under Blood 0.0.30 with `core/voice/production 0.21.0`, verified official libopus 1.6.1 and libdave 1.3.0; missing expected commit and wrong/unavailable compiler negatives fail closed (exit 1) |
| Strict native lane | **22/22 passed** (libdave 6, libopus 8, FFmpeg 1, interop 1, workload 5, production 1) using hash-verified official libdave 1.3.0 (`1764d01a...`, 1,921,024 bytes) and libopus 1.6.1 (`00fdbcf1...`, 532,480 bytes) plus FFmpeg 9.0.1; cleanup assertions passed |
| Fresh consumers | Isolated local-snapshot consumers against commit tagged `v0.21.0-preview-ci` (`BLOOD_PKG_ALLOW_LOCAL=1`) for core (**6** deps), voice (**7**), legacy manual `Command` trait (**6**), Opus/DAVE/FFmpeg (**8** each) all passed lock/check/lint/test (**1/1** each)/build/run. Core exits 2 `Set DISCORD_BOT_TOKEN`; voice printed `voice-consumer-ok=true valid=true`; legacy printed `legacy-command-ok=true`; Opus `available=true integrity=true version=1.6.1 active=0`; DAVE `available=true integrity=true protocol=1 active=0` with native logs discarded; FFmpeg `available=true missing_fail_closed=true` |
| Isolated standalone bot | The isolated private standalone bot copy used for this verification contains **76** bot-owned tests and passed **76/76**, check ok, 0 lint findings, build and offline demo exit 0; original private files untouched and private source not included in public release archives |
| Stress and cleanup regressions | New `release_v021_tests.blood` covers 6-guild overlapping playback (≤4 codec contexts per guild, all tracks complete, clean shutdown at 0 active/opened=closed) and 10 repeated playback/seek/skip/cancel cycles (0 leaked codec contexts); focused audio tests cover processing, overlapping crossfade, seek priming, mid-repack changes, metadata/provider bounds and queue restore/cleanup |
| Documentation / hygiene | Markdown UTF-8 and relative link/asset validation pass; badge SVG/XML parse and benchmark JSON parse; `scripts/blood-badge.mjs --check` preserves approved red Blood 0.0.30 badge; no tracked credentials, private identifiers, personal paths or binaries; public archives exclude private tooling, credentials and provider binaries |
| Release artifacts | `discord-blood-0.21.0-preview-source.zip`, `discord-blood-0.21.0-preview-source.tar.gz`, `discord-blood-0.21.0-preview-windows-x86_64.zip`, `SHA256SUMS` and `SHA256SUMS.txt` built from the final release commit outside the repository; fresh extraction/check/lint/build/smoke and checksum verification passed |

Details are recorded in [TESTING.md](TESTING.md) and [PERFORMANCE.md](PERFORMANCE.md).

## Test-count reconciliation

- **Baseline `v0.20.0-preview`:** **1100 unique tests** = **1078 pure/offline** + **22 strict native**; **87** benchmarks preserved.
- **Current `v0.21.0-preview` inventory:** **1133 unique tests** = **1111 pure/offline** + **22 strict native**. The **33** new pure/offline tests are in `apps/bdiscord-voice` and cover streaming Ogg boundary repack/seek/cleanup, sample-accurate timing and gapless transitions, audio processing and overlapping crossfade paths, metadata extraction, bounded audio-source provider handles/custom forwarding, music playlists/search/history/shuffle/persistence/restore authorization/settings/inactivity/diagnostics, dynamic runtime overlap capacity, and release stress/cleanup cycles. **0** baseline tests were removed; **87** benchmarks are preserved.
- **Per-package source reconciliation:** direct `test` declarations across the 38 packages total **1111 pure/offline + 22 strict native = 1133** (`apps/bdiscord` 900 pure, `apps/bdiscord-voice` 148 pure, `apps/hello` 17 pure, `examples/music-bot` 7 pure, `examples/music-bot-production` 27 pure + 1 strict native, `examples/m52-help` 1 pure, voice examples 6 pure, provider packages 5 pure + 21 strict native). `examples/music-bot-core` and all other apps/examples packages contain zero direct test declarations.
- **Execution result:** all **1133/1133 unique tests passed** on the release tree under Blood 0.0.30 on Windows x86-64: **1111/1111 pure/offline** plus **22/22 strict native**. Strict native execution used hash-verified official libdave 1.3.0 and libopus 1.6.1 (providers remain ignored local dependencies and are not committed or bundled) plus FFmpeg 9.0.1.
- **Isolated bot accounting:** the isolated private standalone bot copy contains **76** bot-owned tests; all **76/76** passed in the isolated copy with check ok, 0 lint findings, build and offline demo exit 0. Its source is not included in release archives; earlier release verification records that described a 67-test copy are preserved as historical.

## Release artifacts

The release preparation build produces and preserves outside temporary directories:

- `discord-blood-0.21.0-preview-source.zip` — public source workspace, docs, examples and licenses; internal metadata/tooling/binaries/credentials excluded by `.releaseignore`.
- `discord-blood-0.21.0-preview-source.tar.gz` — equivalent public source archive.
- `discord-blood-0.21.0-preview-windows-x86_64.zip` — Windows x86-64 `bdiscord.exe`, `showcase.exe`, public source workspace, docs, examples, licenses and `PACKAGE-README.txt`.
- `SHA256SUMS` and `SHA256SUMS.txt` — SHA-256 checksums for all three archives.

Fresh extraction, binary execution, source check/lint/build/smoke, checksum verification and archive hygiene were performed before publication; the published tag, archives, checksums and assets remain unchanged.

## Known limitations

- **Existing v0.20 and core limits remain:** shared-state and shared rate-limit reference providers are single-process in-memory simulations only; shared runtime covers the pure/non-effectful path, Gateway IDENTIFY permits remain local `StartGate`, effectful shared runtime coordination and cross-process infrastructure remain deferred, and shutdown is cooperative. No production distributed-scalability claim is made.
- **Live verification remains historical:** no live Discord, OAuth2, webhook-registration or endpoint-delivery operation was performed under Blood 0.0.29 or Blood 0.0.30. Accepted live evidence remains M7-B minimal verification under Blood 0.0.26 and M7-C Phase C short encrypted playback under Blood 0.0.28; broader live voice/panel controls, reconnect/RESUME, multi-user, moderator/DJ, multi-guild live playback and extended live playback remain unverified.
- **Voice/audio scope limits:** no audio receive/recording; no external HTTP(S)/SSRF streaming provider; no five-silence-frame playback-break transmission; no DAVE send-boundary changes; metadata extraction is local/in-memory only; FFmpeg/ffprobe probing requires user-installed tools and is not bundled; processing uses stateful shelf filters (no audiophile-grade equalization/loudness claim); timeout/cancellation is cooperative, not preemptive; overlapping crossfade is opt-in and reserves 4 contexts per active player; existing provider binaries remain ignored local dependencies.
- **Music limits:** queue persistence is explicit/opt-in over the existing `StateBackend` and its value caps; playlists are in-memory per manager; restore requires explicit authorization and never auto-plays; no cross-process queue/player coordination.
- **Core/API limits preserved:** OAuth2 has no per-request local scope verification and token storage is application-owned; HTTP interactions/Webhook Events handlers are synchronous and dedupe is process-local; pagination fails closed on timestamp ties; inline function-valued autocomplete callbacks remain unsupported by Blood 0.0.30 attrs.
- **Platform limits:** Linux, macOS and hosted GitHub Actions remain unverified (existing billing restriction); Blood TLS/crypto remain unaudited; no independent security audit or production certification is claimed; `v0.21.0-preview` remains a pre-release.
