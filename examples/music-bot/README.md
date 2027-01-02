# Music bot example (offline simulator, effectful commands and explicit live mode)

This independently compiling example demonstrates the 0.17.0 M5 music player, bounded queue,
controls, Components V2 control panel, policy/safety checks and extensible track catalog. The
default and test paths are fully offline: no token, live Discord connection, socket or native
codec library is needed. An explicit, opt-in live mode and a read-only command plan are also
provided for an authorized bot application.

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

## Read-only plan and disabled demo live mode

`blood run examples/music-bot` and `blood test` run only the offline demo/simulator; they never
connect to Discord. The old demo `live` path is intentionally disabled because it used the demo
PCM encoder and `DaveProvider.Unavailable`, which must not silently satisfy production playback.
Running it fails closed with exit code 2 and points to `examples/music-bot-production`.

`plan` remains a read-only command registration plan: it requires `DISCORD_BOT_TOKEN`,
`DISCORD_APPLICATION_ID` and `DISCORD_GUILD_ID` (the token is used only for the read-only REST plan
request) and never opens a Gateway connection or starts voice playback:

```sh
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
  blood run examples/music-bot -- plan
```

For real production media and voice, use the optional
[`examples/music-bot-production`](../music-bot-production/README.md) package, which composes the
same app/config with official `LibOpus.Live` and `LibDave.Live` providers.

## Files

The reusable app/config lives in the dependency package
[`examples/music-bot-core`](../music-bot-core) (package name `music_bot`):

| File | Purpose |
| --- | --- |
| `../music-bot-core/config.blood` | `MusicBotConfig`, `MusicCatalogEntry`, default synthetic catalog, `MusicBotConfig.validate` and bounded `MusicPresence` service |
| `../music-bot-core/commands.blood` | 17 `@derive(bdiscord.Command)` slash commands |
| `../music-bot-core/panel.blood` | Components V2 control panel and generation-bearing custom IDs |
| `../music-bot-core/app.blood` | Effectful `MusicBotApp` (`bdiscord.AppHandlers`) with policy, cooldown, confirmation, stale-generation and refresh-throttle checks, plus `app()` registration |

The offline example package contains:

| File | Purpose |
| --- | --- |
| `main.blood` | Entry dispatch: offline simulator, read-only `plan`, disabled demo `live` |
| `live.blood` | Read-only command planning helper |
| `simulator.blood` | Deterministic fake voice transport/UDP, demo PCM encoder and offline simulator |
| `tests.blood` | 6 offline tests covering registration, typed decode, simulator flow, policy/panel/presence, local WAV catalog/seek and M6 permission-change/concurrent-command/graceful-shutdown behavior |
| `integration_tests.blood` | 1 offline end-to-end test through the real effectful `Client` dispatch path with stubbed Gateway/REST/voice transports |
## Commands

`/join` (optional `channel`), `/leave`, `/play` (`query`), `/pause`, `/resume`, `/skip`, `/stop`,
`/queue` (`page`, `limit`), `/nowplaying`, `/volume` (`level` 0..200), `/shuffle`, `/repeat`
(`mode`: `off`/`one`/`all`, omit to cycle), `/remove` (`id`), `/move` (`from`, `to`),
`/clear` (`confirm`), `/seek` (`seconds`) and `/panel`.

Default catalog keys (longer quiet M7-C fixtures): `demo` Demo Tone 440 Hz 30 s, `ambient`
Ambient Pad 330 Hz 40 s, `pulse` Pulse Loop 550 Hz 25 s. Add `MusicCatalogEntry` values to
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
- The Components V2 panel shows now-playing/queue state, processing state, shuffle-saved/idle/
  gapless status with Pause/Resume, Skip, Stop, Shuffle/Unshuffle, Repeat label, Previous, History
  (private recent-history feedback), and Refresh buttons. `/queue` accepts an optional `query`
  for bounded queue search alongside page/limit pagination.

## Native dependencies and missing codecs

This offline example uses a deterministic demo PCM encoder (`MusicBotAudioEncoder`) and synthetic
sources, so it needs no libdave, libopus or FFmpeg. Production deployments must use
[`examples/music-bot-production`](../music-bot-production/README.md), which wires the official
`bdiscord_voice_opus.LibOpus.Live` and `bdiscord_voice_dave.LibDave.Live` providers; the demo
`live` path fails closed instead of using those offline substitutes.

Missing encoder/decoder dependencies fail closed with `MissingDependency`. Pre-encoded Opus
frames at unity volume do not call the encoder; volume changes or PCM/WAV playback require a
working encoder.

## Platform limits

Verified offline on Windows x86-64 with Blood 0.0.30 for the published v0.21.0-preview pre-release
(music-bot example **7/7** tests; production **27 pure + 1 strict native**;
**1133/1133 unique tests passed** = **1111/1111 pure/offline** + **22/22 strict native**;
**33** new pure/offline regression tests and **87/87** benchmark availability plus same-host
measured comparison vs v0.20 (median -0.03%, host variance, no speedup claim); 0 lint findings;
isolated private standalone bot copy **76/76** bot-owned tests passes; fresh
core/voice/legacy-Command/Opus/DAVE/FFmpeg consumers and production preflight **11/11** pass with
hash-verified official libdave 1.3.0 and libopus 1.6.1 in an isolated temporary environment plus
FFmpeg 9.0.1, providers not bundled; 6-guild overlap stress and repeated playback/seek/skip/cancel
cleanup regressions pass). Previous published `v0.20.0-preview`, `v0.19.0-preview` and
`v0.18.0-preview` evidence remains preserved in its release notes. Historical published
`v0.17.0-preview` on Blood 0.0.29 had **932 unique tests** (910 pure/offline + 22 strict native;
historical reports of **942** executions included 10 repeated `music-bot-core` tests). M7-B
minimal live verification passed at `ac2734b` under **Blood 0.0.26** (DAVE ready/encrypted
audible generated tone/shutdown/cleanup), and the accepted M7-C Phase C short encrypted playback
smoke test passed at `3709e5f` under **Blood 0.0.28**; **no live operation has been performed
under Blood 0.0.29 or Blood 0.0.30**. M7-C Phase D is paused and broader M7-C
controls are prepared but not executed/authorized ([M7C checklist](../../docs/M7C-OWNER-TESTING-CHECKLIST.md)).
Linux/macOS execution, GitHub Actions, audio receive/recording and broad live controls remain
unverified. There is no `/previous` or `/next` slash command (`Previous` is panel-only; `/skip`
is next); queue order changes via `/move`/`/remove`; default cooldown is 0 with no production
environment override. The offline demo's `plan` path provides `tls.Unaudited` (the explicit
`tls.Tls` capability required since Blood 0.0.28). See [`docs/MUSIC.md`](../../docs/MUSIC.md) for
the full API and semantics guide, [`docs/VOICE.md`](../../docs/VOICE.md) for the voice/DAVE/audio
pipeline and [`docs/MIGRATION-0.0.30.md`](../../docs/MIGRATION-0.0.30.md) /
[`docs/MIGRATION-0.0.29.md`](../../docs/MIGRATION-0.0.29.md).
