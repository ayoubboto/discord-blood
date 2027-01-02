# Offline music player, queue and controls (0.17.0 M5 + M5.7 + 0.21.0)

> **v0.21.0 published additions (published pre-release 2027-01-02):** playlists, queue persistence over existing `StateBackend` with source validation and explicit restore authorization, queue search/history pagination, restoreable shuffle, per-guild settings, paused/alone inactivity policy, extended permissions, consolidated diagnostics and processing/overlapping-crossfade integration are documented in [V021-AUDIO-PROCESSING.md](V021-AUDIO-PROCESSING.md), [V021-MUSIC.md](V021-MUSIC.md) and [V021-AUDIO-SOURCES.md](V021-AUDIO-SOURCES.md). See [V021-AUDIO-ENGINE.md](V021-AUDIO-ENGINE.md) for streaming Ogg boundary correction, seek priming/bounds, mid-repack configuration changes, dynamic overlap capacity checks and gapless scheduling. Offline verification of the published release passed **148/148** voice tests (including music framework/runtime suites) and the full **1133/1133** unique workspace suite; no live Discord operation was performed. The original immutable tagged snapshot retains historical release-candidate wording in its files; current-main documentation records publication status.

`bdiscord_voice` now includes a bounded, deterministic music layer built on the M4.1 streaming
engine: `MusicQueue`, `MusicTrack`, `MusicPlayer`, `MusicPlayerConfig`, `PlaybackSnapshot`,
`RepeatMode`, `PlayerEvent`, `PlayerError`, `PlayerManager`, `MusicPolicy`/`MusicActor`/
`MusicAction` and the `MusicRuntime` service. The independently compiling `examples/music-bot`
shows the complete effectful bot pattern with 17 derived commands, a Components V2 control
panel, configurable permissions/DJ/cooldown/limits/confirmation/stale-generation policy, an
extensible track catalog and an offline simulator; its reusable app/config lives in
`examples/music-bot-core` (package `music_bot`). The optional
[`examples/music-bot-production`](../examples/music-bot-production/README.md) package composes
that app/config with official `LibOpus.Live` and `LibDave.Live`, real voice/runtime services,
self-user resolution, periodic pumping, cooperative cancellation and graceful shutdown; the old
demo `live` path now fails closed instead of using the demo encoder or `DaveProvider.Unavailable`.

> **v0.20.0-preview previous published release note (historical):** the music packages and applicable examples aligned to `0.20.0` on **Blood 0.0.30** and were published as part of the previous GitHub pre-release (previous published `v0.19.0-preview` evidence remains preserved). Release verification passed **1100/1100 unique tests** (**1078/1078 pure/offline** + **22/22 strict native**; **89** new pure/offline regression tests), including music-bot **7/7**, production **27 pure + 1 strict native** (`examples/music-bot-core` contains zero direct test declarations), all 20 music simulator scenarios, fresh Opus/DAVE/FFmpeg consumers, production preflight **11/11 positive** and 30 voice/DAVE/audio/music benchmark availability in the **87/87** availability run. Strict native tests and consumers used hash-verified official libdave 1.3.0 and libopus 1.6.1 in an isolated temporary environment plus FFmpeg 9.0.1 (providers not bundled); no live Discord operation was performed under Blood 0.0.29 or Blood 0.0.30. Previous published `v0.19.0-preview` evidence is preserved in its release notes; `v0.18.0-preview` evidence remains below; `v0.17.0-preview` remains unchanged on Blood 0.0.29.
>
> **v0.18.0-preview previous published release note:** the music packages and applicable examples align to `0.18.0` on **Blood 0.0.30** (previous published GitHub pre-release). Release offline verification passed **955/955 unique tests** (**933/933 pure/offline** + **22/22 strict native**), including music-bot **7/7**, production **27 pure + 1 strict native**, all 20 music simulator scenarios, and 30 voice/DAVE/audio/music benchmark availability in the **87/87** availability run; production preflight was **11/11 positive**. Strict native tests and Opus/DAVE/FFmpeg consumers used recovered, hash-verified official libdave 1.3.0 and libopus 1.6.1 in an isolated temporary environment plus FFmpeg 9.0.1 (providers not bundled); no live Discord operation was performed under Blood 0.0.29 or Blood 0.0.30. Previous `v0.17.0-preview` remains unchanged on Blood 0.0.29.

**Live status:** M7-B minimal live verification passed at `ac2734b` on existing dedicated test
resources: DAVE handshake/ready (`dave_required=true`, `dave_ready=true`, protocol 1),
encrypted outbound generated-tone playback (`frames_played=250`, `frames_encrypted=250`,
`frames_sent=250`, `bytes_sent=71613`), owner confirmed the tone was **audible**, bounded clean
shutdown (`cleanup_complete=true`, `shutdown_bounded=true`, zero active resources) and guarded
cleanup restoring 14 pre-existing commands after both CreateOnly cycles. **M7-C Phase C short
encrypted playback smoke test passed under Blood 0.0.28 at `3709e5f`** (DAVE protocol 1,
`aead_aes256_gcm_rtpsize`, owner-confirmed audible Demo Tone, equal 938 frames
played/encrypted/sent, `/stop` + `/nowplaying`, bounded clean shutdown; 17 temporary guild
commands remain deployed with the private manifest and 14 pre-existing commands preserved).
**M7-C broader single-owner functional control testing is prepared but NOT executed or
authorized**; see [M7C-OWNER-TESTING-CHECKLIST.md](M7C-OWNER-TESTING-CHECKLIST.md). Broader
slash/panel control live behavior, reconnect/RESUME, second-participant/authorization cases,
moderator/DJ roles, multi-guild live operation, audio receive/recording, Linux/macOS and GitHub
Actions remain unverified; no cleanup/deletion occurred after the smoke test. Published
`v0.17.0-preview` remains a published pre-release on Blood 0.0.29; `v0.16.0-preview` remains an earlier release on Blood 0.0.26 (current/previous published releases are `v0.21.0-preview`/`v0.20.0-preview`/`v0.19.0-preview`/`v0.18.0-preview`).

**Default synthetic catalog (M7-C preparation):** three quiet deterministic generated-tone
fixtures, long enough to exercise controls in one bounded session: `demo`/Demo Tone 440 Hz
**30 s**, `ambient`/Ambient Pad 330 Hz **40 s**, `pulse`/Pulse Loop 550 Hz **25 s** (amplitudes
2500/1800/3500). No bundled audio files are used. Production playback propagates the validated
`MusicBotConfig.player` settings into `MusicRuntimeConfig` (including `max_frames_per_pump=4`,
`max_catchup_ms=200`, queue/history/recovery settings) and overrides only the initial volume with
the controlled safety ratio: default **30%**, configured initial range **1-50%**, with a hard
**50%** runtime ceiling enforced by `ProductionAppHandlers` for `/volume` and panel controls
(above-ceiling requests are rejected privately without changing volume). The general SDK volume
range remains 0-200%. Production pump cadence is anchored to `MUSIC_BOT_PUMP_MS` (default 20 ms).

**Blood 0.0.28 migration (locally integrated into `develop/0.17.0`, unpublished):** production live/CLI entry points
provide pure-Blood `tls.Unaudited` in the root provider block (explicit `tls.Tls` capability);
`examples/music-bot` offline `plan` and production live/plan/deploy/preflight paths retain their
behavior, and preflight now requires Blood 0.0.28. Music example verification under 0.0.28:
music-bot **7/7**, music-bot-core **10/10**, production **27 pure + 1 native**, main pure lane **908** + explicit core **10** + strict native **22** (**940** distinct),
workload/poll-budget `ok=true`, corrected 1800 s production-config soak recorded (`ok=true`, 0
underruns; synthetic in-process, see [TESTING.md](TESTING.md)), 0 lint findings. M7-B live verification at
`ac2734b` was recorded under Blood 0.0.26; the accepted M7-C Phase C short encrypted playback smoke
test passed under Blood 0.0.28 at `3709e5f` (audible confirmed, clean bounded shutdown); broader
live controls were not performed. Focused diagnostics corrections after the smoke test fixed strict
JSON serialization and added persistent lifetime vs current-track counters. See
[MIGRATION-0.0.28.md](MIGRATION-0.0.28.md), [TESTING.md](TESTING.md) and the updated
[M7C-OWNER-TESTING-CHECKLIST.md](M7C-OWNER-TESTING-CHECKLIST.md).

## Blood 0.0.29 migration status (published `v0.17.0-preview`)

The published v0.17.0-preview music/voice release is built on **Blood 0.0.29** from release branch
`feat/voice-audio-0.17.0` (based on `develop/0.17.0` at `8ce1147`, `origin/main` merged at
`4f0edd6`; rollback branch `rollback/develop-0.17.0-blood-0.0.28` preserves `8ce1147`; published
`v0.16.0-preview` remains on Blood 0.0.26). The migration updates pure voice stream descriptor
ownership and keeps the music runtime/player/scheduling paths unchanged, so no new soak was run;
the corrected 1800 s production-config soak remains historical Blood 0.0.28 evidence. Offline
verification under Blood 0.0.29: music-bot **7/7**, music-bot-core **10/10**, production **27 pure
+ 1 native**, main pure lane **910/910** + explicit core **10/10** + strict native **22/22**
(historical **942** executions; reconciled **932 unique tests** = 910 pure/offline + 22 strict native because the 10 core tests were repeated), **87** benchmarks preserved, workload/poll-budget `ok=true`, fresh consumers
and 76-test bot pass, 0 lint findings. `examples/music-bot-production -- preflight` now requires
Blood 0.0.29 and passed **11/11** positive with wrong-compiler fail-closed negative. **No live
Discord operation was performed under Blood 0.0.29**; historical M7-B (0.0.26) and M7-C Phase C
(0.0.28, `3709e5f`) remain the only live records, M7-C Phase D is paused and broader live
controls/reconnect/multi-user/moderator-DJ/multi-guild/extended playback remain UNVERIFIED.
See [MIGRATION-0.0.29.md](MIGRATION-0.0.29.md) and [TESTING.md](TESTING.md).

## M6.1 review reconciliation and timing/fairness corrections (0.17.0)

- **Audio timing correction:** `AudioPlayer` and `StreamingAudioPlayer` now capture original
  expected deadlines before any overrun re-anchor, so original deadline lateness is not lost.
  `PlaybackMetrics` adds separate original-lateness, missed-deadline, consecutive-late,
  catch-up-burst, max-delivery-gap and delayed-frame counters while existing drift fields remain
  post-recovery scheduling drift. `AudioSink.push` receives the original deadline.
- **Production diagnostics timing lifetime:** `ProductionDiagnosticsSnapshot.json()` now emits
  strict JSON with current-track counters under `timing` and persistent session counters under
  `lifetime`; `MusicRuntime.lifetime_metrics(guild_id)` and `PlayerManager.lifetime_metrics`
  retain cumulative metrics across stop/destroy/leave/shutdown so final diagnostics preserve
  session overruns and frames even after player teardown. Regression tests generate a
  deterministic overrun and verify retention through destruction/shutdown.
- **Soak instrumentation:** corrected soak output separates original-deadline lateness
  (`original_deadline_lateness_*` from the sink, which receives the original pre-reanchor due
  time) from post-recovery drift (`post_recovery_max_drift_ms`, against the effective scheduled
  deadline), records per-guild timing, catch-up bursts, max delivery gap, actual
  delivered/dropped/skipped/delayed frames and bounded sanitized outlier diagnostics (relative
  timestamp, expected deadline, actual execution, tick duration, sleep overshoot, recovery
  action, queue depths). Historical soak JSON files keep their original field names where
  preserved; new soak output uses the explicit metric names. Optional controlled delay injection
  uses `BDISCORD_SOAK_INJECT_DELAY_MS`/`BDISCORD_SOAK_INJECT_EVERY_MS`; overrun causes are not
  attributed to host scheduling without supporting evidence.
- **Fairness measurement:** multi-guild `fairness_spread_ms` now compares position deltas over a
  comparable active 200 ms interval (`fairness_window_ms`) after a pause/resume, so intentionally
  paused guilds no longer distort the result. M6.1 measured spread is 0 ms at 3/5/10/16 guilds
  in the recorded run; pause isolation remains true.
- **Native concurrency:** libopus/libdave shim process-wide locks now block efficiently
  (`SRWLOCK`/`pthread_mutex_t`) rather than spin/sleep; libdave native log counters are atomic.
  `bdiscord_voice_workload` adds a 4-worker contention case with single-worker baseline,
  concurrent context create/encode/decode/close and session create/keypackage/destroy, checking
  zero errors, balanced counters and final active contexts/sessions 0.
- **Corrected soak evidence:** original M6 soak remains preserved as historical evidence
  (`docs/soak-0.17.0-m6.json`); corrected 30-minute wall-clock soak is recorded in
  `docs/soak-0.17.0-m6.1.json`, with short baseline/monitored/controlled-delay artifacts in
  `docs/soak-0.17.0-m6.1-*.json`.

## M6 reliability and resource-management additions (0.17.0)

- **Advanced behavior coverage:** existing tests cover shuffle, repeat, pagination, previous/next,
  queue modification, seek, volume, failure progression, idle disconnect, stale panel generations,
  requester/DJ/moderator authorization, cooldown and cleanup. Added a music-bot regression for
  live permission/role changes, concurrent serialized volume commands and graceful shutdown
  while active. MusicRuntime remains serialized by its mutex; no per-guild sharding rewrite was
  attempted.
- **Multi-guild scaling:** `apps/bdiscord-voice-workload` measures 1/3/5/10/16 guilds with real
  libopus encode and controlled fake transports. Work scales with active guilds, pause isolation
  holds, fairness spread stayed ≤60 ms in the measured runs, contexts opened==closed and final
  sessions/players/transport/UDP were 0. Provider-aware capacity is 31 players with official
  libopus (63 explicit contexts at worst-case 2 contexts/player); the 32nd join is rejected
  `Capacity` and leave recovers capacity without restart. Raw measurements:
  [workload-0.17.0-m6.json](workload-0.17.0-m6.json).
- **Bounded resource stress:** 32 cycles × 2 guilds exercise join/leave, player create/destroy,
  stream open/close, queue replace/clear, track switching, cancellation during buffering, source
  failures, provider context acquire/release, multi-guild playback and cleanup. Measured live
  RSS stayed flat after warm-up, cumulative heap allocation is reported separately (not live
  memory), active contexts/sessions/players/transport/UDP returned to 0, and process private
  memory/handles/threads were sampled by `scripts/run-workload.ps1`.
- **Streaming Ogg partial-boundary limitation (unchanged by design):** in-memory `AudioTrack`/
  `AudioPlayer` exact pre-skip/final-granule decode, trim and volume repack remain supported;
  streaming Ogg files and in-memory `OggOpusBytes` whose volume conversion requires a partial
  packet boundary remain fail-closed with `UnsupportedFormat` (`MusicPlayer` surfaces
  `TrackFailed`/`audio_failure` without incorrect output). A streaming repacker would require
  lookahead/decoded-buffer retention or whole-track buffering that compromises the bounded
  streaming/memory-isolation contract, so it was not added. Unity volume continues to work.
- **Native concurrency:** process-wide libopus/libdave shim tables are now protected by a
  process-wide lock in addition to each provider layer's `Shared` mutex, keeping multiple layers
  or workers sharing the same native library safe. No public music API changed.
- **Real wall-clock soak:** the 30-minute M6 soak is recorded in
  [soak-0.17.0-m6.json](soak-0.17.0-m6.json) with drift percentiles, late-frame/deadline and
  cadence counters, cancellation/provider probes, context/handle cleanup and process memory/CPU
  samples; see [PERFORMANCE.md](PERFORMANCE.md) and [TESTING.md](TESTING.md).

## Quick start (beginner)

### 1. Requirements

- [Blood 0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30) for the published `v0.21.0-preview` and previous published v0.20.0-preview/v0.19.0-preview/v0.18.0-preview pre-releases; the previous published v0.17.0-preview release used Blood 0.0.29 and the earlier `v0.16.0-preview` release used Blood 0.0.26 (see [MIGRATION-0.0.30.md](MIGRATION-0.0.30.md) and [MIGRATION-0.0.28.md](MIGRATION-0.0.28.md))
- A native linker toolchain (MSVC on Windows, Clang/lld on Linux)
- For the bundled offline example: **no native codec library is required**. The example uses a
  small deterministic PCM demo encoder and synthetic/pre-encoded sources so it runs anywhere the
  SDK builds. Production bots can provide the optional official libopus provider, official
  libdave provider and/or local FFmpeg bridge.

### 2. Run the offline music bot simulator

From the repository root:

```sh
blood check examples/music-bot
blood lint examples/music-bot
blood test --engine native examples/music-bot
blood run examples/music-bot
```

The executable prints one JSON summary line with all demo scenarios `true` and exits `0` when
join, voice readiness, play, queue pagination, pause/resume, volume, repeat, shuffle, seek, move,
remove, skip, now-playing, panel, refresh throttle, stale-generation rejection, clear, leave and
resource cleanup all pass. Passing simulator arguments (`-- try ...`, `-- inspect --json`,
`-- doctor --json`) uses the standard `bdiscord.simulator_exec_words` route instead. The test
suite includes 5 simulator/unit tests plus 1 end-to-end offline integration test through the real
effectful `Client` dispatch path with stubbed Gateway/REST/voice transports.

Live execution is explicit and never automatic: the offline demo's old `live` path is disabled
and fails closed with exit 2 because it used the demo encoder and `DaveProvider.Unavailable`.
`blood run examples/music-bot -- plan` remains read-only command planning with
`DISCORD_BOT_TOKEN`, `DISCORD_APPLICATION_ID` and `DISCORD_GUILD_ID` and never connects to the
Gateway. Production live execution uses the optional
[`examples/music-bot-production`](../examples/music-bot-production/README.md) package
(`blood run examples/music-bot-production -- live`), which validates config/env, initializes
official `LibOpus.Live` and `LibDave.Live`, resolves the bot user via `/users/@me`, runs the real
effectful Gateway client and pumps `MusicRuntime` periodically with cooperative cancellation and
graceful shutdown. No live Discord operation is part of the automated verification.

### 3. Use the music service in a bot

```blood
provide {
    std.sys.SystemFs,
    bdiscord_voice.VoiceTransport.Live,
    bdiscord_voice.VoiceUdp.Live,
    bdiscord_voice.AudioStreamProvider.Builtin,
    bdiscord_voice.AudioEncoder.Unavailable, // or bdiscord_voice_opus.LibOpus.Live(...)
    bdiscord_voice.DaveProvider.Unavailable, // or bdiscord_voice_dave.LibDave.Live(...)
    std.tasks.Tasks = std.tasks.PoolTasks,
} {
    let bridge = bdiscord.GatewayBridge.new()
    let shared = bdiscord.GatewayBridge.share(bridge)
    let manager = bdiscord_voice.VoiceManager.with_bridge(
        bdiscord_voice.VoiceConfig { media_transport_enabled: true },
        move shared,
    )
    provide {
        bdiscord_voice.MusicRuntime.Live(move manager, bdiscord_voice.MusicRuntimeConfig.default()),
        music_bot.MusicPresence.Memory,
        music_bot.MusicBotApp(music_bot.MusicBotConfig.default()),
    } {
        let client = music_bot.app()
        // Run the effectful client entry point with the bridge-aware Gateway variant and pump
        // MusicRuntime.pump(now_ms) from the application's periodic loop. Keep credentials in
        // environment variables, never in source or logs.
    }
}
```

`MusicBotApp` is a normal `bdiscord.AppHandlers` layer; it does not introduce a second command
framework. The client's pure derived handlers exist for schema/simulator tools, while the
effectful runtime routes interactions and `VOICE_STATE_UPDATE` events to `MusicBotApp`.

## Public API examples

```blood
// Queue and stable ids.
let queue = bdiscord_voice.MusicQueue.new(100u64, 25u64)
let .Ok(track) = queue.enqueue(
    bdiscord_voice.MusicTrack.synthetic("demo", 240000u64, 440u32, 6000i16)
        .with_metadata("Offline Synth", "1000", 5000u64, true),
) else { return }
// track.id is "t-1"; current/upcoming/history are bounded; pagination(offset, limit) is capped.

// Player controls (requires AudioStreamProvider; tick also requires AudioSink/AudioEncoder/Tasks).
let player = bdiscord_voice.MusicPlayer.new(
    bdiscord_voice.MusicPlayerConfig { audio: bdiscord_voice.AudioPlayerConfig { max_frames_per_pump: 1u64 } },
    "10",
)
let _ = player.play(track.clone(), 0u64)
let _ = player.set_volume(0.75f32)
let _ = player.pause(20u64)
let _ = player.resume(40u64)
let _ = player.seek(1000u64, 60u64)
let _ = player.set_repeat(bdiscord_voice.RepeatMode.All)
let _ = player.tick(60u64)
let snapshot = player.snapshot()

// Multi-guild manager, bounded events and diagnostics.
let manager = bdiscord_voice.PlayerManager.new_with_limit(bdiscord_voice.MusicPlayerConfig.default(), 16u64)
let _ = manager.play("10", bdiscord_voice.MusicTrack.synthetic("a", 1920u64, 440u32, 6000i16), 0u64)
let events = manager.take_events()

// Policy checks are caller-driven and never trust component ids for authorization.
let policy = bdiscord_voice.MusicPolicy { dj_role_id: "dj-role", command_cooldown_ms: 1000u64, max_tracks_per_user: 5u64 }
let actor = bdiscord_voice.MusicActor {
    guild_id: "10",
    user_id: "1000",
    voice_channel_id: "20",
    permissions: bdiscord_voice.PERMISSION_CONNECT | bdiscord_voice.PERMISSION_SPEAK,
    role_ids: [],
}
let _ = policy.authorize(actor, bdiscord_voice.MusicAction.Play, "", "20", 0u64, 1000u64, false)
let _ = policy.check_user_queue_limit(queue, "1000")
let _ = bdiscord_voice.MusicPolicy.check_panel_generation(1u64, 1u64)
let _ = bdiscord_voice.MusicPolicy.refresh_allowed(0u64, 1000u64, 2000u64)

// Effectful runtime service.
let _ = bdiscord_voice.MusicRuntime.join("10", "20", bdiscord_voice.JoinOptions {}, 0u64, .None)
let _ = bdiscord_voice.MusicRuntime.play("10", track, 20u64, .None)
let _ = bdiscord_voice.MusicRuntime.pump(40u64)
let _ = bdiscord_voice.MusicRuntime.shutdown(100u64)
```

## Supported music commands

The example declares all commands with `@derive(bdiscord.Command)` and dispatches them through
`MusicBotApp.slash`:

| Command | Options | Policy notes |
| --- | --- | --- |
| `/join` | `channel` optional channel ref | CONNECT/SPEAK + voice membership |
| `/leave` | none | moderator/DJ by default |
| `/play` | `query` catalog key/title | CONNECT/SPEAK + voice membership; per-user queue limit |
| `/pause` | none | requester, moderator or DJ |
| `/resume` | none | requester, moderator or DJ |
| `/skip` | none | requester, moderator or DJ |
| `/stop` | none | requester, moderator or DJ |
| `/queue` | `page` 1..1000, `limit` 1..25 | CONNECT/SPEAK + same voice channel |
| `/nowplaying` | none | CONNECT/SPEAK + same voice channel |
| `/volume` | `level` 0..200 percent | moderator/DJ |
| `/shuffle` | none | moderator/DJ |
| `/repeat` | `mode` off/one/all (omit to cycle) | moderator/DJ |
| `/remove` | `id` stable track id | requester, moderator or DJ |
| `/move` | one-based `from`, `to` | requester, moderator or DJ |
| `/clear` | `confirm` optional bool | moderator/DJ + confirmation required by default |
| `/seek` | `seconds` 0..86400 | requester, moderator or DJ; seekable sources only |
| `/panel` | none | opens the Components V2 control panel |

## Queue and playback semantics

- **Queue model:** one `current` track, bounded `upcoming` list and bounded `history` list. The
  queue limit is configurable (default 100, max 1000); history is bounded separately (default 25).
  `enqueue_many` is atomic with respect to the queue limit, aggregate source bytes and duplicate
  IDs (prevalidated/preassigned before mutation; failed batches consume no generated IDs). A
  queue-level aggregate retained-source byte budget (`source_limit` /
  `MusicPlayerConfig.max_queue_source_bytes`, default 32 MiB, max 128 MiB) counts whole in-memory
  PCM/WAV/Ogg/Opus-frame sources across current, upcoming and history; individual sources also
  enforce retained byte/frame/sample budgets. IDs are stable `t-<n>` and are never reused after
  removal. Removing the current track promotes the next upcoming track.
- **Ordering:** `insert(position)`, `play_next`, `remove(id)`, `move_track(from, to)` (upcoming
  indices), `move_track_checked(from, to, expected_id)` (fails `StaleControl` if the source
  position no longer holds the authorized track), `upcoming_at(position)`, `clear_upcoming`,
  `clear_queue`, and pagination (`offset`, capped page size 25) are deterministic. `previous`
  restores the latest history entry to `current` and keeps the old current at the front of
  upcoming without exceeding the queue limit. `MusicPlayer.previous` checks history before
  stopping/destroying the engine, so an empty history returns `NoPrevious` without side effects.
- **Shuffle/repeat:** `shuffle` only permutes upcoming tracks using a seeded deterministic
  Fisher-Yates; `repeat` supports `off`, `one` (replay current) and `all` (rotate current to the
  end of upcoming). Repeat-one/all automatic progression emits typed events and respects the
  bounded failure circuit (`max_consecutive_failures`, default 3).
- **Player states:** `Idle`, `Buffering`, `Playing`, `Paused`, `Stopped`, `Completed`, `Failed`.
  Volume is applied per output frame (0.0..2.0); volume changes require an `AudioEncoder` and
  `AudioCodecContexts` provider capable of decode/re-encode, while unity-volume pre-encoded Opus
  frames do not call the codec. `resume` while already playing returns `NotPaused` without
  emitting a spurious `PlaybackResumed` event.
- **Ogg partial-trimming contract (M5.7 clarification):** `parse_ogg_opus`/`AudioTrack.from_ogg_opus`
  enforce pre-skip and final EOS granule trimming at frame metadata/sample-count level; a boundary
  packet that is only partially playable is flagged (`OpusFrame.trimmed`, `AudioTrack.metadata_only_trim`,
  with per-frame trim offsets and leading packets retained). Behavior by path:
  - `AudioTrack` / in-memory `AudioPlayer` volume conversion: leading packets prime the decoder,
    full kept packets are decoded, the exact playable PCM range is trimmed, scaled and repacked
    into fresh Opus frames (no incorrect packet timing). Unity volume plays the metadata-trimmed
    frames directly. `decode_ogg_opus_pcm`/`decode_ogg_opus_file_pcm` provide exact decoded PCM.
  - `StreamingAudioPlayer` (including Ogg files and in-memory `OggOpusBytes`) with volume != 1:
    a metadata-trimmed boundary packet cannot be re-encoded one packet at a time without changing
    its duration, so volume conversion fails closed with `UnsupportedFormat`, marks the player
    `Failed`, drops/closes the stream and codec context and never transmits the boundary packet.
    Unity volume needs no re-encode and plays the trimmed frames normally.
  - `MusicPlayer` uses `StreamingAudioPlayer`; a streaming partial-trim volume failure surfaces as
    `TrackFailed` (`error="audio_failure"`) after any already-valid frames, with no incorrect
    output. Use unity volume, `decode_ogg_opus_pcm`/repacked in-memory `AudioTrack`, or a future
    streaming repacker for exact streaming volume changes. A full streaming lookahead/repacker is
    intentionally deferred.
- **Codec context ownership and capacity:** `AudioPlayer`, `StreamingAudioPlayer`,
  `AudioStreamProvider.Builtin` slots and the music player manager own isolated
  `AudioCodecContexts` per player/stream, reset them between unrelated tracks/seeks, and close
  them on replace/stop/cancel/failure/completion/destroy/shutdown. The official libopus provider
  bounds explicit contexts (63 alongside the legacy convenience context), rejects stale tokens
  after slot reuse, and releases all contexts on layer shutdown. `AudioStreamProvider.Builtin`
  bounds open stream slots to `MAX_STREAM_PROVIDER_SLOTS` (63) and returns `BufferFull` at the
  boundary. `MusicRuntimeConfig.max_players` accepts 1..64, but the provider-aware effective limit
  accounts for the worst case of two explicit contexts per active player (one player volume
  context + one stream-slot context): with libopus's 63 explicit contexts the effective maximum is
  31 players; rejected joins return `Capacity` before creating a voice session. Context-open
  exhaustion returns `BufferFull` and maps to `PlayerError.Capacity` where surfaced by the music
  API. `AudioPlayer.pause_voice`/`stop_voice`/`cancel_voice`/`destroy_voice` and the matching
  `StreamingAudioPlayer` helpers provide manager-backed lifecycle calls that clear Speaking on the
  owning voice session.
- **Voice integration and recovery:** `MusicPlayer.tick_voice` handles session generation changes
  before any reconnect-resume decision, pauses playback and emits
  `PlayerDisconnected{reason:"voice_unavailable"}` when voice drops, and resumes automatically
  only after the same generation is `Ready` and all media prerequisites are present (so a
  temporary DAVE transition cannot emit a false `PlaybackResumed`). `MusicRuntime.pump` restores
  audio-source/playback readiness automatically for active players on a `Ready` session, and
  `MusicRuntime.resume` requires voice `Ready` and restores readiness before resuming; explicit
  resume works after a full reconnect or session replacement without manual `set_audio_ready`.
  A session replacement (new generation) stops the engine and emits
  `PlayerDisconnected{reason:"session_replaced"}` without an obsolete-session resume; an explicit
  `resume` restarts the current track. Terminal voice failure and recovery-deadline expiry fail
  playback predictably (`TrackFailed` + `PlaybackError`). `AudioPlayer.pump_voice` and
  `StreamingAudioPlayer.pump_voice` distinguish transient conditions (transport reconnect,
  `MediaNotReady`/`NotReady`, DAVE transition, `QueueFull`/backpressure, temporary `NotInVoice`)
  from permanent failures: transient conditions preserve the pending frame without uncontrolled
  retries until `AudioPlayerConfig.recovery_timeout_ms` (default 30 s, max 600 s), respect
  cancellation, and never transmit without prerequisites; permanent failures terminate as
  `Failed` immediately. Idle timeout auto-disconnects and emits
  `PlayerDisconnected{reason:"idle"}`. Speaking opcode 5 is flushed before the first UDP audio
  frame; completion/failure/cancel and runtime pause/stop/skip/previous/clear/leave/shutdown paths
  send `speaking:0` best-effort, as do manager leave/move/replacement/reconnect paths and the
  manager-backed player helpers. `PlaybackMetrics.frames_dropped` counts frames rejected by a
  sink/send failure and `frames_skipped` counts queued frames discarded by
  stop/cancel/reload/volume refresh.
- **Events:** bounded per-player/manager event history with `TrackQueued`, `TrackStarted`,
  `TrackEnded`, `TrackSkipped`, `TrackFailed`, `PlaybackPaused`, `PlaybackResumed`,
  `QueueFinished`, `PlayerDisconnected`, `PlayerDestroyed` and `PlaybackError`; `json()` is
  credential-free.
- **Cleanup:** stop/clear/destroy/shutdown close stream providers and codec contexts, clear
  queues/events and close voice/UDP resources; `PlayerManager.shutdown_voice` destroys players and
  leaves voice sessions. `MusicRuntime.shutdown` destroys players (closing their contexts) before
  shutting down the voice manager; `MusicRuntime.join` checks player capacity before creating a
  voice session and rolls back a newly created session if player creation fails; leaving while a
  session is still awaiting the gateway handshake removes the buffered session cleanly.
- **Streaming provider resources:** `AudioStreamProvider.Builtin` moves slots rather than cloning
  them on `next_frames`/`seek`, removes closed slots immediately (`try_remove`) and never reuses
  handle IDs, so stale handles fail with `InvalidState`; per-slot codecs and file descriptors are
  closed on close/shutdown. Stress tests cover 1000 synthetic + 1000 WAV open/read/close cycles, a
  10-minute synthetic stream pulled incrementally with bounded chunks, multi-handle out-of-order
  close and cancellation cleanup.

## Components V2 control panel

`/panel` renders a Components V2 container with now-playing/queue text and two action rows
(Pause/Resume, Skip, Stop, Shuffle, Repeat, Previous, Refresh). Button custom IDs are
`music:<guild>:<generation>:<action>`. The handler always checks:

1. guild parameter matches the interaction guild;
2. `MusicPolicy.check_panel_generation(expected, current)` rejects controls from an older playback
   session (`StaleControl`);
3. live actor permissions, voice membership/same channel, ownership/DJ/moderator rules and
   cooldown are re-evaluated server-side (component IDs are routing data only); `/remove`
   authorizes the actual track requester, `/move` authorizes the actual target upcoming track and
   mutates with a stable-ID checked move, and the panel `previous` action authorizes the previous
   history track's requester;
4. panel refresh is throttled by `panel_refresh_min_ms` (default 2000 ms).

The example stores only bounded per-user cooldown and per-guild refresh timestamps in its state
lock; all playback state lives in `MusicRuntime`.

## Configuration, safety and extensibility

- `MusicBotConfig` configures `MusicPolicy`, `MusicPlayerConfig`, `MusicRuntimeConfig`, the
  handler `RuntimeConfig`, the track catalog, panel refresh interval and queue page size;
  `MusicBotConfig.validate` fails closed on out-of-range policy/player/handler/catalog settings
  before any live connection.
- `MusicPolicy` is configurable for CONNECT/SPEAK permissions, voice membership, same channel,
  requester ownership, DJ role, moderator permission, cooldown, per-user and global queue limits,
  destructive-clear moderator requirement and confirmation requirement.
- `MusicPresence` is the example's bounded actor voice-channel map. `MusicBotApp.event` updates
  it from `VOICE_STATE_UPDATE` events; tests/simulators can seed it directly.
- `MusicCatalogEntry` entries map a query key/title to any `AudioSourceSpec` (synthetic, PCM,
  WAV/Ogg bytes, pre-encoded Opus frames, local WAV/Ogg files or custom provider/source ids).
  Applications can extend the catalog or replace `AudioStreamProvider.Builtin` with their own
  provider layer.

## Native dependencies and missing codecs

- The bundled offline example uses `MusicBotAudioEncoder`, a deterministic demo PCM codec, so it
  needs no native library. It is not a production Opus encoder, and its demo `live` path fails
  closed. Production deployments should use `examples/music-bot-production`, which composes the
  same app/config with `bdiscord_voice_opus.LibOpus.Live` (verified official
  libopus 1.6.1) for real PCM/WAV/volume encode/decode and `bdiscord_voice_dave.LibDave.Live`
  (verified official libdave v1.3.0) for DAVE-required sessions, resolves the bot user id through
  `/users/@me`, pumps periodically and shuts down gracefully. Both providers are optional
  packages; core and pure `bdiscord_voice` consumers need neither native library nor FFI.
  Provider layers serialize native calls through their `Shared` mutex; the extern shim bindings
  are marked shareable so a cooperative pump task can share the provider safely while native
  access remains serialized. libopus has a pinned
  Windows x64 DLL hash and source archive hash; other platforms require an explicit verified
  `expected_sha256` (no fabricated non-Windows hashes). Install scripts copy build output into the
  destination before cleanup and write `libopus-provenance.txt`. `install-libopus.ps1 -Build`
  verifies the pinned source archive, reports the locally built DLL's actual SHA-256 as
  `built_reported_sha256` (or verifies an explicit `-ExpectedSha256`), and never pretends a local
  build matches the pinned release DLL hash. libdave's upstream non-ownership rule for key
  ratchets is documented and followed by the shim (ratchets stay alive until encryptor/decryptor
  destruction).
- Missing encoder dependency is reported as `PlayerError.MissingDependency` / `PlaybackError.
  MissingDependency` and fails closed without sending frames. Pre-encoded Opus frames at unity
  volume play without invoking the encoder; changing volume or playing PCM/WAV requires a working
  encoder.
- The optional FFmpeg bridge only reads caller-authorized local paths with a strict protocol
  whitelist, no shell evaluation, bounded timeout/output and cancellation cleanup; it is never
  invoked for network URLs. Local WAV/Ogg files are bounded and streamed incrementally.

## Platform limits and status

- Windows x86-64 offline verification is complete for this checkpoint; Linux/macOS and GitHub
  Actions remain unverified/billing-blocked. Live Discord coverage includes the historical M7-B
  minimal pass at `ac2734b` (Blood 0.0.26) and the accepted M7-C Phase C short encrypted playback
  smoke test under Blood 0.0.28 at `3709e5f`; broader M7-C controls are prepared but not
  executed/authorized. libdave pins platform hashes; libopus pins only the source
  archive and Windows x64 DLL, requiring explicit verified hashes on other platforms. Native
  provider tests are tagged `native` and run in a strict lane that fails when providers are
  missing. CI installs/runs native providers only on trusted push/workflow_dispatch runs, never
  on untrusted pull requests (no `pull_request_target`).
- The real wall-clock offline soak (`apps/bdiscord-voice-soak`, `scripts/run-soak.ps1`) uses
  synthetic audio, in-process codec/sink and local stream provider; simulated benchmarks in
  `apps/bdiscord-voice-audio-bench` remain separate.
- **Implemented controls and known gaps:** 17 slash commands (`/join /leave /play /pause /resume
  /skip /stop /queue /nowplaying /volume /shuffle /repeat /remove /move /clear /seek /panel`) and
  7 panel buttons (`Pause`/`Resume`, `Skip`, `Stop`, `Shuffle`, `Repeat`, `Previous`, `Refresh`).
  There is **no `/previous` or `/next` slash command** (`/skip` is next; `Previous` is
  panel-only), queue order changes only via `/move`/`/remove`, default command cooldown is 0 with
  no production environment override, and no explicit expired-interaction feature exists.
  Audio receive/recording, external URL/catalog fetching, video/screen-share and publication,
  push, release tag or upstream Blood compiler changes are not implemented or claimed.
- The music layer is bounded and deterministic, but not an audio CDN/streaming service: the
  example catalog is local/synthetic and production source fetching (HTTP/YouTube/etc.) is
  intentionally left to application-provided `AudioStreamProvider` layers.
