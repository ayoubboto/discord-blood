# Music bot example (offline simulator and effectful commands)

This independently compiling example demonstrates the 0.17.0 M5 music player, bounded queue,
controls, Components V2 control panel, policy/safety checks and extensible track catalog. It is
fully offline: no token, live Discord connection, socket or native codec library is needed.

## Run it

```sh
blood check examples/music-bot
blood lint examples/music-bot
blood test --engine native examples/music-bot
blood run examples/music-bot
```

`blood run examples/music-bot` prints a JSON summary with every scenario true and exits 0. You
can also use the offline schema/simulator tools:

```sh
blood run examples/music-bot -- inspect --json
blood run examples/music-bot -- doctor --json
blood run examples/music-bot -- try play --option query=demo --json
```

## Files

| File | Purpose |
| --- | --- |
| `config.blood` | `MusicBotConfig`, `MusicCatalogEntry`, default synthetic catalog and bounded `MusicPresence` service |
| `commands.blood` | 17 `@derive(bdiscord.Command)` slash commands |
| `panel.blood` | Components V2 control panel and generation-bearing custom IDs |
| `app.blood` | Effectful `MusicBotApp` (`bdiscord.AppHandlers`) with policy, cooldown, confirmation, stale-generation and refresh-throttle checks, plus `app()` registration |
| `simulator.blood` | Deterministic fake voice transport/UDP, demo PCM encoder and independent offline simulator |
| `tests.blood` | 5 tests covering registration, typed decode, simulator flow, policy/panel/presence and local WAV catalog/seek |

## Commands

`/join` (optional `channel`), `/leave`, `/play` (`query`), `/pause`, `/resume`, `/skip`, `/stop`,
`/queue` (`page`, `limit`), `/nowplaying`, `/volume` (`level` 0..200), `/shuffle`, `/repeat`
(`mode`: `off`/`one`/`all`, omit to cycle), `/remove` (`id`), `/move` (`from`, `to`),
`/clear` (`confirm`), `/seek` (`seconds`) and `/panel`.

Default catalog keys: `demo`, `ambient`, `pulse`. Add `MusicCatalogEntry` values to
`MusicBotConfig.catalog` for local WAV/Ogg files, pre-encoded Opus frames, PCM or custom
provider sources.

## Queue, controls and policy

- Stable IDs `t-1`, `t-2`, ...; bounded current/upcoming/history; atomic `enqueue_many`; move,
  remove, play-next, shuffle (upcoming only, seeded), repeat off/one/all, pagination.
- Playback supports play/pause/resume/skip/previous/stop/seek/volume, auto-next, bounded failure
  circuit, idle disconnect, reconnect pause/resume and session-replacement handling.
- Policy checks CONNECT/SPEAK, voice membership and same channel, requester ownership, DJ role,
  moderator permission, cooldown, per-user queue limit, destructive clear confirmation, panel
  stale generation and refresh throttling. Component custom IDs are never treated as authorization.
- The Components V2 panel shows now-playing/queue state with Pause/Resume, Skip, Stop, Shuffle,
  Repeat, Previous and Refresh buttons.

## Native dependencies and missing codecs

This example uses a deterministic demo PCM encoder (`MusicBotAudioEncoder`) and synthetic sources,
so it needs no libdave, libopus or FFmpeg. In production, provide the optional official providers:

- `bdiscord_voice_opus.LibOpus.Live(...)` for real Opus encode/decode and volume re-encoding.
- `bdiscord_voice_dave.LibDave.Live(...)` for DAVE-required voice sessions.
- `bdiscord_voice_ffmpeg.Ffmpeg` only for local authorized files; it is never used for URLs.

Missing encoder/decoder dependencies fail closed with `MissingDependency`. Pre-encoded Opus
frames at unity volume do not call the encoder; volume changes or PCM/WAV playback require a
working encoder.

## Platform limits

Verified offline on Windows x86-64 with Blood 0.0.26. Linux/macOS execution and live Discord
voice/audio transmission, audio receive or recording are not verified in this checkpoint. See
[`docs/MUSIC.md`](../../docs/MUSIC.md) for the full API and semantics guide and
[`docs/VOICE.md`](../../docs/VOICE.md) for the voice/DAVE/audio pipeline.
