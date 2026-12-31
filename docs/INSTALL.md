# Install Discord Blood in an independent project

This guide installs the `bdiscord` library into a new Blood project. The published `v0.16.0-preview` release uses Blood 0.0.26; the unreleased `migration/blood-0.0.28` development tree targets **Blood 0.0.28** and requires explicit `tls.Tls` provider wiring. See [MIGRATION-0.0.28.md](MIGRATION-0.0.28.md) for the complete migration and provider assessment.

> **Release tag:** `v0.16.0-preview` is the current published pre-release (annotated tag on the final merged tree) and remains on Blood 0.0.26. `v0.15.0-preview` is the previous published pre-release; `v0.14.0-preview` is the earlier one. See [QUICKSTART.md](QUICKSTART.md) for the feature tour, [CHANGELOG.md](../CHANGELOG.md) for changes, [0.16.0 release notes](release-notes-0.16.0-preview.md), [0.15.0 release notes](release-notes-0.15.0-preview.md), [0.16.0 live verification](LIVE-VERIFICATION-0.16.0.md), [live verification record](LIVE-VERIFICATION-0.15.0.md) and [platform support](PLATFORM-SUPPORT.md) for verification results and known limitations.

## Requirements

- [Blood 0.0.28](https://github.com/anomalyco/blood/releases/tag/v0.0.28) for the unreleased `migration/blood-0.0.28` tree (and future 0.17.0 builds from it).
- [Blood 0.0.26](https://github.com/anomalyco/blood/releases/tag/v0.0.26) for the published `v0.16.0-preview` tag (the previous `v0.15.0-preview` release used Blood 0.0.25)
- A native linker toolchain (Clang/lld on Linux, MSVC on Windows)
- Git (used by `blood pkg add` to fetch the tagged package)

### Blood 0.0.28 migration manifest (unreleased 0.17.0 tree/snapshot)

Blood 0.0.28 requires `source:` on every root `Grant`, explicit `tls.Tls` provider wiring (`tls.Unaudited` is the pure-Blood default; optional `tls.awslc` is available), and a direct `tls` dependency in any consumer whose source names `tls.Unaudited`. A minimal independent 0.0.28 consumer manifest is:

```blood
Package {
    name: "mybot"
    version: "0.1.0"
    entry: "mybot.main"
    deps: [
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Dep { name: "tls", source: .Blood, caps: [.Fs] }
        Dep {
            name: "bdiscord"
            source: .Git { url: "https://github.com/ayoubboto/discord-blood.git", tag: "<authorized-unreleased-tag>", path: "apps/bdiscord" }
            caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
        }
    ]
    grants: [
        Grant { source: .Blood, via: ["bdiscord", "http", "schedule"], caps: [.Clock] }
        Grant { source: .Blood, via: ["bdiscord", "http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

Add `tls.Unaudited,` to the root `provide { ... }` block alongside `http.ClientFetch(...)` (or `http.Client.Reactor`/`Live`), as shown below. `Client.start`/`Client.run*`, `GatewayTransport.Live` and `VoiceTransport.Live` now require `tls.Tls`. The public `v0.16.0-preview` install steps below remain accurate for Blood 0.0.26 and are preserved as historical/current-release guidance.

## 1. Create a project

```sh
blood new mybot
cd mybot
```

## 2. Add the dependency

First ask Blood what the dependency needs. This prints the exact `Grant` lines and does not modify files:

```sh
blood pkg add github:ayoubboto/discord-blood@v0.16.0-preview --path apps/bdiscord --dry-run
```

Paste the printed `Grant` lines into `package.blood` (or `workspace.blood` if the project has a workspace). Then install for real:

```sh
blood pkg add github:ayoubboto/discord-blood@v0.16.0-preview --path apps/bdiscord
```

`blood pkg add` writes the `Dep` line. Add the `caps` list to that dependency so the library's functions are allowed to use the services they declare. Blood 0.0.26 also requires a direct `http` dependency when your bot code references `http` directly (as the minimal bot does), and removes the conflicting `bdiscord -> http` grant. The final `package.blood` should look like this:

```blood
Package {
    name: "mybot"
    version: "0.1.0"
    entry: "mybot.main"
    deps: [
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Dep {
            name: "bdiscord"
            source: .Git { url: "https://github.com/ayoubboto/discord-blood.git", tag: "v0.16.0-preview", path: "apps/bdiscord" }
            caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
        }
    ]
    grants: [
        Grant { via: ["bdiscord", "http", "schedule"], caps: [.Clock] }
        Grant { via: ["bdiscord", "http", "tls"], caps: [.Fs] }
        Grant { via: ["bdiscord", "http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

Notes:

- No `ffi: Ffi {}` and no `allow_ffi` are needed in the consumer. The library package has no `entry` and no `ffi`; the CLI entry point lives in the separate `apps/bdiscord-cli` package.
- The `caps` on the `bdiscord` dependency cover the services the SDK uses. The direct `http` dependency and the remaining `grants` cover the official `http` package and its transitive `schedule`, `tls` and `tls.io` packages when the consumer references `http` directly. If your bot code never references `http` directly, omit the direct `http` dependency and restore the `bdiscord -> http` grant printed by `--dry-run`.
- The exact `Grant` lines are always the ones printed by `blood pkg add --dry-run` for the selected tag.
- `http.ClientFetch` remains supported and is used by the minimal example. On Blood 0.0.28, provide an explicit `tls.Tls` layer (`tls.Unaudited` pure-Blood for development/tests, or optional official `tls.awslc` with `tls.awslc.Sys` and its pinned native archives) in the same root `provide` block; direct `tls` dependency plus `source:` grants are required as shown above. For lower interaction latency, provide `http.Client.Live` or `http.Client.Reactor` instead; `HttpPoolMetrics.Reactor` can record connection dials/reuses when paired with `http.Client.Reactor`. The 500 ms p95 target is a measurement objective, not a guarantee.
- On POSIX, private state/journal/log files are tightened to owner-only permissions (`0600`); Windows has no POSIX mode bits and the helpers are no-ops there. See [SECURITY.md](../SECURITY.md) and [API.md](API.md) for application permissions, credential redaction and storage file permissions.
- The `v0.16.0-preview` tag is published on GitHub; `v0.15.0-preview` remains available as the previous published pre-release.

Pin the resolved commit and content hashes:

```sh
blood pkg lock
```

## 3. Write the minimal bot

Replace `main.blood` with:

```blood
namespace mybot;

priv fn ping(e: bdiscord.Event) -> bdiscord.Reply {
    bdiscord.reply("Pong!")
}

pub fn main() -> u8 {
    provide {
        std.sys.SystemFs, std.sys.Env.Snapshot, std.sys.SystemStdio,
        std.sys.Clock.Live, std.sys.Net.Live, std.sys.Dns.Live,
        std.sys.Poll.Live, std.sys.Random.Live, std.sys.TlsRoots.Live, http.DnsLookup,
        tls.Unaudited, http.ClientFetch(http.ClientFetchConfig.default()), std.tasks.Tasks = std.tasks.PoolTasks,
    } {
        let client = bdiscord.Client.new(bdiscord.ClientConfig.default())
        client.command("ping", "Reply with Pong", ping)
        client.start(86_400, false)
    }
}
```

The same files are available in [`examples/minimal-bot/`](../examples/minimal-bot/).

## 4. Check, build and run

```sh
blood check
blood build --dev mybot.main -o mybot
DISCORD_BOT_TOKEN=... ./mybot
```

Without `DISCORD_BOT_TOKEN`, the program prints `Set DISCORD_BOT_TOKEN` and exits with code 2.

To register `/ping` in a development guild, set `DISCORD_APPLICATION_ID` and `DISCORD_GUILD_ID` and run once with registration enabled:

```blood
client.start(86_400, true)
```

Then run without registration (`false`) to listen for interactions. Keep credentials in the process environment; do not put them in source files or shell history. Use an isolated development application and guild: Blood's TLS implementation is unaudited.

## CLI

The `bdiscord` executable is built from the repository workspace, not from the library package:

```sh
blood build --dev apps/bdiscord-cli -o bdiscord
./bdiscord --version
./bdiscord --help
```

The CLI commands and executable name are unchanged from 0.9.0. The CLI is not required to use the SDK.

## Upgrading

```sh
blood pkg update bdiscord
blood pkg lock
blood check
```

`package.lock` pins the exact commit and content hash of `bdiscord` and the official Blood packages it uses. Review the printed `Grant` lines after an upgrade; new transitive packages may need new grants.

## Supported 0.17.0 setups (normal bot, voice bot, music bot with local sources)

The core SDK remains dependency-light. Choose the smallest setup that matches the bot; ordinary
bots must not depend on voice, DAVE, Opus or FFmpeg packages. **Important:** the published
`v0.16.0-preview` tag contains only core `bdiscord`; it does not contain `bdiscord_voice`,
`bdiscord_voice_opus`, `bdiscord_voice_dave`, `bdiscord_voice_ffmpeg` or `examples/music-bot*`.
Those optional packages exist only in the unreleased `0.17.0` candidate, so their sources must
point at a local checkout (`.Path { path: "<local-checkout>/apps/<package>" }`) or a local
snapshot Git revision/tag containing the 0.17.0 tree, not at the published `v0.16.0-preview`
tag. The normal core-only bot can still use the published `v0.16.0-preview` tag as shown.

### 1. Normal bot (core only, no voice dependencies)

Use only `bdiscord` (plus Blood's direct `http` dependency if your code references `http`
directly). The manifest has no `bdiscord_voice*` dependency and no `ffi` block:

```blood
Package {
    name: "mybot"
    version: "0.1.0"
    entry: "mybot.main"
    deps: [
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Dep {
            name: "bdiscord"
            source: .Git { url: "https://github.com/ayoubboto/discord-blood.git", tag: "v0.16.0-preview", path: "apps/bdiscord" }
            caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
        }
    ]
    grants: [
        Grant { via: ["bdiscord", "http", "schedule"], caps: [.Clock] }
        Grant { via: ["bdiscord", "http", "tls"], caps: [.Fs] }
        Grant { via: ["bdiscord", "http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

Use the minimal `main.blood` above and provide `http.ClientFetch` (or `http.Client.Live`/
`http.Client.Reactor`), `std.sys` services and `std.tasks.Tasks = std.tasks.PoolTasks`. `blood
pkg lock` reports 6 verified dependencies at the current checkpoint; `blood check`, `lint`,
`test` and `build` pass without any native library or FFI. Running without `DISCORD_BOT_TOKEN`
prints `Set DISCORD_BOT_TOKEN` and exits 2.

### 2. Voice bot (optional `bdiscord_voice`, no native codecs required)

Add `bdiscord_voice` from the unreleased 0.17.0 candidate tree with the same `bdiscord`/`http`
dependency pattern (not from the published `v0.16.0-preview` tag, which does not contain this
package). Voice lifecycle, transport, handshake, reconnect/resume, command runtime and
deterministic tests need no libopus, libdave or FFmpeg and no `allow_ffi`:

```blood
Dep {
    name: "bdiscord_voice"
    source: .Path { path: "<local-0.17.0-checkout>/apps/bdiscord-voice" }
    caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
}
```

For an isolated project, use a local snapshot `.Git { url: "...", tag: "<local-0.17.0-tag>", path: "apps/bdiscord-voice" }`
instead of `.Path`; `bdiscord` in that manifest must point to the same 0.17.0 snapshot.

Provide `bdiscord_voice.VoiceTransport.Live`, `bdiscord_voice.VoiceUdp.Live`,
`bdiscord_voice.AudioEncoder.Unavailable` and `bdiscord_voice.DaveProvider.Unavailable` when
only connection lifecycle/commands are needed. Media transmission remains disabled unless
`VoiceConfig.media_transport_enabled = true` is explicitly set; unavailable providers fail
closed. `blood pkg lock` reports 7 verified dependencies at the current checkpoint, with no
FFI entry. For real audio playback, add the optional official providers below.

### 3. Music bot with local sources (official providers or offline demo)

- **Offline demo/simulator (no native libraries):** build `examples/music-bot` directly from
  the unreleased 0.17.0 checkout; it uses a deterministic demo PCM encoder and synthetic
  catalog, runs all 17 commands/panel controls offline, and fails closed for `-- live`. This is
  the simplest way to try the music bot without installing codecs. It is not available at the
  published `v0.16.0-preview` tag.
- **Production music bot with generated/local audio:** depend on the reusable `music_bot`
  package from `examples/music-bot-core` in the unreleased 0.17.0 checkout, plus `bdiscord`,
  `bdiscord_voice`, `bdiscord_voice_opus` (official libopus) and `bdiscord_voice_dave` (official
  libdave), all from that same 0.17.0 checkout/snapshot (not from `v0.16.0-preview`). Both
  provider dependencies need `allow_ffi: true` and the root manifest needs
  `ffi: Ffi { symbols: ["bdave_*", "bopus_*"] }`; install the official DLL/SO/dylib files
  locally (they are ignored, not committed) or pass `BDISCORD_LIBOPUS_PATH`/`BDISCORD_LIBDAVE_PATH`.
  The ready-to-run composition is `examples/music-bot-production` (see its README and manifest):
  `blood check`, `lint`, `test --engine native`, `build --dev`, `run -- preflight` (non-authenticated
  offline checks), `run -- plan`/`deploy --preview`/`cleanup-plan` (read-only) and guarded
  `run -- live` are supported; missing/invalid provider or live-safety configuration fails closed
  before Gateway connection. M7-B minimal live verification passed at `ac2734b`
  (DAVE-encrypted audible generated tone, clean shutdown, guarded cleanup restored 14
  pre-existing commands). Dedicated resource setup/guardrails are in
  [M7B-OWNER-SETUP-GUIDE.md](M7B-OWNER-SETUP-GUIDE.md); the prepared broader single-owner M7-C
  control checklist is in [M7C-OWNER-TESTING-CHECKLIST.md](M7C-OWNER-TESTING-CHECKLIST.md) and is
  not executed/authorized. Live operations require separate explicit authorization.
- **Local source catalog:** add `MusicCatalogEntry` values to `MusicBotConfig.catalog` using
  `AudioSourceSpec.wav_file(path)`, `AudioSourceSpec.ogg_opus_file(path)` or
  `AudioSourceSpec.OpusFrames` / `AudioSourceSpec.synthetic(...)` for local/generated audio.
  Never use personal, copyrighted or user-supplied audio in tests. Pre-encoded Opus frames at
  unity volume do not call the encoder; volume changes or PCM/WAV playback require a working
  encoder. Streaming Ogg partial-boundary volume conversion remains fail-closed
  (`UnsupportedFormat`/`TrackFailed`); in-memory Ogg exact decode/repack is supported.
- **FFmpeg (optional):** add `bdiscord_voice_ffmpeg` from the unreleased 0.17.0 candidate only
  when local files need conversion; it invokes the user-installed `ffmpeg` CLI with a
  local-path-only protocol whitelist and bounded output/timeout. It is not linked or required
  for core, voice or music playback of already supported local sources and is not available at
  the published `v0.16.0-preview` tag.

`blood pkg lock` at this checkpoint reports 8 verified dependencies for the official Opus and
DAVE consumer setups (with the provider FFI C shim entry) and 8 for the optional FFmpeg consumer;
missing provider libraries fail closed with clear diagnostics instead of silently falling back.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `Set DISCORD_BOT_TOKEN` and exit code 2 | Set the token in the process environment. `ClientConfig.token_env` can select another environment variable name. |
| `Set DISCORD_APPLICATION_ID` / `Set DISCORD_GUILD_ID` | Required only when `start(..., true)` registers guild commands. |
| `invalid command metadata` | Slash names must be lowercase `a-z`, `0-9`, `-`, `_`; descriptions must be 1–100 characters. |
| `authority approval required` from `blood pkg add` | Paste the exact `Grant` lines printed by `--dry-run` into `package.blood`, then rerun without `--dry-run`. |
| `missing provider` or `service_wiring` | Keep the `provide` block from the minimal bot; the SDK needs Clock, Net, Poll, Random, TlsRoots, Env, Stdio, HTTP and Tasks. |
| `Busy. Try again shortly.` | A concurrent dispatch contended on the same `DispatchState`; slow handlers should use `Reply.defer_plan`. |
| `StateStore` returns false | The store is bounded to 32 entries, 32-byte keys and 128-byte values. |
| No structured logs | `ClientConfig.log_level` defaults to `Off`; set it to `Info`/`Debug` and install `Client.on_log`. Caller-provided log messages are not auto-sanitized. |
| Live checks | Use an isolated development application and guild; see [LIVE-VERIFICATION.md](LIVE-VERIFICATION.md). Do not use production credentials. |
