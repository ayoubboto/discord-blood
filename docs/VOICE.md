# Optional voice lifecycle, transport, DAVE provider, offline audio and music player (0.17.0 M1-M5 checkpoint)

> **v0.21.0 published additions (published pre-release 2027-01-02):** streaming Ogg partial-boundary volume repack with raw-carry reprocessing, bounded/primed Ogg seek and metadata probing outside the provider mutex, sample-accurate timing/gapless transitions, audio processing pipeline with opt-in overlapping dual-lane crossfade and dynamic capacity checks, bounded metadata extraction and extensible audio source providers are documented in [V021-AUDIO-ENGINE.md](V021-AUDIO-ENGINE.md), [V021-AUDIO-PROCESSING.md](V021-AUDIO-PROCESSING.md), [V021-MUSIC.md](V021-MUSIC.md) and [V021-AUDIO-SOURCES.md](V021-AUDIO-SOURCES.md). Offline verification of the published release passed **148/148** voice tests and the full **1133/1133** unique workspace suite; no live Discord operation was performed. The original immutable tagged snapshot retains historical release-candidate wording in its files; current-main documentation records publication status.

> **Status:** published in the `v0.17.0-preview` pre-release (development line `develop/0.17.0`: M1 + M2 + M3 + M4 + M4.1 + M5 + M5.6 + M5.7 final correctness/production-provider follow-up + M6 reliability/performance/resource-management). It provides optional connection lifecycle, voice transport/session management, an optional official `discord/libdave` provider, offline media transport encryption, a bounded streaming audio pipeline/player, a bounded music queue/player/manager/policy/runtime and optional official libopus/FFmpeg integrations. M5.7 adds reconnect/session-replacement readiness restoration, transient/permanent `pump_voice` recovery classification with deadlines and cancellation, session-generation-safe `MusicPlayer.tick_voice` event ordering, manager-backed Speaking cleanup for `StreamingAudioPlayer`, provider-aware capacity limits (libopus 63 contexts / stream slots 63 / effective 31 players), the optional official-provider `examples/music-bot-production` composition and Ogg partial-trimming documentation. M6 adds drift/cadence soak instrumentation and an alternating M5.6/M5.7 investigation, a real official libopus+libdave offline workload and multi-guild scaling/capacity/resource-stress runner (`apps/bdiscord-voice-workload`), process-wide native shim serialization, deterministic reconnect/delayed-heartbeat/media loss-reorder regression tests, bounded resource stress measurements and a real 30-minute wall-clock offline soak. **M7-B minimal live verification passed at `ac2734b`:** on existing dedicated test resources the official libdave handshake reached `dave_required=true`/`dave_ready=true`/protocol 1, encrypted outbound generated-tone media was transmitted (`frames_played=250`, `frames_encrypted=250`, `frames_sent=250`, `bytes_sent=71613`), the owner confirmed the tone was audible, shutdown/cleanup were bounded and clean with zero active resources, and guarded cleanup restored the 14 pre-existing commands after both CreateOnly deployment cycles. **M7-C offline preparation** fixes six review findings (IPv6/UDP family, DAVE `u64` version validation, bounded multi-guild poll budget/cadence, recognized-participant persistence vs authorization, portable manifest test, longer default catalog fixtures) and prepares a broader single-owner live control checklist. The accepted M7-C Phase C short encrypted playback smoke test passed under Blood 0.0.28 at `3709e5f` (DAVE protocol 1, `aead_aes256_gcm_rtpsize`, owner-confirmed audible synthetic tone, equal 938 played/encrypted/sent frames, bounded clean shutdown with zero active resources; 17 temporary commands deployed and 14 pre-existing preserved); broader controls remain **not executed or authorized**. Broader live commands/panel controls, reconnect/RESUME, second-participant/authorization cases, moderator/DJ roles, multi-guild live operation and audio receive/recording remain unverified or unsupported; `v0.17.0-preview` remains a published pre-release on Blood 0.0.29; `v0.16.0-preview` remains an earlier release on Blood 0.0.26 (current/previous published releases are `v0.21.0-preview`/`v0.20.0-preview`/`v0.19.0-preview`/`v0.18.0-preview`). **Blood 0.0.28 migration (locally integrated into `develop/0.17.0`, unpublished; rollback branch preserves `f0b8d80`):** `bdiscord_voice` adds a direct `tls` dependency; `VoiceTransport.Live`/`LiveLoopback` declare `needs { tls.Tls }` and root providers use pure-Blood `tls.Unaudited` (optional official `tls.awslc` opt-in). The M7-B live record at `ac2734b` was executed under Blood 0.0.26; current integrated offline verification is main pure lane 908/908 + explicit music-bot-core pure 10/10 (918 pure/offline) + strict native 22/22 (940 distinct), voice 115/115, 87 benchmarks preserved, workload `ok=true`, corrected 1800 s production-config soak recorded (`ok=true`, 0 underruns; synthetic in-process). The accepted Phase C M7-C short encrypted playback smoke test passed under Blood 0.0.28 at `3709e5f`; broader M7-C controls remain unauthorized. Focused Phase C offline corrections fixed strict JSON diagnostics (`timing` closing brace), added persistent current-track vs lifetime counters (`MusicRuntime.lifetime_metrics`, `PlayerManager.lifetime_metrics`) retained across player destroy/shutdown, and updated the M7-C checklist. See [MIGRATION-0.0.28.md](MIGRATION-0.0.28.md), [TESTING.md](TESTING.md) and the synthetic-vs-live polling notes/plan in [M7-D-INVESTIGATION-PLAN.md](M7-D-INVESTIGATION-PLAN.md).

## Blood 0.0.29 migration status (published `v0.17.0-preview`)

> **v0.20.0-preview previous published release note (historical):** the optional voice/audio/music packages and applicable examples aligned to `0.20.0` and use **Blood 0.0.30**; they were published as part of the previous GitHub pre-release (`v0.19.0-preview` evidence remains preserved). Release verification showed **1100/1100 unique tests passed** (**1078/1078 pure/offline** + **22/22 strict native**; **89** new pure/offline regression tests), including voice **115/115**, music-bot **7/7**, production **27 pure + 1 strict native** (`examples/music-bot-core` contains zero direct test declarations), fresh Opus/DAVE/FFmpeg consumers with active resources 0 and production preflight **11/11 positive**. Strict native tests ran in an isolated temporary environment with hash-verified official libdave 1.3.0 and libopus 1.6.1 plus FFmpeg 9.0.1 (providers not committed or bundled). No live Discord operation was performed under Blood 0.0.29 or Blood 0.0.30. Previous published `v0.19.0-preview` evidence is preserved in its release notes; `v0.18.0-preview` evidence remains below; `v0.17.0-preview` remains unchanged on Blood 0.0.29.
>
> **v0.18.0-preview previous published release note:** the optional voice/audio/music packages and applicable examples align to `0.18.0` and use **Blood 0.0.30** (previous published GitHub pre-release). Release offline verification shows **955/955 unique tests passed** (**933/933 pure/offline** + **22/22 strict native**), including voice **115/115**, music-bot **7/7**, production **27 pure + 1 strict native**, and Opus/DAVE/FFmpeg consumers with active resources 0. Strict native tests ran in an isolated temporary environment with recovered, hash-verified official libdave 1.3.0 and libopus 1.6.1 plus FFmpeg 9.0.1 (providers not committed or bundled). No live Discord operation was performed under Blood 0.0.29 or Blood 0.0.30. Previous `v0.17.0-preview` remains unchanged on Blood 0.0.29; historical records below are preserved.

The published v0.17.0-preview pre-release is built on **Blood 0.0.29** from release branch
`feat/voice-audio-0.17.0` (based on `develop/0.17.0` at `8ce1147`, `origin/main` merged at
`4f0edd6`; rollback branch `rollback/develop-0.17.0-blood-0.0.28` preserves `8ce1147`; published
`v0.16.0-preview` remains on Blood 0.0.26). `apps/bdiscord-voice/audio_stream.blood` now stores
owned `Option<std.os.Fd>` stream descriptors with linear cleanup instead of raw `i32` handles,
with no FFI/`std.os.Libc` added to pure `bdiscord_voice` and no change to optional
libdave/libopus/FFmpeg isolation. Offline verification under Blood 0.0.29: full 36-package check
ok, 0 lint findings, voice **115/115**, main pure lane **910/910**, explicit music-bot-core
**10/10** (already included in the main lane; historical reports of **942** executions reconcile to **932 unique tests** = 910 pure/offline + 22 strict native), strict native **22/22**, **87** benchmarks preserved,
workload/poll-budget `ok=true`, fresh voice/Opus/DAVE/FFmpeg consumers and 76-test bot pass.
**No live Discord operation was performed under Blood 0.0.29.** M7-B minimal live verification
at `ac2734b` (Blood 0.0.26) and the accepted M7-C Phase C short encrypted playback smoke test at
`3709e5f` (Blood 0.0.28) remain the only live records; M7-C Phase D is paused and broader
controls, reconnect/RESUME, second-participant/authorization, moderator/DJ, multi-guild and
extended live playback remain UNVERIFIED. See [MIGRATION-0.0.29.md](MIGRATION-0.0.29.md) and
[TESTING.md](TESTING.md).

## M6.1 review reconciliation summary

M6.1 resolves the independent review findings without changing M6 public APIs or weakening tests:

- **Timing instrumentation (HIGH-1/MEDIUM-1):** fixed overrun deadline reset so original deadline
  lateness is recorded before re-anchor; added separate `PlaybackMetrics` fields for original
  deadline lateness, missed deadlines, consecutive late frames, catch-up bursts, max catch-up
  frames, max delivery gap and delayed frames; soak now reports original-deadline lateness and
  post-recovery drift separately, per-guild timing, actual delivered/dropped/skipped/delayed
  frames and bounded sanitized outlier diagnostics. Added deterministic AudioPlayer and
  StreamingAudioPlayer timing regressions and controlled scheduling-delay injection.
- **Production diagnostics/shutdown (HIGH-2/MEDIUM-2):** added opt-in bounded sanitized JSON
  diagnostics for the production example, SIGINT/SIGTERM cooperative shutdown watcher, bounded
  shutdown duration reporting and documented emergency process-ownership verification fallback.
- **DAVE/M7 readiness (MEDIUM-3):** M7 plan now requires successful DAVE negotiation and
  encrypted-media evidence as explicit live acceptance gates and requires `UNVERIFIED`
  classification when live evidence is unavailable.
- **Native concurrency/fairness (MEDIUM-4/MEDIUM-5/LOW-1):** replaced spin/sleep shim locks with
  blocking SRWLOCK/pthread mutexes, made libdave native log counters atomic, added 4-worker
  contention measurements, and changed multi-guild fairness to compare active-interval deltas.
- **CI/install/workload (LOW-2..LOW-5):** workload package added to CI check/lint/test lists;
  install docs no longer point optional 0.17.0 packages at the published 0.16.0-preview tag;
  workload libdave config respects `BDISCORD_LIBDAVE_PATH`/`SHA256`; M7 moderator/DJ testing
  clarified to avoid unnecessary role/permission changes.
- **Evidence:** M6.1 checkpoint **887** tests (**865** pure + **22** native), **87** benchmarks,
  fresh isolated consumers and 76-test bot re-verified; original M6 soak preserved in
  `docs/soak-0.17.0-m6.json`, corrected 30-minute soak in `docs/soak-0.17.0-m6.1.json`.

## M6 reliability, performance and resource-management checkpoint summary

| Area | Delivered / measured |
| --- | --- |
| M6.1 drift investigation | Added bounded 101-bucket drift histogram and cadence fields to `apps/bdiscord-voice-soak` (`drift_median/p95/p99/max`, `late_frames`, `missed_deadlines`, `max_consecutive_late_frames`, `cadence_avg/max_gap`). Alternating 30-second M5.6/M5.7 runs (3 pairs each, same host): both median 5 ms, p95 9 ms, p99 10 ms, max 11–12 ms, missed deadlines 0, underruns/overruns 0, cadence avg 19 ms/max gap 22 ms. The earlier M5.7 43 ms long-soak maximum was not reproduced; evidence points to host scheduling variance, so no scheduling code was changed and no variance improvement is claimed. Raw: [drift-0.17.0-m6.json](drift-0.17.0-m6.json) |
| M6.2 real-provider workload | New optional `apps/bdiscord-voice-workload` (`bdiscord_voice_workload`) uses the official libopus 1.6.1 and libdave 1.3.0 libraries with synthetic generated audio and controlled fake voice transports (no Discord connection). Native workload: 3 guilds, 6 tracks started/ended, 0 failed, 121 frames verified through libopus encode/decode + libdave encrypt/decrypt + media transport; 14 contexts opened/closed, 6 libdave sessions created/destroyed, active final 0; pause isolated, queue progressed, cancellation clean. Separate scale, capacity and bounded stress cases are measured in the same runner. Raw: [workload-0.17.0-m6.json](workload-0.17.0-m6.json) |
| M6.3 multi-guild scaling | Controlled fake-transport MusicRuntime cases at 1/3/5/10/16 guilds: frames sent 40/120/200/400/640, tracks ended 2/6/10/20/32, tick median 116/356/653/1313/1869 µs, p95 145/593/1472/2976/3339 µs, p99 328/2214/3771/4478/4834 µs, max 1.9/4.4/10.0/19.9/29.8 ms; fairness spread 0/60/60/60/60 ms; pause isolated in every case; contexts opened==closed 18/30/50/90/154 with 0 active final; sessions/transport/UDP final 0. Provider-aware capacity: 31 effective players with libopus (63 explicit contexts / 2 worst-case contexts per player), 32nd join rejected `Capacity`, leave recovers capacity without restart, final players/sessions/contexts 0. Work is linear in active guilds with no codec-context leak; no runtime rewrite was made. Measured capacity is 31 players for the libopus provider vs 64 configured (theoretical configured bound), with the conservative worst-case 2-context assumption documented |
| M6.4 deterministic resilience | Added deterministic tests for delayed heartbeat ACK within deadline, transport interruption/resume preserving UDP and Select Protocol, cancellation during reconnect, failed RESUME falling back to full reconnect, shutdown during recovery, bounded retry exhaustion, media fail-closed while recovering, media transport loss/reorder/delayed/duplicate/tampered/wrong-key isolation, and obsolete/stale session/media handling. Existing fake transport, localhost UDP/loopback WebSocket and interop tests remain preserved. No duplicate reconnect loops, false readiness or unauthorized media were observed; all resources clean up |
| M6.5 bounded resource stress | Bounded stress case (32 cycles × 2 guilds) exercises join/leave, player create/destroy, stream open/close, queue replace/clear, track switching, cancellation during buffering, source failures, provider context acquire/release, multiple guilds and long playback: 64 joins/leaves/player destroys, 192 tracks started/160 ended/0 failed/32 skipped, 64 stream opens/closes, 64 source failures, 11 cancellations, 64 context cycles; max active contexts 4, contexts 634 opened/634 closed/0 final; sessions/players/transport/UDP final 0; queued tracks high-water 3, buffer frames high-water 4; RSS start/after-warmup/peak/end 8.61/8.60/8.88/8.60 MB (no growth), cumulative heap delta 24.78 MB (28,183 allocations; cumulative allocation, not live memory); process working set start/peak/end 7.09/11.0/8.81 MB, private memory 4.12/6.69/4.44 MB, handles 85/85/80, threads 4/4/4 over 13 monitor samples |
| M6.6 advanced music/behavior | Added a music-bot regression covering live permission changes, DJ role changes, concurrent serialized volume commands and graceful shutdown while active; existing shuffle/repeat/pagination/previous/next/queue modifications/seek/volume/failure progression/idle disconnect/stale components/requester+DJ auth tests remain preserved. Streaming Ogg partial-boundary volume conversion remains deliberately fail-closed (`UnsupportedFormat`/`TrackFailed`) because a streaming repacker would require lookahead/decoded-buffer retention that compromises the bounded streaming/memory isolation contract; in-memory exact decode/repack remains supported. Reviewed process-wide native provider concurrency: libopus and libdave shims now serialize process-global tables with a process-wide lock while provider layers continue to hold their `Shared` mutex, keeping multiple layers/workers safe |
| M6.8 real wall-clock soak | Real 30-minute wall-clock soak (`scripts/run-soak.ps1 -Seconds 1800 -OutFile docs/soak-0.17.0-m6.json`, synthetic deterministic in-process codec/sink + synthetic stream provider; independent real-provider workload/stress and audio/dave runners cover official providers): `ok=true`, elapsed **1,800,002 ms**, 3 guilds, **270,099** sink pushes (**269,739** drift samples), **268,761** frames played, **0** underruns, **42** overruns, drift median/p95/p99/max **5/9/11/197 ms**, late frames **244,149**, missed deadlines **1,815** (0.67% of samples), max consecutive late **57**, cadence avg **20 ms**/max gap **521 ms**, frame-buffer high-water **25**, track-queue high-water **9**, **540** tracks started/537 ended/0 failed; **360** cancel probes avg **3,272 ns**/max **5,900 ns**; **360** provider cycles/0 errors; **2,160** contexts opened/closed/reset, max active **6**, final **0**; RSS start/peak/end **4,059,136/5,439,488/5,398,528** bytes; process CPU **20.125 s** over 1,800.786 s (**1.118%** avg), working set **5,152,768/5,439,488/5,394,432** bytes, private memory **2,867,200/3,006,464/2,887,680** bytes, handles **58/59/59**, threads **4/4/1** sampled over **1,775** samples; cumulative heap **13,671,490,056** bytes / **11,760,288** allocations (cumulative allocation, not live memory). The 197 ms drift outlier/42 overruns are recorded host scheduling variance (0.67% missed deadlines, zero underruns, zero failed tracks, clean final cleanup). Raw: [soak-0.17.0-m6.json](soak-0.17.0-m6.json) |
| M6.7/M6.9 verification | Full offline verification: `blood check` ok, `blood lint` 0 findings, **881/881** tests (**860** pure/offline + **21** strict `@tag("native")`; 873 prior preserved + 3 voice resilience + 1 music-bot behavior + 4 workload native), **57** core + **30** voice benchmarks (83 existing preserved + 4 new M6 reliability benchmarks; 87 total), native audio/music and libdave measurement runners `ok=true`, fresh isolated local consumers (core 6 deps 1/1 exit 2 without token, voice 7 deps 1/1, Opus 8 deps/FFI 1/1, DAVE 8 deps/FFI 1/1, FFmpeg 8 deps 1/1; missing provider paths fail closed), 76-test standalone bot 76/76, CLI/showcase/commands-tour, music-bot simulator/inspect/doctor/try, production example tests 4/4/help/plan/live-negative checks, and missing-provider negative check (8/8 libopus failures, exit 1). No live Discord, Linux/macOS or GitHub Actions execution; M7 live plan prepared but not executed ([M7-LIVE-VERIFICATION-PLAN.md](M7-LIVE-VERIFICATION-PLAN.md)) |

## M5 offline music player, queue and controls checkpoint summary

| Area | Delivered |
| --- | --- |
| Public music API | `MusicTrack`, `MusicQueue`, `QueuePage`, `MusicPlayer`, `MusicPlayerConfig`, `PlaybackSnapshot`, `RepeatMode`, `PlayerEvent`, `PlayerError`, `PlayerManager`, `MusicPolicy`/`MusicActor`/`MusicAction`, `MusicRuntime`/`MusicRuntimeConfig`/`MusicRuntimeDiagnostics` in `bdiscord_voice` |
| Queue semantics | One `current` + bounded `upcoming` + bounded `history`; stable ids `t-<n>`; enqueue/enqueue_many/insert/play_next/remove/move/clear/skip/previous/shuffle/repeat off/one/all/pagination; seeded deterministic shuffle; atomic limit checks; `previous` respects the queue limit |
| Player controls | play/pause/resume/skip/previous/stop/seek/volume/shuffle/repeat/now-playing/queue/auto-next/bounded failure circuit/idle disconnect/reconnect pause+resume/session replacement + explicit resume; bounded typed events and diagnostics; cleanup closes streams/voice/UDP resources |
| Policy/safety | `MusicPolicy` checks CONNECT/SPEAK, voice membership, same channel, requester ownership, DJ role, moderator permission, cooldown, per-user/global queue limits, destructive clear moderator+confirmation, stale panel generation and refresh throttling. Component custom ids are routing data only and never authorize |
| Runtime integration | `MusicRuntime` service wraps linear `VoiceManager` + `PlayerManager` under a mutex; join/play/pump/shutdown, voice status/snapshot/queue/events/diagnostics. `MusicRuntime.play` requires voice `Ready` and marks audio/playback ready. M5.7 restores audio/playback readiness automatically in `pump` for active players on `Ready` sessions and in `resume` (which requires voice `Ready`), so full reconnect/session replacement need no manual `set_audio_ready`. Provider-aware player capacity accounts for worst-case 2 explicit contexts/player (libopus 63 -> 31 players); `MusicRuntimeConfig.validate` validates 1..64 and rejected joins return `Capacity` before session creation |
| M5.7 voice/player recovery | `AudioPlayerConfig.recovery_timeout_ms` (default 30 s, max 600 s); `AudioPlayer.pump_voice`/`StreamingAudioPlayer.pump_voice` classify transport reconnect/`MediaNotReady`/`NotReady`/DAVE/`QueueFull`/temporary `NotInVoice` as transient (preserve pending frame, no uncontrolled retries, cancellation-aware, bounded by deadline) and readiness-removed/invalid-frame/seal failures as permanent (immediate `Failed`); `StreamingAudioPlayer.pause_voice`/`stop_voice`/`cancel_voice`/`destroy_voice` clear Speaking like `AudioPlayer`; `MusicPlayer.tick_voice` handles generation replacement before resume, requires media readiness before `PlaybackResumed`, suppresses obsolete/false/duplicate resumes and fails predictably on terminal voice failure or recovery timeout |
| M5.7 production example | Optional `examples/music-bot-production` depends on `music_bot` (core app/config in `examples/music-bot-core`) plus official `bdiscord_voice_opus`/`bdiscord_voice_dave`; validates config/env, initializes both providers, resolves self user via `/users/@me`, runs real `VoiceManager`/`MusicRuntime`/effectful `Client` dispatch with periodic pump task, cooperative `RunControl` cancellation and graceful shutdown. Offline native composition test exercises real libopus+libdave MLS group, effectful slash join/play/pause/resume/leave, media transport and peer libdave decrypt/libopus decode. Demo `examples/music-bot -- live` fails closed |
| M5.6 codec/Ogg/queue/lifecycle | Explicit `AudioCodecContexts` owned per `AudioPlayer`/`StreamingAudioPlayer`/stream slot, reset between tracks/seeks and closed on replace/stop/cancel/failure/completion/destroy/shutdown; libopus explicit contexts bounded (63 alongside legacy), stale tokens rejected; `decode_ogg_opus_pcm`/`decode_ogg_opus_file_pcm` exact pre-skip/final-granule PCM decode; in-memory partial-trim Ogg volume repack; streaming partial-trim volume fail-closed `UnsupportedFormat`; atomic duplicate-ID `enqueue_many`; `move_track_checked`/`upcoming_at`; side-effect-free `previous` empty history; no spurious `PlaybackResumed`; manager-backed `AudioPlayer.pause_voice`/`stop_voice`/`cancel_voice`/`destroy_voice`; music-bot `/remove`/`/move`/panel `previous` authorization on actual track requester with stable-ID move; explicit `live`/`plan` subcommands; 10-minute wall-clock soak runner |
| M5.6 real wall-clock soak | `apps/bdiscord-voice-soak` + `scripts/run-soak.ps1/.sh`: 3 guilds synthetic tracks with repeat-all, real clock/ticks, 10 minutes; measures drift/jitter/underruns/overruns/frame-buffer/track-queue high-water, cancellation latency, provider handle cycles, contexts/handles, RSS/heap, cleanup. Simulated benchmarks in `apps/bdiscord-voice-audio-bench` remain separate |
| M4.1 pipeline verification | `apps/bdiscord-voice-interop` runs full PCM -> official libopus encode -> two real official libdave v1.3.0 sessions -> AES-256-GCM/XChaCha20 RTP -> real localhost UDP -> open/decrypt -> libopus decode in both modes and RTP rollover. Streaming sources/player are bounded and cancellable; FFmpeg is local-path-only with protocol whitelist, no shell evaluation, bounded output/timeout and cancellable cleanup |
| Example | `examples/music-bot-core` (package `music_bot`) holds reusable `MusicBotConfig`/commands/panel/`MusicBotApp`; offline `examples/music-bot` provides the 17 derived/effectful commands (`/join /leave /play /pause /resume /skip /stop /queue /nowplaying /volume /shuffle /repeat /remove /move /clear /seek /panel`), Components V2 control panel, policy/safety/DJ/cooldown/limits/confirmation, extensible catalog, bounded `MusicPresence`, deterministic simulator/demo encoder (no native codec), read-only `plan`, disabled demo `live` (fails closed), and an offline effectful-client integration test. Optional `examples/music-bot-production` composes the same app/config with official `LibOpus.Live`/`LibDave.Live`, real `VoiceManager`/`MusicRuntime`, `/users/@me` self-user resolution, periodic pumping, cooperative cancellation, graceful shutdown and an offline native composition test |
| Tests/benchmarks | **873/873** tests at the M5.7 checkpoint (856 prior M5.6 preserved + 17 M5.7: 13 voice/audio/music regressions + 3 production pure + 1 production native composition): **856** pure/offline + **17** strict `@tag("native")` provider tests; **83** pure benchmarks (57 core preserved + 26 voice/DAVE/audio/music), allocations unchanged; audio/music and dave measurement runners `ok=true`; >=10-minute wall-clock offline soak repeated for M5.7; full reconciliations in [TESTING.md](TESTING.md#0170-m57-final-correctness-and-production-provider-follow-up-windows-x86-64-blood-0026) |
| Documentation | [MUSIC.md](MUSIC.md), [examples/music-bot/README.md](../examples/music-bot/README.md), updated VOICE/API/TESTING/PERFORMANCE/COMPATIBILITY/THREAT-MODEL/PLATFORM-SUPPORT/README/CHANGELOG/CI |
| Limitations | No live Discord voice/audio transmission, no audio receive/recording, no authenticated Discord operations, no Linux/macOS execution in this environment; production codecs require the optional official libopus/libdave providers; example catalog is local/synthetic and application-provided providers handle external media |

### M5 verification details (Windows x86-64, Blood 0.0.26)

- **Tests (M5.7 follow-up):** 873/873 passed (`picked=873 executed=873 passed=873 failed=0 skipped=0 refused=0`), preserving all 856 M5.6 tests and adding 17 M5.7 regressions (13 voice/audio/music + 3 production config/env/self-user + 1 production native composition); split as **856/856** pure/offline (`--skip-tag native`) and **17/17** strict native provider tests (`--tag native` / `scripts/test-native-providers.ps1`). An injected missing libopus path made the strict lane fail loudly. Benchmarks 57 core + 26 voice/DAVE/audio/music preserved with allocations unchanged; audio/music and dave measurement runners `ok=true`; >=10-minute wall-clock synthetic/local soak repeated for M5.7 with zero underruns/overruns and clean context/handle shutdown (see [TESTING.md](TESTING.md) and [soak-0.17.0-m5.7.json](soak-0.17.0-m5.7.json)).
- **Tests (M5.6 follow-up):** 856/856 passed (`picked=856 executed=856 passed=856 failed=0 skipped=0 refused=0`), preserving all 841 prior M5.5 tests and adding 15 M5.6 regressions (9 voice/audio/music + 5 libopus + 1 music-bot integration); split as **840/840** pure/offline (`--skip-tag native`) and **16/16** strict native provider tests (`--tag native` / `scripts/test-native-providers.ps1`). An injected missing libopus path made the strict lane fail loudly (`exit 1`, 8 failures). Benchmarks 57 core + 26 voice/DAVE/audio/music preserved with allocations unchanged; audio/music and dave measurement runners `ok=true`; >=10-minute wall-clock synthetic/local soak passed with zero underruns/overruns and clean context/handle shutdown (see [TESTING.md](TESTING.md) and [soak-0.17.0-m5.6.json](soak-0.17.0-m5.6.json)).
- **Tests (M5.5 review reconciliation at `f4ddc06`):** 841/841 passed (`picked=841 executed=841 passed=841 failed=0 skipped=0 refused=0`), preserving all 834 prior M4.1/M5 tests and adding 7 review regressions; split as **829/829** pure/offline (`--skip-tag native`) and **12/12** strict native provider tests (`--tag native` / `scripts/test-native-providers.ps1`). An injected missing libopus path made the strict lane fail loudly (`exit 1`, 5 failures), proving no early-return pass. Prior M4.1/M5 checkpoint: 834 tests (811 preserved + 23: 3 M4.1 streaming, 2 real-provider interop, 11 M5 core/policy/runtime, 2 M5 stress, 5 music-bot example).
- **Benchmarks:** 57/57 core benchmarks preserved; 26/26 voice/DAVE/audio/music pure benchmarks (22 preserved + 4 M5 music); audio/music measurement runner `ok=true` with official libopus 1.6.1 and FFmpeg 9.0.1.
- **M4.1 real-provider interop:** `apps/bdiscord-voice-interop` 2/2 passed for both AES-256-GCM and XChaCha20-Poly1305 RTP modes plus RTP rollover over a real localhost UDP socket, with all native sessions and UDP sockets cleaned up.
- **Music-bot example:** `examples/music-bot` 5/5 tests; `blood run examples/music-bot` prints all 20 scenarios true (`media_frames=8`, `udp_packets=9`, `active_udp=0`, `active_voice=0`); `inspect`/`doctor`/`try` via `simulator_exec_words` work offline.
- **Independent consumers against a current-tree snapshot at `f4ddc06`:** core-only (6 verified deps, check/lint 0, 1/1 test), optional voice (7 deps, 1/1), optional DAVE (8 deps, `allow_ffi`, 2/2), optional audio (9 deps, `allow_ffi`, 1/1), music consumer (7 deps, 1/1) and standalone 76-test bot (6 deps, check/lint 0, **76/76** native tests); all lock/check/lint/test passed. Prior snapshot `v0.17.0-m5-ci` had the same consumer counts plus builds/runs (core exits 2 without token).

## M4 offline audio/media checkpoint summary

| Area | Delivered |
| --- | --- |
| M3 follow-up / Blood-native boundary | Investigated direct Blood FFI to libdave (`@indirect`, dynamic loader, callbacks, hot-box state). It works in a root program/test, but reusable Blood 0.0.26 library layers require propagating `std.Unsafe` and extern loader/API services to every consumer; the existing minimal C ABI shim (`apps/bdiscord-voice-dave/shim.c`) remains the isolated boundary and contains no cryptography. Shim/provider extended with official libdave frame crypto (`daveEncryptorSetKeyRatchet`, prepare/encrypt/decrypt) and fail-closed default `DaveProvider` media methods. Per libdave v1.3.0 `dave.h`, key-ratchet set/transition calls do not take ownership: the shim keeps the encryptor ratchet alive until `daveEncryptorDestroy` and keeps the decryptor ratchet alive through decrypt and `daveDecryptorDestroy` |
| Official libdave interoperability | Offline test `scripts/libdave-interop-fixture.mjs` implements the upstream `WasmBindings-test.ts` external-sender fixture pattern. Node maintained crypto signs the test-only MLS external Add proposal; all MLS group, ratchet and frame crypto is performed by two real official libdave DLL sessions. Group established, key ratchets matched, Opus frames encrypted/decrypted both directions, cleanup 0 active sessions. Library init and DAVE readiness are distinct from encrypted-media readiness |
| Media transport | Pure-Blood `media.blood`: RTP Opus packetization (`0x80`, payload type `0x78`, sequence/timestamp/SSRC), `aead_aes256_gcm_rtpsize` using maintained `std.crypto.AesGcmKey`, `aead_xchacha20_poly1305_rtpsize` using maintained `std.crypto` ChaCha20/Poly1305 primitives with a repository-local standard HChaCha20 key-derivation construction (not independently audited), 4-byte nonce suffix, 12-byte RTP header AAD, local open/tamper checks. Known-answer packets verified against independent Node crypto |
| Audio pipeline | Pure-Blood `audio_source.blood`/`audio_player.blood`: `AudioSource` (`Pcm`, `Wav`, `OggOpus`, `OpusFrames`), `AudioTrack`, `AudioEncoder` seam (fail-closed `Unavailable` default), WAV parser (PCM 8/16/24/32, float32, extensible, chunk bounds), single-stream Ogg Opus demuxer (CRC, OpusHead/Tags, packet duration), linear resampling/folding to 48 kHz stereo, volume re-encode through provider, bounded deterministic `AudioPlayer` with `now_ms` scheduling, buffer capacity/initial buffering, backpressure, underrun/overrun/drift metrics, pause/resume/stop/cancel, cancellation token checks and cleanup |
| Optional native audio providers | `apps/bdiscord-voice-opus` (`bdiscord_voice_opus`): minimal C shim dynamically loads verified official Xiph.Org libopus 1.6.1 (pinned source and Windows x64 DLL SHA-256; non-Windows requires an explicit verified SHA-256), owns isolated per-layer 48 kHz stereo encoder/decoder contexts destroyed on layer shutdown, implements `AudioEncoder`; real encode/decode/volume/WAV/player tests. `apps/bdiscord-voice-ffmpeg`: optional CLI bridge invoking user-installed FFmpeg to decode local authorized/synthetic files to 48 kHz stereo PCM16 WAV bytes, bounded timeout/output and fail-closed missing/error paths. Neither is linked into core or pure voice packages |
| VoiceManager media integration | `VoiceConfig.media_transport_enabled` (default false), session key capture into `MediaTransport`, additive `MediaReadiness` fields (`playback_ready`, `media_transport_enabled`), `set_audio_source_ready`/`set_playback_ready`/`set_audio_ready`, `send_audio_frame_at`/`send_audio_frame_at_with_dave` ordering DAVE frame encryption -> transport encryption -> bounded UDP send; legacy `send_audio` remains fail-closed; cleanup wipes key/transport state and closes UDP/provider resources |
| Developer APIs/examples | `AudioSource`, `AudioTrack`, `AudioPlayer`, `PlaybackState`, `PlaybackError`, `PlaybackMetrics`, `AudioSink`, `AudioEncoder`; independently compiling `examples/voice-audio` demonstrates local WAV, pre-encoded Opus source, start/pause/resume/stop, volume, cancellation, missing dependency, invalid audio and fake voice transport delivery |
| Tests/benchmarks | **811/811** native tests (all 783 M3 tests preserved + 20 voice/media/audio tests + 1 additional official libdave interop test + 4 libopus + 2 FFmpeg + 1 voice-audio example); **79** pure benchmarks (57 core preserved + 22 voice/DAVE/audio); native libopus/FFmpeg/playback measurement runner `apps/bdiscord-voice-audio-bench` |
| Limitations | No live Discord voice/audio transmission, no audio receive/reception, no authenticated Discord operations, no Linux/macOS execution in this environment; FFmpeg decode uses external CLI; playback examples/providers are offline-verified; M5 queues/shuffle/repeat/full music controls are intentionally not implemented |

The optional package `apps/bdiscord-voice/` (`bdiscord_voice`) is separate from core `apps/bdiscord/` (`bdiscord`). Ordinary bots that do not depend on it require no voice code, native library, FFI grant or additional capability. Core changes are additive: a generic Gateway bridge and optional bridge-aware run entry points; existing public signatures and non-voice consumers are unchanged.

The optional native provider `apps/bdiscord-voice-dave/` (`bdiscord_voice_dave`) is a separate package. It compiles a small C ABI shim that dynamically loads the official shared library at runtime; it does not link libdave into core `bdiscord` or pure-Blood `bdiscord_voice`. Consumers that do not depend on it need no libdave, Opus, FFmpeg or FFI.

## What M1, M2 and M3 provide

| Area | Delivered |
| --- | --- |
| Connection management | `VoiceManager`, per-guild sessions, explicit `ConnectionPhase` states, join/move/leave/disconnect/cancel/shutdown, duplicate-join prevention, channel/guild/intent/CONNECT-permission validation, self-mute/self-deafen, multi-guild isolation, timeouts, cooperative cancellation and deterministic cleanup |
| Gateway integration | `bdiscord.GatewayBridge` / `GatewayBridgeService` deliver raw `VOICE_STATE_UPDATE` and `VOICE_SERVER_UPDATE` signals (including the voice token) only inside the in-process bridge, and drain bounded outbound Gateway Opcode 4 frames through the existing `GatewayTransport`. Existing `Client.run_*` entry points provide `GatewayBridgeService.None`; bridge-aware entry points consume a caller-supplied handle |
| Voice transport | Injectable `VoiceTransport` service with a live `http.WsConn` layer (`VoiceTransport.Live`), versioned `wss://<endpoint>/?v=8` URL validation, text/binary/close/timeout events, bounded per-session outbound queue, heartbeat/ACK, `seq_ack`, buffered-resume sequence tracking, resume preserving the UDP socket and Select Protocol, bounded reconnect attempts with exponential backoff, close-code classification and endpoint changes |
| UDP / discovery | Injectable `VoiceUdp` service with a live `std.sys.Net` layer (`VoiceUdp.Live`), 74-byte IP Discovery request/response codec, SSRC validation, discovery deadlines, socket cleanup |
| Session negotiation | Identify with `max_dave_protocol_version = 1`, Ready parsing, AES256-GCM preference with XChaCha20-Poly1305 fallback, once-only Select Protocol, Session Description validation, Speaking state |
| M2 follow-up runtime integration | `VoiceCommandRuntime` bounded typed queue (`VoiceCommand.Join/Move/Leave/Status/Cancel`) with per-guild queue cap 8, global cap 64, bounded 8-command pump, pre-enqueue cancellation-token checks, deadline expiry, typed `Cancel` that drops pending work for the guild, redacted metrics, and `Live`/`LiveWithDave` layers. `examples/voice-runtime` proves an effectful `bdiscord.AppHandlers` layer submitting to the real `VoiceManager` without a second command framework |
| M2 follow-up socket verification | Real local UDP socket test for `VoiceUdp.Live` IP Discovery and a real local loopback WebSocket test through the same live `http.WsConn` adapter code (`VoiceTransport.LiveLoopback` is a test-only loopback-only layer; production `VoiceTransport.Live` remains wss-only). Clearly separated from fake-seam tests |
| M3 DAVE provider | Optional `bdiscord_voice_dave` package: `DaveProvider` seam in `bdiscord_voice`, `LibDave.Live` implementation, dynamic loading of official `discord/libdave` v1.3.0, SHA-256 library integrity verification, protocol version check, discard-only native log sink, explicit session-token ownership, cancellation-aware init, per-guild session isolation, redacted diagnostics/errors, fail-closed unavailable/incompatible paths |
| DAVE gateway coverage | Opcodes 21–31 reviewed by direction: server 21/22/24 JSON and 25/27/29/30 binary; client 23/31 JSON and 26/28 binary. Client-only opcodes received from the server fail closed. Handles transitions, epochs, key packages, proposals, commits, welcomes, invalid commit/welcome recovery (31 + reset/re-init + fresh key package), and protocol-0 downgrade |
| Fail-closed media boundary | `MediaReadiness` separates `transport_ready`, `dave_required`, `dave_ready`, `audio_ready` and `media_ready`. M3 may advance `dave_ready` only after a real provider session is initialized, established and has a self key ratchet; `audio_ready` and `media_ready` remain false. `send_audio` always refuses and increments a counter. `4017` fails with `DAVEUnavailable`; unavailable/incompatible/failed providers never mark media ready |
| Developer experience | `examples/voice-commands` derived-command schema/policy demo; `examples/voice-runtime` effectful `AppHandlers` → `VoiceCommandRuntime` → real `VoiceManager` demo; `examples/voice-recovery` offline transport/recovery/stress demo; `apps/bdiscord-voice-dave-bench` native provider measurement runner |
| Diagnostics | Identifier-free `VoiceDiagnostics` and `DaveDiagnostics` counters, credential-safe `VoiceError`/`DaveError`, redacted `VoiceLogRecord`, redacted `Show` for outbound frames and Gateway voice events |

## Public API overview

Core bridge additions (`bdiscord`):

```blood
pub struct GatewayBridge { .. }
pub fn GatewayBridge.new() -> GatewayBridge
pub fn GatewayBridge.share(b: GatewayBridge) -> GatewayBridge
pub fn GatewayBridge.close(move b: GatewayBridge)
pub fn GatewayBridge.enqueue_voice_state(b: GatewayBridge, guild_id: str, channel_id: str, flags: GatewayVoiceFlags) -> Result<(), str>
pub fn GatewayBridge.take_voice_events(b: GatewayBridge) -> Vec<GatewayVoiceEvent>
pub fn GatewayBridge.take_outbound(b: GatewayBridge) -> Vec<str>
pub fn GatewayBridge.pending_outbound(b: GatewayBridge) -> u64

pub struct Client { .. }
pub fn Client.run_report_controlled_shared_with_transport_and_bridge(
    bot: Client, token: str, seconds: u64, gate: Channel<StartGate>,
    control: RunControl, move bridge: GatewayBridge) -> RunReport
pub fn Client.run_report_controlled_with_bridge(
    bot: Client, token: str, seconds: u64, gate: Channel<StartGate>,
    control: RunControl, move bridge: GatewayBridge) -> RunReport
```

Optional voice package (`bdiscord_voice`):

```blood
pub fn VoiceManager.new(config: VoiceConfig) -> VoiceManager
pub fn VoiceManager.with_bridge(config: VoiceConfig, move bridge: bdiscord.GatewayBridge) -> VoiceManager
pub fn VoiceManager.join(m, guild_id, channel_id, opts) -> Result<VoiceStatus, VoiceError>
pub fn VoiceManager.join_with_dave(m, guild_id, channel_id, opts) -> Result<VoiceStatus, VoiceError>
pub fn VoiceManager.move_channel(m, guild_id, channel_id, opts) -> Result<VoiceStatus, VoiceError>
pub fn VoiceManager.move_channel_with_dave(m, guild_id, channel_id, opts) -> Result<VoiceStatus, VoiceError>
pub fn VoiceManager.leave(m, guild_id) -> Result<(), VoiceError>
pub fn VoiceManager.leave_with_dave(m, guild_id) -> Result<(), VoiceError>
pub fn VoiceManager.disconnect(m, guild_id) -> Result<(), VoiceError>
pub fn VoiceManager.cancel(m, guild_id) -> Result<(), VoiceError>
pub fn VoiceManager.pump(m, now_ms) -> () needs { VoiceTransport, VoiceUdp }
pub fn VoiceManager.pump_with_dave(m, now_ms) -> () needs { VoiceTransport, VoiceUdp, DaveProvider }
pub fn VoiceManager.on_gateway_event(m, event, now_ms) -> ()
pub fn VoiceManager.on_gateway_event_with_dave(m, event, now_ms) -> () needs { VoiceTransport, VoiceUdp, DaveProvider }
pub fn VoiceManager.status(m, guild_id) -> Option<VoiceStatus>
pub fn VoiceManager.media_readiness(m, guild_id) -> Result<MediaReadiness, VoiceError>
pub fn VoiceManager.request_speaking(m, guild_id, speaking) -> Result<(), VoiceError>
pub fn VoiceManager.send_audio(m, guild_id, frame) -> Result<(), VoiceError>
pub fn VoiceManager.diagnostics(m) -> VoiceDiagnostics
pub fn VoiceManager.shutdown(move m, now_ms) -> VoiceDiagnostics
pub fn VoiceManager.shutdown_with_dave(move m, now_ms) -> VoiceDiagnostics needs { VoiceTransport, VoiceUdp, DaveProvider }
```

The original M1/M2 methods remain source-compatible and provide `DaveProvider.Unavailable` internally (fail-closed, no DAVE). Callers that want real DAVE use the `_with_dave` variants (or `_with_dave` `_at` variants) with a provided `DaveProvider`; `VoiceCommandRuntime.LiveWithDave` wraps this for effectful handlers. Deterministic `_at` variants take explicit monotonic milliseconds. `VoiceManager` holds a linear Gateway bridge handle when attached, so callers consume it with `shutdown`/`close`; `shutdown` sends leave requests, closes every WebSocket/UDP resource, destroys provider sessions and releases the bridge handle.

Transport/UDP seams are public services so tests and applications can inject deterministic layers:

```blood
pub service VoiceTransport {
    fn connect(url: str, now_ms: u64) -> Result<u64, VoiceTransportError>;
    fn send_text(id: u64, text: str, deadline_ms: u64) -> Result<(), VoiceTransportError>;
    fn send_binary(id: u64, bytes: [u8], deadline_ms: u64) -> Result<(), VoiceTransportError>;
    fn next_event(id: u64, deadline_ms: u64) -> Result<Option<VoiceEvent>, VoiceTransportError>;
    fn close(id: u64, code: u16, timeout_ms: u64);
    fn abort(id: u64);
}

pub service VoiceUdp {
    fn open() -> Result<u64, VoiceUdpError>;
    fn send_to(id: u64, address: str, port: u16, bytes: [u8]) -> Result<(), VoiceUdpError>;
    fn recv_from(id: u64, max_bytes: u64, timeout_ms: u64) -> Result<Option<Vec<u8>>, VoiceUdpError>;
    fn close(id: u64);
}
```

`VoiceTransport.Live` and `VoiceUdp.Live` are production I/O adapters using maintained `http.WsConn` and `std.sys.Net`. `VoiceTransport.LiveLoopback` is a test-only loopback-only adapter sharing the same live code path; it never accepts non-loopback hosts and production `VoiceTransport.Live` remains wss-only.

### Effectful command runtime

```blood
pub enum VoiceCommand {
    Join { guild_id: str, channel_id: str, options: JoinOptions },
    Move { guild_id: str, channel_id: str, options: JoinOptions },
    Leave { guild_id: str },
    Status { guild_id: str },
    Cancel { guild_id: str },
}

pub service VoiceCommandRuntime {
    fn submit(command: VoiceCommand, deadline_ms: u64, cancel: Option<std.tasks.CancelToken>) -> Result<u64, VoiceError>;
    fn pump(now_ms: u64) -> VoicePumpReport;
    fn status(guild_id: str) -> Option<VoiceStatus>;
    fn diagnostics() -> VoiceCommandDiagnostics;
    fn outcomes() -> Vec<VoiceCommandOutcome>;
    fn shutdown(now_ms: u64) -> VoiceDiagnostics;
}

pub layer VoiceCommandRuntime.Live(move manager: VoiceManager): VoiceCommandRuntime
    needs { VoiceTransport, VoiceUdp, std.tasks.Tasks }
pub layer VoiceCommandRuntime.LiveWithDave(move manager: VoiceManager): VoiceCommandRuntime
    needs { VoiceTransport, VoiceUdp, std.tasks.Tasks, DaveProvider }
```

An effectful `AppHandlers` layer submits typed commands and returns immediately; it never touches sockets or `VoiceManager` directly. `submit` validates IDs, rejects already-cancelled tokens, enforces per-guild (8) and global (64) bounds, and returns `queue_full`/`cancelled` safely. `pump` drains at most 8 commands, checks deadlines, honors a later `Cancel` for the same guild, then pumps the manager once. This preserves Gateway responsiveness because handlers only enqueue or read a snapshot; socket I/O stays in the manager pump.

### DAVE provider seam

```blood
pub service DaveProvider {
    fn available() -> bool;
    fn info() -> DaveProviderInfo;
    fn diagnostics() -> DaveDiagnostics;
    fn create_session(group_id: u64, protocol_version: u16, self_user_id: str, cancel: Option<std.tasks.CancelToken>) -> Result<u64, DaveError>;
    fn init_session(session_id: u64, group_id: u64, protocol_version: u16, self_user_id: str, cancel: Option<std.tasks.CancelToken>) -> Result<(), DaveError>;
    fn destroy_session(session_id: u64) -> Result<(), DaveError>;
    fn reset_session(session_id: u64) -> Result<(), DaveError>;
    fn set_protocol_version(session_id: u64, version: u16) -> Result<(), DaveError>;
    fn session_protocol_version(session_id: u64) -> Result<u16, DaveError>;
    fn set_external_sender(session_id: u64, bytes: [u8]) -> Result<(), DaveError>;
    fn add_recognized_user(session_id: u64, user_id: str) -> Result<(), DaveError>;
    fn remove_recognized_user(session_id: u64, user_id: str) -> Result<(), DaveError>;
    fn key_package(session_id: u64) -> Result<Vec<u8>, DaveError>;
    fn process_proposals(session_id: u64, bytes: [u8]) -> Result<Option<Vec<u8>>, DaveError>;
    fn process_commit(session_id: u64, bytes: [u8]) -> Result<DaveCommitOutcome, DaveError>;
    fn process_welcome(session_id: u64, bytes: [u8]) -> Result<DaveWelcomeOutcome, DaveError>;
    fn has_key_ratchet(session_id: u64, user_id: str) -> Result<bool, DaveError>;
    fn is_established(session_id: u64) -> Result<bool, DaveError>;
    fn probe_media_fail_closed() -> Result<bool, DaveError>;
}
```

`DaveProvider.Unavailable` is the fail-closed default. `bdiscord_voice_dave.LibDave.Live(config)` is the official libdave implementation; consumers provide `bdiscord_voice_dave.LibDaveShim` (the FFI service) and the layer:

```blood
let cfg = bdiscord_voice_dave.LibDaveConfig.official(
    "apps/bdiscord-voice-dave/vendor/libdave.dll") // or .so/.dylib

provide {
    std.sys.SystemFs,
    std.tasks.Tasks = std.tasks.PoolTasks,
    bdiscord_voice_dave.LibDaveShim,
    bdiscord_voice_dave.LibDave.Live(cfg),
} {
    let info = bdiscord_voice.DaveProvider.info()
    assert info.available && info.integrity_verified
    let .Ok(session) = bdiscord_voice.DaveProvider.create_session(
        42u64, 1u16, "123456789012345678", .None) else { return }
    let .Ok(kp) = bdiscord_voice.DaveProvider.key_package(session) else { return }
    let _ = bdiscord_voice.DaveProvider.destroy_session(session)
    let _ = kp
}
```

A consumer package that depends on `bdiscord_voice_dave` needs `allow_ffi: true` on that dependency (or a root `Grant { via, allow_ffi: true }`) and declares its FFI symbol list (`ffi: Ffi { symbols: ["bdave_*"] }`) when providing the service outside `main`/tests.

## DAVE gateway opcode matrix (M3)

| Opcode | Direction | Transport | M3 handling |
| ---: | --- | --- | --- |
| 21 Prepare Transition | server → client | JSON text | Validates `protocol_version`/`transition_id`; transition 0 executes immediately; otherwise stores pending transition and sends 23. Protocol 0 downgrade is executed on 22 with provider reset and `dave_required=false` |
| 22 Execute Transition | server → client | JSON text | Looks up pending transition; applies protocol version/readiness or completes protocol-0 downgrade; stale IDs ignored and counted |
| 23 Transition Ready | client → server | JSON text | Sent after prepared transitions, accepted commits and welcomed joins (when transition ID is non-zero); server-sent 23 is a protocol error and fails closed |
| 24 Prepare Epoch | server → client | JSON text | `epoch=1` resets/re-inits the provider group and sends a fresh key package (26); `epoch>1` updates provider protocol version and readiness while retaining the group |
| 25 MLS External Sender | server → client | Binary | Stored pending if the session is not yet created; applied through the official provider otherwise; invalid packages fail closed |
| 26 MLS Key Package | client → server | Binary | Built from the official provider's marshalled key package after session init, epoch reset and invalid-commit/welcome recovery |
| 27 MLS Proposals | server → client | Binary | Passed to official provider `ProcessProposals`; any commit/welcome result is sent as client binary opcode 28 |
| 28 MLS Commit Welcome | client → server | Binary | Carries official provider commit/welcome bytes; server-sent 28 is a protocol error |
| 29 MLS Announce Commit Transition | server → client | Binary | Parses transition ID + commit; `Applied` sends 23; `Ignored` does nothing; `Failed` sends 31 and performs reset/re-init + fresh key package |
| 30 MLS Welcome | server → client | Binary | Parses transition ID + welcome; `Joined` sends 23; `Failed` sends 31 and performs reset/re-init + fresh key package |
| 31 MLS Invalid Commit Welcome | client → server | JSON text | Sent with the failed transition ID; local provider state is reset, re-initialized and a new key package (26) is sent; server-sent 31 is a protocol error |

## Lifecycle and state rules

- `AwaitingGateway` accepts `VOICE_STATE_UPDATE` and `VOICE_SERVER_UPDATE` in either order; a voice WebSocket opens only after both are present and valid.
- State updates are filtered by configured/join self user id when present and must match the requested channel; unknown guilds, duplicate state updates, stale server updates, wrong-channel/wrong-user events and invalid endpoints are ignored or failed closed with explicit diagnostics.
- Moving channels closes the old WebSocket/UDP socket and provider session, resets protocol/sequence/DAVE state, increments the session generation and sends a fresh Opcode 4 update. Endpoint/token changes similarly start a fresh handshake; a null endpoint disconnects and waits for a new server allocation.
- `Hello` sends Identify (or Resume when reconnecting a selected session). `Ready` opens UDP, sends IP Discovery and waits for a matching SSRC response before sending Select Protocol once. IPv6 voice endpoints are accepted as bracketed literals (`[addr]` or `[addr]:port`) and bracketed Ready addresses are stripped; live UDP sockets are opened with the destination address family (`VoiceUdp.open_for`). The Opcode 2 Ready server endpoint is retained as the UDP media destination after IP Discovery, while the discovered client endpoint is used only for Select Protocol. Session Description validates the selected mode and 32-byte key length, records only the key length and DAVE version, and enters `Ready` (transport-ready only).
- DAVE version parsing on Session Description validates the full `u64` before narrowing: values above 65535 fail as `transport_protocol`; valid values above the supported/configured maximum fail as `dave_unavailable`; omitted/null values default to 0. On Session Description with DAVE version > 0, `VoiceManager` asks `DaveProvider` to create/init a per-guild session and sends the key package; provider unavailability/incompatibility leaves `dave_ready=false` and `media_ready=false`. Provider errors are recorded as short redacted codes in `VoiceStatus.dave_error`.
- Recognized protocol participants (`VOICE_STATE_UPDATE`/op11/op13 and `GUILD_CREATE`) are remembered per guild and re-seeded into active sessions/DAVE create/recreate/full reconnect; public `VoiceManager.replace_recognized_users`/`clear_recognized_users`/`recognized_user_count` support authoritative snapshot replacement. Membership is cleared on explicit leave, channel move, terminal failure, shutdown or snapshot replacement. Recognition is protocol/DAVE state only and is separate from application authorization; production safety remains fail-closed and independently enforced.
- Multi-guild polling shares a bounded budget (`MAX_WS_POLL_SESSIONS_PER_PUMP = 4`) across WebSocket sessions per pump with round-robin rotation, while timers/outbound/UDP processing continues for every session and each session drains at most 64 inbound events per poll; with N pollable sessions a session is polled at least every `ceil(N/4)` pumps (~`ceil(N/4) * 20 ms` at the production cadence), excess queued events wait for the next poll, and a live idle poll may wait up to 1 ms. The workload poll-budget runner is a **synthetic** fake-transport/1 ms model, not live network latency; see [M7-D-INVESTIGATION-PLAN.md](M7-D-INVESTIGATION-PLAN.md) for the future live measurement plan. Production music-bot cadence is anchored to absolute `next_pump_ms` with a 1 ms minimum backoff and a bounded `max_frames_per_pump=4` catch-up budget; the synthetic poll-budget workload measures this for 1/3/5/10/16/31 guilds with 0 missed deadlines, 0 ms fairness spread, 21 ms max delivery gap and 1 ms max drift in the recorded run.
- `dave_ready` advances only after a provider session is established and the official library reports a key ratchet for the self user (and after the transition is executed for group changes). `audio_ready` and `media_ready` are never set by M3; `send_audio` always refuses (`DAVEUnavailable` when DAVE is required but not ready, otherwise `MediaNotReady`).
- Heartbeats include `t` and `seq_ack`; matching ACK clears the deadline, a wrong nonce or missed deadline triggers reconnect/resume, and sequence numbers from JSON `seq` or binary DAVE server frames update `seq_ack`.
- Resume opens a new WebSocket, sends Opcode 7 after Hello with `seq_ack`, preserves Select Protocol, the UDP socket and DAVE session state, and only returns to `Ready` on Opcode 9. Close codes `4006`/`4009` restart the Gateway flow; `4015`/abnormal closes resume; fatal codes including `4017` fail closed.
- Reconnect attempts are bounded (`max_reconnect_attempts`) with exponential backoff (`reconnect_base_ms`..`reconnect_max_ms`); exhaustion enters `Failed` with `reconnect_exhausted`.
- Outbound control frames use a bounded per-session queue (`outbound_queue_capacity`, default 64). Saturation refuses new frames and increments `backpressure_events`/diagnostics rather than overwriting; the Gateway bridge has a separate 64-frame outbound bound.

## libdave installation, verification and licensing

The provider is optional. Core `bdiscord` and pure-Blood `bdiscord_voice` have no libdave, Opus, FFmpeg or FFI dependency.

1. Install the official `discord/libdave` v1.3.0 release shared library into the ignored vendor directory:

```powershell
# Windows PowerShell
powershell -ExecutionPolicy Bypass -File scripts/install-libdave.ps1
```

```sh
# Linux / macOS
sh scripts/install-libdave.sh
```

The installers download only `https://github.com/discord/libdave/releases/download/v1.3.0/cpp/...`, verify the pinned archive SHA-256, extract `libdave.dll`/`libdave.so`/`libdave.dylib` plus the third-party license files, and verify the extracted library SHA-256 before moving it into `apps/bdiscord-voice-dave/vendor/`. The pinned values are:

| Platform | Archive SHA-256 | Library SHA-256 |
| --- | --- | --- |
| Windows X64 | `82993c4a9e5836f1dca01b4f7afeba72454321034dc41fda74bc239f620be6a2` | `1764d01a717acc27e6f89d168b26674289999b36ff4690fd963e8c4acf84602e` |
| Linux X64 | `096e2b4cb64f4c9a5551b954ff717a89db7c5fe94e901860c339dd98d6f2c15d` | `3e44c3e5126a667b3c16cd4ca382054ea277b30eff9e54cf1158dca9b7fc10e2` |
| Linux ARM64 | `024bb556da335c884471256bcb30e4871e19b0a63aaaf9eec9898f83d8e5f81c` | `9051370e90c0f6ba9cbdb4d55c43ff2a37fe7138e552043bebde0238490e48bc` |
| macOS ARM64 | `111e46c61f2fa7ef23c7a2f7840330e59bcdb75e77728d2244536a031e601e02` | `9e7f9e28462cc907d464a116e3bccae09d6847ba85bfd7647246a2ea78e31ac0` |
| macOS X64 | `041140b9fe4059e777d512219f796d00c8a3e38e98eb14cd49c9c5804b64367a` | `9fb1e2936550def4992a8221835d98e41a4d3fa0bcb6b9e186726b7462ac403c` |

2. Point `LibDaveConfig.library_path` at the installed file (or use `LibDaveConfig.official(path)`). `LibDave.Live` verifies the file SHA-256 again at layer initialization, dynamically loads it, validates all required exported C ABI symbols and requires `daveMaxSupportedProtocolVersion() == 1`. Missing files, hash mismatches, missing symbols, wrong protocol versions and unsupported platforms all fail closed with `available() == false` and redacted error codes; no session is created and media remains blocked.
3. The vendor binary and extracted licenses are gitignored and are not committed. Keep the `licenses/` files next to the installed library when distributing an application.

### Native dependency and license summary

- **libdave**: MIT License, Copyright (c) 2024 Discord. The C API used is the official v1.3.0 `dave.h` ABI; no cryptography is implemented in the libdave shim/provider. The shim dynamically loads the library, installs a discard-only log sink, validates symbols, owns session handles, follows the upstream non-ownership rule for key ratchets (kept alive until encryptor/decryptor destruction) and copies caller-sized output buffers. (Separately, the pure-Blood media transport contains a local standard HChaCha20 composition over `std.crypto` primitives; see the media transport section.)
- **BoringSSL** (bundled in the official libdave release): OpenSSL/SSLeay plus ISC-style licenses; see the extracted `licenses/boringssl`.
- **mlspp** (Cisco): BSD 2-Clause License; see `licenses/mlspp`.
- **nlohmann-json**: MIT License; see `licenses/nlohmann-json`.
- **Discord Blood**: MIT License (repository `licenses/LICENSE`). The optional provider package does not redistribute libdave itself; installations must retain the upstream license files.

### Native safety controls

- `LibDave.Live` owns a bounded session table (maximum configured `max_sessions`, default 64; shim hard limit 256) and destroys any remaining native sessions plus releases the library on layer scope exit. `VoiceManager` destroys its per-guild provider session on leave/move/full reconnect/fatal close/shutdown; resume keeps the session.
- `create_session`/`init_session` check the supplied cancellation token before create, between create and init, after init and before returning. A cancelled init destroys the newly created native handle.
- The shim installs its discard-only log sink before any session creation. Native log messages, file paths and raw protocol/key bytes are never copied into Blood diagnostics or output; only severity counters are retained (`native_logs_discarded`). Error/status JSON is fixed-code/counter only.
- The shim validates session tokens with slot generations, so stale/destroyed tokens return `not_initialized`; it rejects overlong IDs/paths and invalid output buffer sizes.
- `probe_media_fail_closed` uses the official encryptor without a key ratchet and requires the official library's `MISSING_KEY_RATCHET` result; it never enables audio transmission.

## M4 audio pipeline, media transport and provider API

### Audio API (`bdiscord_voice`)

```blood
pub enum PlaybackState { Idle, Buffering, Playing, Paused, Stopped, Completed, Failed }
pub enum PlaybackError {
    InvalidAudio, UnsupportedFormat, MissingDependency, EncoderFailed, DecoderFailed,
    BufferFull, NotLoaded, InvalidState, Cancelled, Backpressure, TransportFailed,
    InvalidVolume, Io,
}
pub struct PlaybackMetrics { frames_enqueued, frames_played, frames_dropped, frames_skipped,
    underruns, overruns, backpressure_events, buffer_high_water, bytes_sent,
    cancellations, started_at_ms, last_frame_at_ms, scheduled_ms, drift_ms, max_drift_ms }
pub enum AudioSource { Pcm { format, samples }, Wav { bytes }, OggOpus { bytes }, OpusFrames { frames } }

pub service AudioEncoder default AudioEncoder.Unavailable {
    fn available() -> bool;
    fn name() -> str;
    fn encode_pcm_48k_stereo(pcm: [i16], frame_samples: u32) -> Result<Vec<OpusFrame>, PlaybackError>;
    fn decode_opus_48k_stereo(frame: [u8], frame_samples: u32) -> Result<Vec<i16>, PlaybackError>;
}

pub struct AudioPlayer { .. }
pub fn AudioPlayer.new(config: AudioPlayerConfig) -> AudioPlayer
pub fn AudioPlayer.load(mut p: AudioPlayer, move track: AudioTrack) -> Result<(), PlaybackError> needs { AudioEncoder }
pub fn AudioPlayer.load_source(mut p: AudioPlayer, move source: AudioSource) -> Result<(), PlaybackError> needs { AudioEncoder }
pub fn AudioPlayer.set_volume(mut p: AudioPlayer, volume: f32) -> Result<(), PlaybackError> needs { AudioEncoder }
pub fn AudioPlayer.play(mut p: AudioPlayer, now_ms: u64) -> Result<(), PlaybackError>
pub fn AudioPlayer.pause(mut p: AudioPlayer, now_ms: u64) -> Result<(), PlaybackError>
pub fn AudioPlayer.stop(mut p: AudioPlayer, now_ms: u64) -> PlaybackMetrics
pub fn AudioPlayer.cancel(mut p: AudioPlayer, now_ms: u64) -> PlaybackMetrics
pub fn AudioPlayer.pump(mut p: AudioPlayer, now_ms: u64, cancel: Option<std.tasks.CancelToken>) -> PlaybackPumpReport needs { AudioSink, std.tasks.Tasks }
pub fn AudioPlayer.pump_voice(mut p: AudioPlayer, mut manager: VoiceManager, now_ms: u64, cancel: Option<std.tasks.CancelToken>) -> PlaybackPumpReport needs { VoiceTransport, VoiceUdp, DaveProvider, std.tasks.Tasks }
```

`AudioPlayer.pump` is deterministic and does not sleep: callers pass monotonic `now_ms` and a bounded number of frames per pump. Queue capacity, initial buffering, catch-up limit, backpressure, underrun/overrun, drift, cancellation and byte/frame counters are bounded and exposed through `PlaybackMetrics`. `AudioSource.opus_frames` and single-stream Ogg Opus files need no encoder at unity volume; PCM/WAV/volume changes require an `AudioEncoder` provider such as `bdiscord_voice_opus.LibOpus.Live`. Missing dependencies surface `MissingDependency`; malformed input surfaces `InvalidAudio`/`UnsupportedFormat`/`DecoderFailed`.

**Ogg partial-trimming clarification (M5.7):** `AudioTrack`/`AudioPlayer` in-memory Ogg volume conversion decodes leading + kept packets, trims the exact pre-skip/final-granule PCM range and repacks fresh Opus frames (`decode_ogg_opus_pcm`/`decode_ogg_opus_file_pcm` return exact decoded PCM). `StreamingAudioPlayer` (Ogg files or in-memory `OggOpusBytes`) cannot re-encode a metadata-trimmed boundary packet one packet at a time without changing packet duration, so volume != 1 fails closed with `UnsupportedFormat`, marks `Failed`, closes the stream/context and sends nothing for that boundary packet; unity volume works. `MusicPlayer` uses `StreamingAudioPlayer` and surfaces the failure as `TrackFailed` (`error="audio_failure"`) with no incorrect output. A full streaming repacker/lookahead remains deferred.

`AudioPlayer.pump_voice` and `StreamingAudioPlayer.pump_voice` (needs `VoiceTransport`, `VoiceUdp`, `DaveProvider`, `AudioStreamPlayer`/`AudioCodecContexts` as applicable, `std.tasks.Tasks`) classify missing prerequisites: transport reconnect, `MediaNotReady`/`NotReady`, DAVE transition, `QueueFull` and temporary `NotInVoice` are transient; the pending frame stays queued without uncontrolled retries and the player fails after `AudioPlayerConfig.recovery_timeout_ms` (default 30 s, max 600 s). Cancellation stops cleanly without sending. Permanent failures (readiness removed while transport is ready, invalid frame/seal) fail immediately as `Failed`. Manager-backed `AudioPlayer`/`StreamingAudioPlayer` `pause_voice`/`stop_voice`/`cancel_voice`/`destroy_voice` helpers clear Speaking on the owning session; low-level `StreamingAudioPlayer` has no session-generation awareness, so callers must stop/destroy/replace it on voice session replacement (it fails closed rather than transmitting to a new session without readiness).

### Music player, queue and controls API (M5)

```blood
pub enum RepeatMode { Off, One, All }
pub enum PlayerEvent { TrackQueued { .. }, TrackStarted { .. }, TrackEnded { .. }, TrackSkipped { .. }, TrackFailed { .. }, PlaybackPaused { .. }, PlaybackResumed { .. }, QueueFinished { .. }, PlayerDisconnected { .. }, PlayerDestroyed { .. }, PlaybackError { .. } }
pub enum PlayerError { InvalidTrack, InvalidVolume, QueueFull, QueueEmpty, NotConnected, NotInVoiceChannel, NotSameVoiceChannel, ConfirmationRequired, Cooldown, NotPlaying, NotPaused, UnsupportedSeek, InvalidSeek, NoPrevious, MissingDependency, AudioFailure, TransportFailed, Unauthorized, StaleControl, Cancelled, NotFound, InvalidState, DuplicatePlayer, Capacity, Io }

pub struct MusicTrack { pub id: str, pub title: str, pub artist: str, pub requester_id: str, pub source: AudioSourceSpec, pub duration_ms: u64, pub seekable: bool }
pub struct MusicQueue { .. }
pub fn MusicQueue.new(limit: u64, history_limit: u64) -> MusicQueue
pub fn MusicQueue.enqueue(mut q, move track) -> Result<MusicTrack, PlayerError>
pub fn MusicQueue.enqueue_many(mut q, move tracks) -> Result<Vec<MusicTrack>, PlayerError>
pub fn MusicQueue.insert(mut q, position, move track) -> Result<MusicTrack, PlayerError>
pub fn MusicQueue.play_next(mut q, move track) -> Result<MusicTrack, PlayerError>
pub fn MusicQueue.remove(mut q, id) -> Result<MusicTrack, PlayerError>
pub fn MusicQueue.move_track(mut q, from, to) -> Result<(), PlayerError>
pub fn MusicQueue.pagination(q, offset, limit) -> QueuePage

pub struct MusicPlayerConfig { pub audio: AudioPlayerConfig, pub queue_limit: u64, pub history_limit: u64, pub max_queue_source_bytes: u64, pub event_history_limit: u64, pub volume: f32, pub repeat_mode: RepeatMode, pub shuffle_seed: u64, pub idle_timeout_ms: u64, pub auto_disconnect_idle: bool, pub max_consecutive_failures: u64 }
pub fn MusicPlayer.new(config, guild_id) -> MusicPlayer
pub fn MusicPlayer.play/pause/resume/skip/previous/stop/seek/set_volume/shuffle/set_repeat/cycle_repeat/clear_queue/destroy(...)
pub fn MusicPlayer.tick(p, now_ms) -> PlaybackPumpReport
pub fn MusicPlayer.tick_voice(p, mut manager, now_ms) -> PlaybackPumpReport
pub fn MusicPlayer.snapshot(p) -> PlaybackSnapshot

pub fn PlayerManager.new(config) -> PlayerManager
pub fn PlayerManager.new_with_limit(config, max_players) -> PlayerManager
pub fn PlayerManager.ensure_player/play/enqueue/pause/resume/skip/previous/stop/seek/set_volume/set_repeat/shuffle/clear_queue/destroy_player/tick/tick_voice/shutdown/shutdown_voice/events/take_events/diagnostics/lifetime_metrics(...)

pub struct MusicPolicy { pub require_voice_membership: bool, pub require_same_voice_channel: bool, pub require_connect_permission: bool, pub require_speak_permission: bool, pub allow_requester_track_control: bool, pub dj_role_id: str, pub moderator_permission: u64, pub destructive_requires_moderator: bool, pub command_cooldown_ms: u64, pub max_queue_tracks: u64, pub max_tracks_per_user: u64, pub require_clear_confirmation: bool }
pub fn MusicPolicy.authorize(p, actor, action, target_requester_id, bot_channel_id, last_action_ms, now_ms, confirmed_clear) -> Result<(), PlayerError>
pub fn MusicPolicy.check_user_queue_limit(p, q, user_id) -> Result<(), PlayerError>
pub fn MusicPolicy.check_panel_generation(expected, current) -> Result<(), PlayerError>
pub fn MusicPolicy.refresh_allowed(last_refresh_ms, now_ms, min_interval_ms) -> bool

pub service MusicRuntime {
    fn join/leave/ensure_player/play/enqueue/enqueue_many/insert/play_next/remove/move_track/clear_upcoming/clear_queue/pause/resume/skip/previous/stop/seek/set_volume/shuffle/set_repeat/cycle_repeat/snapshot/lifetime_metrics/queue/queue_page/history/voice_status/events/take_events/diagnostics/pump/shutdown(...);
}
pub layer MusicRuntime.Live(move manager: VoiceManager, config: MusicRuntimeConfig): MusicRuntime
    needs { VoiceTransport, VoiceUdp, DaveProvider, AudioStreamProvider, AudioEncoder, std.tasks.Tasks }
```

See [MUSIC.md](MUSIC.md) for the beginner install/basic-bot/commands/queue/components/native-deps/missing-codecs/platform-limits guide, [examples/music-bot](../examples/music-bot/README.md) for the offline effectful simulator/command/panel example, and [examples/music-bot-production](../examples/music-bot-production/README.md) for the optional official libopus+libdave production composition example.

### Optional libopus provider and FFmpeg bridge

```blood
// libopus provider (dynamic load + SHA-256 + version check; no binary committed)
let cfg = bdiscord_voice_opus.LibOpusConfig.official(
    "apps/bdiscord-voice-opus/vendor/libopus.dll") // or .so/.dylib
provide { std.sys.SystemFs, bdiscord_voice_opus.LibOpusShim,
           bdiscord_voice_opus.LibOpus.Live(cfg), bdiscord_voice.AudioSink.Null,
           std.tasks.Tasks = std.tasks.PoolTasks } {
    let info = bdiscord_voice_opus.LibOpusDiagnostics.info()
    // encode PCM/WAV through AudioEncoder and play through AudioPlayer
}

// optional FFmpeg CLI bridge for local authorized/synthetic files
provide { std.sys.SystemProcess } {
    let .Ok(wav_bytes) = bdiscord_voice_ffmpeg.Ffmpeg.decode_to_wav(
        bdiscord_voice_ffmpeg.FfmpegConfig.default(), "fixture.wav") else { return }
    // pass wav_bytes to AudioSource.wav / AudioTrack.from_wav
}
```

`LibOpus.Live` verifies the installed library SHA-256 and requires the official 1.6.1 version string; each provider layer owns an isolated native encoder/decoder context that is closed before the library is released. The verified Windows x64 DLL SHA-256 is `00fdbcf1b0397c0c56d92cda3df15e84f89644cdb777be75c9858c543b83b4be`; the official source archive SHA-256 is `6ffcb593207be92584df15b32466ed64bbec99109f007c82205f0194572411a1`. Non-Windows platforms have no fabricated pinned library hash: `LibOpusConfig.official(path)` fails closed with `unsupported_platform` there unless an explicit `expected_sha256` is supplied (for example `LibOpusConfig { library_path, expected_sha256 }` or test env `BDISCORD_LIBOPUS_PATH`/`BDISCORD_LIBOPUS_SHA256`). Install/build with `scripts/install-libopus.ps1` or `scripts/install-libopus.sh`: prebuilt `-DllPath`/`--lib` plus explicit `--expected-sha256` on non-Windows (Windows x64 defaults to the pinned hash), or `-Build`/`--build` downloads the pinned source archive, builds with CMake, copies the resulting platform library into the destination before temp cleanup and reports its actual SHA-256. Both installers write `libopus-provenance.txt` next to the installed library. libopus is BSD-licensed; see `licenses/opus-COPYING.txt` and `licenses/THIRD-PARTY-NOTICES.md`. FFmpeg is not bundled or linked; the bridge invokes the user's `ffmpeg` executable with bounded timeout/output and fails closed when missing or invalid.

### Media transport integration

`VoiceConfig.media_transport_enabled` defaults to `false`. Even when enabled, `send_audio_frame_at_with_dave` requires transport readiness, audio source readiness, playback readiness, negotiated DAVE readiness when `dave_protocol_version > 0`, and a ready DAVE provider. `send_audio_frame_at` uses the fail-closed `DaveProvider.Unavailable` default. Speaking opcode 5 is queued and flushed immediately before the first applicable UDP frame; completion, cancellation, failure, pause/stop runtime controls, leave/move/replacement and reconnect/disconnect paths clear Speaking (`speaking:0`) best-effort. Frames are encrypted by official libdave first (when DAVE is required), then sealed as RTP/transport packets with `MediaTransport`, then delivered through the bounded `VoiceUdp` seam. `send_audio` remains refused for compatibility. DAVE binary control frames do not clear audio readiness; DAVE transitions temporarily make `dave_ready=false` and players retain/retry queued frames on `DAVEUnavailable`/`NotReady`/`TransportUnavailable` instead of failing permanently. Session cleanup/reset/leave/reconnect wipes `MediaTransport` key state (zeroing local key bytes as well), destroys DAVE/UDP resources and removes duplicate session key copies; media packet `Show` output redacts the key.

`MediaReadiness` separates `transport_ready`, `dave_required`, `dave_ready`, `audio_ready`, `playback_ready`, `media_transport_enabled` and `media_ready`. `MediaPrerequisites` defaults `playback_ready=false` and `media_transport_enabled=false` (fail-closed); `media_ready` is true only when transport, audio source, playback and opt-in media transport are ready and any required DAVE provider is ready. Scheduling is caller-driven (`pump`/`pump_voice`), so it never blocks Gateway heartbeats, ACK processing or REST.

## Developer examples

- [`examples/voice-audio/`](../examples/voice-audio/main.blood): independently compiling offline M4 demo for local synthetic WAV via optional libopus, pre-encoded Opus source, start/pause/resume/stop, volume, cancellation, missing dependency, invalid audio and fake voice transport media delivery. Run `blood test examples/voice-audio` or `blood run examples/voice-audio`; prints a JSON summary with all scenarios true when the optional libopus DLL is installed (WAV/volume skip safely when absent).
- [`apps/bdiscord-voice-audio-bench/`](../apps/bdiscord-voice-audio-bench/main.blood): native audio measurement runner (libopus encode/decode, WAV-to-track, 1000-frame deterministic playback, cancellation latency, repeated lifecycle, four-guild players, optional FFmpeg decode, memory).
- [`examples/voice-runtime/`](../examples/voice-runtime/main.blood): effectful `bdiscord.AppHandlers` layer (`VoiceRuntimeApp`) with `/voice-join`, `/voice-move`, `/voice-leave`, `/voice-status`, `/voice-cancel`, submitting typed commands to `VoiceCommandRuntime` and driving a real `VoiceManager` through `GatewayBridge`. Run offline with `blood test examples/voice-runtime` or `blood build --dev examples/voice-runtime -o voice-runtime`.
- [`examples/voice-commands/`](../examples/voice-commands/main.blood): derived-command schema/policy demo with permissions, cooldowns, middleware and per-guild `StateStore` state. It remains useful for command declaration/validation; `voice-runtime` is the effectful command-to-manager path.
- [`examples/voice-recovery/`](../examples/voice-recovery/main.blood): deterministic offline `VoiceManager` run using fake transport/UDP layers: reversed event ordering, two guild sessions, move, interruption/resume with preserved Select Protocol/UDP, cancellation, `4017` DAVE-required failure, media refusal, 100 join/leave stress cycles, redacted logs and resource metrics.
- [`apps/bdiscord-voice-dave-bench/`](../apps/bdiscord-voice-dave-bench/main.blood): native measurement runner for the verified official provider; run `blood build --dev apps/bdiscord-voice-dave-bench -o voice-dave-bench` then execute it.

## Verification results at this checkpoint (Windows x86-64, Blood 0.0.26)

### Mocked / deterministic tests (no native library)

- `blood check` and `blood lint`: `ok: check`, `0 lint findings` across core, `bdiscord_voice`, `bdiscord_voice_dave`, both benchmark packages and all voice examples.
- Native tests: **783/783** passed (`picked=783 executed=783 passed=783 failed=0 skipped=0 refused=0`), preserving all 767 M2 tests and adding 16 tests: 5 M2 follow-up voice tests (3 runtime queue tests + 2 real local socket adapter tests), 4 M3 voice state-machine tests (3 mock-provider + 1 `LiveWithDave` runtime), 5 real libdave provider tests (including `VoiceManager` integration) and 2 effectful `voice-runtime` example tests. No existing test was removed or weakened.
- Existing benchmarks: **57/57** preserved, exit 0. Voice benchmark package now has **16/16** benchmarks (11 existing M2 + 5 M3 DAVE framing/readiness/diagnostics/provider-info/unavailable-path), exit 0. Native provider measurements are separate from `blood bench` because they require the installed official library.
- Independent consumers against local snapshot `v0.17.0-m3-ci`: core-only (6 verified deps, no voice/DAVE/FFI), optional voice (7 verified deps, no DAVE/FFI) and optional DAVE (8 verified deps, `allow_ffi: true`, official DLL, missing-library/wrong-hash fail-closed tests) all passed lock/check/lint/test/build; core run without token exits 2, voice and DAVE executables exit 0 with redacted summaries. Details in [TESTING.md](TESTING.md).

### Real native libdave v1.3.0 integration (Windows x86-64)

- Official library SHA-256 verified at layer init (`1764d01a...602e`), `daveMaxSupportedProtocolVersion() == 1`, all required symbols resolved, discard-only log sink installed before any session.
- Tests passed for: session create/init/destroy, protocol version read, marshalled key package generation (fresh per call), invalid external sender fail-closed, invalid proposals fail-closed, commit `Ignored` path, welcome `Failed` path, media missing-key-ratchet fail-closed probe, cancellation before init with zero active sessions, missing library/wrong SHA-256/incompatible protocol fail-closed paths, two-guild session isolation, and 64 repeated create/destroy cycles with zero active sessions.
- `VoiceManager` + real provider test passed: handshake to Session Description created one native session and sent key package (opcode 26); invalid external sender/proposals recorded `mls_failure` without `dave_ready`; invalid welcome sent opcode 31, reset/re-initialized and sent a fresh key package; protocol-0 downgrade completed; `send_audio` remained refused; shutdown destroyed the native session and left zero active transport/UDP/provider sessions.
- Native measurement runner (`apps/bdiscord-voice-dave-bench`, single Windows run): `ok=true`, 5 layer acquire/release cycles avg **2,343,960 ns** (~2.34 ms; includes file SHA-256 verification, dynamic load, symbol validation and release), 100 session create+init+destroy avg **87,401 ns**, 50 key-package generations avg **118,812 ns**, 20 four-guild session cycles avg **973,555 ns**, 50 media fail-closed probes avg **446 ns**, 181 sessions created/destroyed with **0 active sessions**, 1,165 native log messages discarded with no raw native log output, heap ended at ~13.76 MB, RSS moved ~4.06 MB → ~6.03 MB, single-threaded. Host variance applies; these are measurements, not performance claims.

### Official interoperability and live Discord status

> **Historical M3 note:** the two bullets below describe the M3 checkpoint. Later M4.1/M5.6
> offline tests established official libdave MLS/frame interoperability and encrypted media
> roundtrips, and M7-B minimal live verification passed at `ac2734b` (DAVE ready/protocol 1,
> encrypted outbound generated-tone media transmitted, owner confirmed audible, clean bounded
> shutdown/cleanup). The M7-C Phase C short encrypted playback smoke test also passed under Blood
> 0.0.28 at `3709e5f`; broader M7-C controls are prepared but not executed/authorized; see
> [TESTING.md](TESTING.md) and [M7C-OWNER-TESTING-CHECKLIST.md](M7C-OWNER-TESTING-CHECKLIST.md).

- **At M3 / not claimed then:** establishing a real MLS group with an official external-sender fixture, official encrypted media roundtrip/interoperability, or live Discord voice/DAVE. The official libdave public C API does not expose external-sender creation; the upstream test wrapper is not part of the prebuilt release. The M3 native tests exercise the official library's session/key-package/error/fail-closed paths and the provider's state machine with synthetic opcodes, not encrypted interoperability. A passthrough roundtrip was not used as proof of encrypted DAVE interoperability.
- **Unverified live behavior at M3 (later partially verified by M7-B):** no authenticated Discord operation, live voice WebSocket/UDP connection, voice credential use, real audio transmission/reception/recording, or real DAVE key exchange was performed. `send_audio` remains permanently refused in M3; M7-B minimal live later verified DAVE-encrypted outbound generated tone, while audio receive/recording and broader live behaviors remain unverified.

### M4 offline audio/media verification (Windows x86-64, Blood 0.0.26)

- `blood check` and `blood lint`: `ok: check`, `0 lint findings` across core, voice, voice-dave, voice-opus, voice-ffmpeg, voice benchmark packages, audio benchmark, CLI/hello/bench packages and four voice examples.
- Native tests: **811/811** passed (`picked=811 executed=811 passed=811 failed=0 skipped=0 refused=0`), preserving all 783 M3 tests and adding 28: 20 voice/media/audio tests in `bdiscord-voice` (WAV/float/extensible parsing, normalization, Ogg Opus CRC/duration, AES-GCM/XChaCha RTP known-answer/tamper/open, media/DAVE manager integration, readiness/opt-in/fail-closed, player scheduling/drift/backpressure/underrun/overrun/volume/cancel/stress/multi-guild), 1 additional official libdave MLS-group + bidirectional frame crypto interoperability test (6/6 dave tests), 4 real official libopus 1.6.1 provider tests, 2 optional FFmpeg bridge tests and 1 voice-audio example test.
- Pure benchmarks: **79** total (57 core preserved + 22 voice/DAVE/audio; 6 new M4 media seal/open, WAV parse, Opus-frame track validation and playback metrics JSON). Native audio measurement runner `apps/bdiscord-voice-audio-bench` `ok=true` with official libopus 1.6.1 and FFmpeg 9.0.1 on synthetic fixtures (single Windows run; medians/measurements in [PERFORMANCE.md](PERFORMANCE.md)).
- Official libdave offline interoperability: two real libdave v1.3.0 sessions established an MLS group using the upstream-style external-sender fixture pattern (test-only Node maintained crypto signs the external Add proposal; all MLS/DAVE frame crypto by libdave), matched key ratchets, encrypted/decrypted Opus frames both ways and cleaned up to 0 active sessions. No live Discord voice connection, encrypted Discord media fixture, user audio or authenticated operation was used.
- Audio pipeline stress: bounded 1000-frame (20 s simulated) deterministic playback test and `apps/bdiscord-voice-audio-bench` 1000-pump run completed with 0 underruns/overruns, max drift 0 ms, buffer high-water 25; 100 cancellation pumps and 100 repeated load/play/stop lifecycles completed with cleanup; four independent guild players completed 100 frames each; provider layer repeated acquire/release and frame loops ended with bounded heap.
- `examples/voice-audio` run printed all scenarios true: `{"local_wav":true,"libopus_available":true,"opus_source":true,"start_stop":true,"volume":true,"cancellation":true,"missing_dependency":true,"invalid_audio":true,"fake_voice_transport":true}`.
- Compatibility against local snapshot `v0.17.0-m4-ci`: standalone 76-test bot passed (`pkg lock` 6 verified deps, check ok, lint 0, 76/76 native tests, build ok); fresh independent core-only (6 deps, 1/1 test), optional voice (7 deps, 1/1), optional DAVE (8 deps, `allow_ffi`, 2/2, real DLL run ok) and optional audio (9 deps, `allow_ffi`, 1/1, real libopus WAV playback + pre-encoded Opus + FFmpeg missing fail-closed run ok) consumers all passed lock/check/lint/test/build/run.
- Limitations unchanged: no live Discord voice/audio transmission, no audio receive, no authenticated Discord operation, no Linux/macOS execution in this environment; FFmpeg depends on an external executable; M5 music queue/shuffle/repeat controls are not implemented.

### M2 follow-up verification

- Standalone bot: the actual private 76-test bot repository on branch `feature/m7a-0.16.0` (HEAD `7a1940c`, pinned to `v0.16.0-preview`) was located, copied to an isolated temp directory, repointed to a local snapshot of this tree, and verified: `pkg lock` 6 verified dependencies, `check` ok, `lint` 0 findings, **76/76** native tests passed, build ok. The original repository with untracked build artifacts was not modified.
- Effectful runtime integration: `examples/voice-runtime` 2/2 tests passed and executable output showed `voice join queued request=1`, status `phase=awaiting_hello media_ready=false dave_ready=false`, cancel queued and `after_cancel=disconnected`, `accepted=2 processed=2 active=0`. Queue bounds, per-guild cap, pre-cancel token rejection, deadline expiry and typed cancel dropping queued work are covered by tests.
- Transport review/fixes: resume now preserves the UDP socket (M2 regression fixed; test asserts UDP opened unchanged, closed 0, active 1 across resume). Actual socket tests passed: `VoiceUdp.Live` completed IP Discovery against a local loopback UDP socket; the live WebSocket adapter path exchanged text/binary/close against a local loopback server through the test-only loopback adapter.
- Existing 767 tests, 57 existing benchmarks, CLI/showcase builds and both core-only/optional-voice consumers remain compatible; details are recorded in `docs/TESTING.md` and `docs/COMPATIBILITY.md`.

## Security notes and limitations

- Voice tokens, session ids, MLS frames, key packages, key material and private session data never enter `VoiceStatus`, `VoiceDiagnostics`, `DaveDiagnostics`, `Show` output or logs. The Gateway bridge keeps raw credentials in process memory only and redacts them in `Show`; the M4 session keeps the 32-byte transport key only inside the per-session `MediaTransport` (redacted in `Show`, wiped on cleanup/reset) and never prints/exposes it in diagnostics; the provider stores no self user id, guild id, raw frames or native log text in Blood diagnostics.
- `GatewayBridgeService.Shared` consumes its handle at scope exit. `VoiceManager` must be shut down/closed with the matching `shutdown`/`shutdown_with_dave` method to release its handle, close sockets and destroy native provider sessions; provider layer scope exit also destroys any remaining sessions as a safety net.
- M4 adds an opt-in offline-verified media send path (`media_transport_enabled` default false, `send_audio_frame_at*`/`pump_voice`) and audio playback; legacy `send_audio` still always refuses. Media transmission is never claimed for live Discord, and audio reception/recording is not implemented.
- **Current live boundary:** M7-B minimal live verification passed at `ac2734b` on existing dedicated test resources under Blood 0.0.26 (DAVE ready/protocol 1, encrypted outbound generated-tone media transmitted, owner confirmed audible, clean bounded shutdown/cleanup, baseline restored). The accepted M7-C Phase C short encrypted playback smoke test passed under Blood 0.0.28 at `3709e5f` (DAVE protocol 1, `aead_aes256_gcm_rtpsize`, owner-confirmed audible Demo Tone, equal 938 frames played/encrypted/sent, bounded clean shutdown; 17 commands remain deployed, 14 pre-existing preserved). Broader M7-C slash/panel controls, reconnect/RESUME, second-participant/authorization transitions, moderator/DJ roles and multi-guild live operation remain unverified and require separate authorization; no audio receive/recording exists. Linux/macOS execution remains unverified and GitHub Actions remains blocked by the existing billing restriction. Official libdave offline interoperability and encrypted media fixtures remain offline-only; M7-B/M7-C smoke are minimal live DAVE/encrypted-media records, not broad live interoperability coverage.
