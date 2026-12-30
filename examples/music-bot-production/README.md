# Production music-bot example (official libopus + libdave)

This optional package composes the reusable `music_bot` app/config from
[`examples/music-bot-core`](../music-bot-core) with the official `bdiscord_voice_opus.LibOpus.Live`
and `bdiscord_voice_dave.LibDave.Live` providers. It uses the real `VoiceManager`, `MusicRuntime`,
`VoiceTransport.Live`, `VoiceUdp.Live`, effectful command dispatch, periodic pumping, bot self-user
resolution and graceful shutdown. It never uses the offline demo PCM encoder or
`DaveProvider.Unavailable`.

The example is optional: core `bdiscord`, pure `bdiscord_voice` and the offline simulator package
do not link native libraries. The official DLL/SO/dylib files remain ignored local dependencies,
not committed binaries.

## Build and test offline

```sh
blood check examples/music-bot-production
blood lint examples/music-bot-production
blood test --engine native examples/music-bot-production
```

Pure tests cover configuration/env validation and `/users/@me` self-user resolution. The
`@tag("native")` offline composition test requires the official vendor libraries and Node for the
test-only MLS external-sender fixture. It drives real effectful slash dispatch through the real
`Client` dispatch path with controlled fake Gateway/voice/UDP/HTTP transports, establishes a real
libdave MLS group between the bot session and a peer session, plays locally generated synthetic
audio through official libopus, verifies pause/resume/completion/cleanup, and decrypts the outgoing
UDP packet with the peer libdave session and decodes it with libopus. No Discord connection or
real network traffic is made.

## Run live

Live execution is explicit and opt-in. It requires a dedicated authorized bot application/guild,
the official libraries installed locally, and environment configuration:

```sh
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
  blood run examples/music-bot-production -- live
```

Optional environment variables:

| Variable | Meaning |
| --- | --- |
| `BDISCORD_LIBOPUS_PATH` | Override the official libopus shared-library path |
| `BDISCORD_LIBOPUS_SHA256` | Expected SHA-256 for a locally built/non-Windows libopus |
| `BDISCORD_LIBDAVE_PATH` | Override the official libdave shared-library path |
| `BDISCORD_LIBDAVE_SHA256` | Expected SHA-256 for libdave (defaults to the pinned official hash) |
| `MUSIC_BOT_RUN_SECONDS` | Bounded live run duration in seconds (default `86400`) |
| `MUSIC_BOT_PUMP_MS` | Periodic runtime pump interval in milliseconds (default `20`) |

Before connecting, `live` validates the environment/configuration, initializes both official
providers and verifies their availability, then calls `GET /users/@me` to resolve the bot's own
user id. That id is passed as `VoiceConfig.self_user_id`, so voice-state filtering and DAVE session
initialization use the correct self user. The token is never logged. The pump task and
`MusicRuntime.shutdown` are always joined/executed before the process returns, and the runtime is
bounded by `MUSIC_BOT_RUN_SECONDS` plus cooperative `RunControl` cancellation.

`plan` is a read-only command registration plan using the same configuration validation path. It
does not open a Gateway connection or start voice playback:

```sh
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
  blood run examples/music-bot-production -- plan
```

Use only in a dedicated authorized test environment; no live Discord operation is part of the
automated verification.

## Opt-in sanitized diagnostics

Diagnostics are disabled by default. Enable with `MUSIC_BOT_DIAGNOSTICS=json` (or `on`/`1`) and
optionally set `MUSIC_BOT_DIAGNOSTICS_INTERVAL_MS` (1000..600000, default 10000). Each line is
machine-readable JSON prefixed with `MUSIC_BOT_DIAGNOSTICS `. Periodic snapshots report connection
phase, transport/DAVE/audio/playback/media readiness, negotiated DAVE protocol version, selected
transport encryption mode, playback state/queue depth, audio timing metrics (original deadline
lateness, post-recovery drift, jitter, late/missed frames, catch-up bursts, delivery gap),
reconnection counters, whitelisted failure categories, active resource/context/session counts and
final cleanup status. The builder accepts only fixed status labels and numeric counters; tokens,
session credentials, keys, raw payloads, private server/channel/user identifiers, personal paths
and user audio are never emitted. Unknown status labels are replaced with `unknown`/`other`.

## Graceful and emergency shutdown

`live` handles SIGINT/SIGTERM cooperatively through `RunControl`: the signal watcher requests a
graceful stop, the Gateway loop stops, the pump task is joined, `MusicRuntime.shutdown` destroys
players/streams, clears Speaking, disconnects voice, closes WebSocket/UDP handles, closes native
codec/DAVE contexts and prints a sanitized final diagnostics summary (including measured
shutdown duration and `shutdown_bounded`). FFmpeg is only used by explicit local-file conversion
paths and its bounded child process is cancelled/cleaned up by that path.

If the process cannot stop gracefully, use the documented emergency fallback: identify the
process by **PID + executable path + recorded start time/process identity** (never PID alone),
confirm it is the exact test bot process from this run, attempt one final cooperative signal
first, and terminate only that verified process if it remains stuck. Never terminate unrelated
`music-bot-production` or system processes; record the action in the sanitized test notes.

## Files

| File | Purpose |
| --- | --- |
| `package.blood` | Optional package depending on `music_bot` (core app/config), `bdiscord`, `bdiscord_voice`, `bdiscord_voice_opus` and `bdiscord_voice_dave` with FFI only on the optional provider deps |
| `config.blood` | `ProductionConfig` validation, env loading, official provider configs and `resolve_self_user_id` |
| `live.blood` | Provider initialization, self-user resolution, live runtime composition, periodic pump task, cooperative cancellation and graceful shutdown, read-only plan |
| `main.blood` | Entry dispatch for `live`, `plan` and `help` |
| `tests.blood` | Pure tests for config/env validation, self-user resolution, opt-in diagnostics redaction/bounds, cooperative signal watcher and shutdown cleanup predicates |
| `diagnostics.blood` | Opt-in bounded sanitized JSON diagnostics builder and configuration validation |
| `composition_tests.blood` | Native offline end-to-end composition test with real official providers and fake network transports |

## Native dependencies and failure behavior

- Missing/invalid official libopus or libdave libraries fail closed with a clear error before the
  Gateway connects; there is no fallback to the demo encoder or unavailable DAVE provider.
- DAVE-required sessions require the official provider; playback and media transmission require
  transport readiness, DAVE readiness when negotiated, audio/playback readiness and opt-in
  `media_transport_enabled`.
- Missing codec/context capacity returns predictable `MissingDependency`/`BufferFull`/`Capacity`
  errors rather than silently transmitting.
- The production example requires Node only for the offline native test fixture; live execution
  does not use Node.

Verified offline on Windows x86-64 with Blood 0.0.26. Live Discord operation, Linux/macOS execution
and GitHub Actions execution are not claimed by this checkpoint. See
[`docs/MUSIC.md`](../../docs/MUSIC.md) and [`docs/VOICE.md`](../../docs/VOICE.md).
