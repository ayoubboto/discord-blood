<p align="center">
  <img src="apps/bdiscord/assets/dblood.png" width="160" alt="Discord Blood logo">
</p>

<h1 align="center">Discord Blood</h1>

<p align="center">
  <strong>Build Discord bots in Blood — from your first slash command to encrypted voice and interactive music players.</strong><br>
  A Blood-native SDK and CLI for typed Discord bots, with optional encrypted voice, audio playback and music controls.
</p>

<p align="center">
  <a href="LICENSE"><img src="docs/assets/badges/license-mit.svg" alt="License: MIT"></a>
  <a href="https://github.com/anomalyco/blood/releases/tag/v0.0.30"><img src="docs/assets/badges/blood-0.0.30.svg" alt="Blood 0.0.30"></a>
  <a href="docs/release-notes-0.17.0-preview.md"><img src="docs/assets/badges/version-v0.17.0-preview.svg" alt="Version v0.17.0-preview"></a>
  <a href="docs/TESTING.md"><img src="docs/assets/badges/native-tests-942.svg" alt="942 tests passing (v0.17.0-preview offline verification)"></a>
  <a href="docs/PLATFORM-SUPPORT.md"><img src="docs/assets/badges/verified-windows-x86-64.svg" alt="Verified on Windows x86-64"></a>
</p>

<p align="center">
  <a href="#quick-start">Quickstart</a> ·
  <a href="#installation">Installation</a> ·
  <a href="#examples">Examples</a> ·
  <a href="#voice--audio">Voice &amp; Audio</a> ·
  <a href="#api-reference">API Reference</a> ·
  <a href="#cli">CLI</a> ·
  <a href="#documentation">Documentation</a> ·
  <a href="#contributing-and-community">Contributing</a>
</p>

> [!IMPORTANT]
> **Unreleased compiler compatibility:** this development tree adds Blood 0.0.30 compatibility on top of `v0.17.0-preview`. It is not published and creates no release or tag. The published **`v0.17.0-preview` pre-release remains built with Blood 0.0.29**; the published-tag install instructions, release notes and historical live evidence remain accurate for that release. For this tree, use Blood 0.0.30 and see [docs/MIGRATION-0.0.30.md](docs/MIGRATION-0.0.30.md).

> [!NOTE]
> **Preview release:** `v0.17.0-preview` is a published pre-release built with Blood 0.0.29. Core and voice features are verified offline on Windows x86-64; no live Discord operation has been performed under Blood 0.0.29. See [Performance and verification](#performance-and-verification) and the [release notes](docs/release-notes-0.17.0-preview.md).

Discord Blood is a Blood-native SDK and CLI for building Discord bots and tools. It is designed for Blood developers who want typed APIs, deterministic offline testing and an offline-first workflow, with optional native-backed voice and audio when needed. The core SDK provides REST and Gateway clients, typed slash commands, Components V2, modals, interaction collectors, permission checks, bounded state, scheduled tasks, structured logging, diagnostics and moderation helpers. Ordinary bots need no voice stack: encrypted voice, Opus audio, FFmpeg conversion and music controls live in optional packages that isolate native providers.

## Quick start

### 1. Install Blood 0.0.29

Install [Blood 0.0.29](https://github.com/anomalyco/blood/releases/tag/v0.0.29) for your platform and confirm `blood --version` reports `0.0.29`. You also need Git and a native linker toolchain (MSVC on Windows, Clang/lld on Linux). Windows builds may need the Microsoft Visual C++ Redistributable 2015–2022 (x64).

### 2. Create a project

```sh
blood new mybot
cd mybot
```

### 3. Add Discord Blood from the published tag

Replace `package.blood` with this complete manifest. It pins the published `v0.17.0-preview` tag and declares the `source:` grants required by Blood 0.0.29:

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
            source: .Git {
                url: "https://github.com/ayoubboto/discord-blood.git"
                tag: "v0.17.0-preview"
                path: "apps/bdiscord"
            }
            caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
        }
    ]
    grants: [
        Grant { source: .Blood, via: ["bdiscord", "http", "schedule"], caps: [.Clock] }
        Grant { source: .Blood, via: ["bdiscord", "http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

Replace `main.blood` with a minimal `/ping` bot. With arguments it runs the offline simulator; without arguments it connects to Discord when `DISCORD_BOT_TOKEN` is set:

```blood
namespace mybot;

/// Reply with Pong.
@derive(Copy, bdiscord.Command)
pub struct Ping {
}

priv fn ping_handler(ctx: bdiscord.CommandContext, state: bdiscord.StateStore) -> Result<bdiscord.Reply, bdiscord.CommandError> {
    let _ = ctx
    let _ = state.len()
    .Ok(bdiscord.reply("Pong!"))
}

pub fn app() -> bdiscord.Client {
    let bot = bdiscord.Client {}
    let _ = bot.command_decl<Ping>(ping_handler)
    bot
}

pub fn main() -> u8 {
    provide {
        std.sys.SystemFs, std.sys.SystemEnv, std.sys.SystemStdio,
        std.sys.Clock.Live, std.sys.Net.Live, std.sys.Dns.Live,
        std.sys.Poll.Live, std.sys.Random.Live, std.sys.TlsRoots.Live, http.DnsLookup,
        tls.Unaudited, http.ClientFetch(http.ClientFetchConfig.default()), std.tasks.Tasks = std.tasks.PoolTasks,
    } {
        let args = std.os.args_bytes()
        if args.len() > 0u64 {
            let words: Vec<str> = Vec.with_capacity(args.len())
            for a in args.view_of() {
                words.push(std.text.from_utf8_lossy(a.view_of()))
            }
            bdiscord.simulator_exec_words(words, app)
        } else {
            let client = app()
            client.start(86_400, false)
        }
    }
}
```

### 4. Test offline without a token

```sh
blood pkg lock
blood check
blood run -- try ping
```

Expected output:

```text
status=ok kind=slash name=ping reply_kind=4
reply={"content":"Pong!","allowed_mentions":{"parse":[]}}
```

`try`, `inspect` and `doctor` run entirely offline: no token, network request or Gateway connection is used.

### 5. Build and run with a bot token

```sh
blood build --dev mybot.main -o mybot
DISCORD_BOT_TOKEN=... ./mybot
```

On first use, register `/ping` once in a development guild: set `DISCORD_APPLICATION_ID` and `DISCORD_GUILD_ID`, change `client.start(86_400, false)` to `true`, run once, then change it back to `false`. In Discord, `/ping` replies `Pong!`.

Without a token, the built binary prints the following and exits with code 2:

```text
Set DISCORD_BOT_TOKEN
```

With a valid token, the process stays connected until stopped; the default log level is `Off`, so it does not print connection chatter. Keep credentials in the process environment and never commit them.

<details>
<summary>Platform notes and registration details</summary>

- On Windows, the output binary is `mybot.exe`; run `.\mybot.exe`. In PowerShell, set the environment variable with `$env:DISCORD_BOT_TOKEN = "..."` for the current session.
- `blood build --dev mybot.main -o mybot` produces `mybot` on Linux/macOS and `mybot.exe` on Windows. `blood run -- try ping` works from the project directory; `blood run -- inspect` and `blood run -- doctor` are available the same way.
- `DISCORD_APPLICATION_ID` and `DISCORD_GUILD_ID` are required only when `start(..., true)` registers guild commands. Blood's TLS/crypto implementation is unaudited; use an isolated development application and guild.
- `docs/INSTALL.md` documents the optional voice/audio/music manifests, provider dependencies and the previous `v0.16.0-preview` (Blood 0.0.26) install path.

</details>

## Installation

The manifest above is a complete core-only install: `blood pkg lock` resolves 6 verified dependencies, and `blood check`/`blood build` require no native voice library or FFI. The published `v0.17.0-preview` pre-release targets Blood 0.0.29; do not use the previous `v0.16.0-preview` tag with Blood 0.0.29.

Voice and audio packages (`bdiscord_voice`, `bdiscord_voice_opus`, `bdiscord_voice_dave`, `bdiscord_voice_ffmpeg`) are optional additions pinned to the same `v0.17.0-preview` tag. See [docs/INSTALL.md](docs/INSTALL.md) for optional manifests, provider setup, upgrades, CLI build instructions and the historical `v0.16.0-preview` path.

## Examples

Two offline previews from the repository, followed by example projects grouped by experience level.

### Offline simulator

<p align="center">
  <a href="docs/assets/readme/offline-simulator.png"><img src="docs/assets/readme/offline-simulator.png" width="820" alt="Offline simulator terminal preview showing try ping returning Pong!, inspect listing /ping, and doctor reporting config ok with missing credentials."></a>
</p>

<p align="center"><sub>Real offline output from the Quick Start project with Blood 0.0.29 — no token, network request or Gateway connection.</sub></p>

### Music control panel

<p align="center">
  <a href="docs/assets/readme/music-panel.png"><img src="docs/assets/readme/music-panel.png" width="820" alt="Illustrative offline preview of the Components V2 music panel showing Demo Tone playing at 30 percent volume, three upcoming tracks and buttons for Pause, Skip, Stop, Shuffle, Repeat, Previous and Refresh."></a>
</p>

<p align="center"><sub>Illustrative offline preview of the implemented Components V2 panel and synthetic demo catalog in <code>examples/music-bot-core/panel.blood</code>. Not a live Discord screenshot.</sub></p>

### Example projects

| Level | Example | What it demonstrates |
| --- | --- | --- |
| **Beginner** | [Minimal bot](examples/minimal-bot/README.md) | Live-ready `/ping` template using `client.start` and the minimal manifest. |
| **Beginner** | [Ping command](examples/m52-ping/README.md) | `@derive(bdiscord.Command)` declaration, offline `try`/`inspect`/`doctor` and simulator entry point. |
| **Beginner** | [Commands tour](examples/commands-tour/README.md) | Command specs, deployment planning, interactions, modals and Components V2 builders. |
| **Beginner** | [Developer-experience tour](examples/dx-tour/README.md) | Config validation, typed commands, middleware, bounded state, tasks and log redaction. |
| **Intermediate** | [Buttons and modals](examples/m52-workflow/README.md) | Derived command opening a modal plus button and modal component routes. |
| **Intermediate** | [Components V2 panel](examples/m52-panel/README.md) | Derived command returning a Components V2 panel with a section button. |
| **Intermediate** | [Options and constraints](examples/m52-options/README.md) | Optional parameters, choices, length limits and numeric bounds. |
| **Intermediate** | [Permissions and moderation](examples/m52-moderation/README.md) | Permission-gated command with offline denied and allowed outcomes. |
| **Intermediate** | [Help and command groups](examples/m52-help/README.md) · [Groups](examples/m52-groups/README.md) | Generated help text, subcommands and subcommand groups. |
| **Intermediate** | [Management tour](examples/management-tour/README.md) | Permissions, audit logs, scheduled events, collectors and attachments. |
| **Intermediate** | [Feature tour](examples/feature-tour/README.md) | Context menus, modals, selects/buttons, Components V2, polls, webhooks and threads. |
| **Advanced** | [Voice commands](examples/voice-commands/) · [Voice runtime](examples/voice-runtime/) | Derived voice lifecycle commands and effectful command-to-`VoiceManager` runtime integration. |
| **Advanced** | [Voice recovery](examples/voice-recovery/) | Multi-guild reconnect/resume, cancellation, DAVE-required failure and cleanup with deterministic transports. |
| **Advanced** | [Voice audio](examples/voice-audio/) | Local WAV/Opus and synthetic sources, playback controls, volume, cancellation and fake-transport delivery. |
| **Advanced** | [Offline music bot](examples/music-bot/README.md) | 17 commands, Components V2 panel, queue/policy behavior and a 20-scenario offline simulator. |
| **Advanced** | [Production music composition](examples/music-bot-production/README.md) | Optional official libopus/libdave composition, periodic pumping, preflight, guarded live mode and graceful shutdown. |

## Why Discord Blood?

| Area | Highlights |
| --- | --- |
| **Blood-native core** | Core SDK, examples and tests are written in Blood with no external language runtime; optional native providers isolate a small C ABI shim. Typed `@derive(bdiscord.Command)` slash commands, context menus, autocomplete, Components V2, modals, interaction collectors, checks, middleware and cooldowns are built in. |
| **Discord APIs and deployment** | REST and Gateway clients cover identify/resume, heartbeats, reconnect classification, rate-limit handling, structured API errors, cursor pagination, gateway caching, guild management, AutoModeration and moderation helpers. Command deployment defaults to read-only planning and requires explicit opt-in for writes, pruning or bulk replacement. |
| **Offline-first development** | `try`, `inspect` and `doctor` run commands and component interactions, print schemas and deployment plans, and validate configuration without credentials. Deterministic tests, terminal sanitization and credential-key redaction support a fast edit/test loop. |
| **Bounded runtime** | Bounded workers, queues, caches, collectors, state and deferred plans; in-memory `StateStore` plus file and checksummed journal persistence; declarative scheduled tasks; structured logging; diagnostics and benchmarks; cooperative shutdown. |
| **Optional voice and music** | Separate `bdiscord_voice` and provider packages add connection lifecycle, DAVE encryption, Opus audio, local FFmpeg decoding, bounded playback, queues, policy checks, multi-guild runtime and interactive Components V2 panels. Ordinary bots need none of these dependencies. |

## Voice & Audio

The optional `bdiscord_voice` package adds voice connection lifecycle, transport, media encryption, bounded audio playback and a music layer. It is pure Blood for connection/queue/player logic and needs no native codec or FFI; official native libraries are isolated behind separate optional provider packages:

- **`bdiscord_voice_dave`** loads official `discord/libdave` v1.3.0 through a small C ABI shim with SHA-256 integrity and protocol checks. It implements DAVE protocol 1 negotiation, MLS group/key ratchet handling, gateway opcodes and official frame encryption/decryption, failing closed when the library is missing or incompatible.
- **`bdiscord_voice_opus`** loads official Xiph.Org libopus 1.6.1 through an isolated shim for Opus encoding, decoding and volume conversion, with explicit bounded codec contexts and cleanup.
- **`bdiscord_voice_ffmpeg`** is an optional local CLI bridge for converting authorized local files. It uses a local-path protocol whitelist, bounded output and timeout, and fails closed when FFmpeg is missing or returns an error.

<p align="center">
  <a href="docs/assets/readme/voice-architecture.png"><img src="docs/assets/readme/voice-architecture.png" width="820" alt="Architecture diagram showing the Blood-native core SDK, the optional pure-Blood voice and music package, and isolated optional provider packages for libopus, libdave and FFmpeg."></a>
</p>

<p align="center"><sub>Optional voice, audio and music packages build on the core SDK; native libraries remain isolated in provider packages.</sub></p>

### What the stack provides

- **Connection lifecycle:** per-guild `VoiceManager` sessions with join, move, leave, disconnect, cancel and shutdown; Gateway bridge; voice WebSocket/UDP handshake; IP discovery; select protocol; heartbeats/ACK; bounded reconnect/backoff; resume preserving UDP/select-protocol state; cleanup and redacted diagnostics.
- **Encrypted media path:** DAVE readiness separated from transport/audio readiness; `aead_aes256_gcm_rtpsize` and `aead_xchacha20_poly1305_rtpsize` RTP media transport; opt-in, fail-closed transmission and key/state cleanup on leave or failure.
- **Playback and queues:** bounded `AudioPlayer`/`StreamingAudioPlayer` with PCM, WAV, Ogg Opus, Opus-frame and synthetic sources; volume, pause/resume, seek, stop/cancel, scheduling/drift/underrun/overrun metrics; bounded `MusicQueue` (current, upcoming, history, stable `t-<n>` IDs, pagination, shuffle/repeat), `MusicPlayer`, `PlayerManager`, `MusicPolicy` and `MusicRuntime`.
- **Interactive music bot:** `examples/music-bot` declares 17 derived commands and a Components V2 control panel with generation-safe custom IDs, requester/DJ/moderator policy, cooldowns, destructive confirmation and refresh throttling. `examples/music-bot-production` composes official providers, periodic pumping and graceful shutdown.
- **Multi-guild architecture:** per-guild sessions and players live behind shared managers with isolated queues/state, bounded provider-aware capacity and generation-checked controls. Panel custom IDs are routing data only; authorization is re-checked server-side.

A small queue example (requires the optional `bdiscord_voice` dependency; no native provider is needed for queue operations):

```blood
fn queue_demo() -> u8 {
    let queue = bdiscord_voice.MusicQueue.new(100u64, 25u64)
    let base = bdiscord_voice.MusicTrack.synthetic("demo", 240000u64, 440u32, 6000i16)
    let track = base.with_metadata("Offline Synth", "1000", 5000u64, true)
    let .Ok(added) = queue.enqueue(track) else { return 1u8 }
    let page = queue.pagination(0u64, 25u64)
    // added.id == "t-1"; current, upcoming and history remain bounded.
    let _ = added.id
    let _ = page
    0u8
}
```

### Music commands

The offline music-bot example implements the full command set; the core controls are:

| Command | Purpose | Policy / notes |
| --- | --- | --- |
| `/join [channel]` | Join your current or a selected voice channel. | CONNECT/SPEAK and voice membership checks. |
| `/play <query>` | Queue a track from the configured catalog. | Catalog key or title; per-user queue limit. |
| `/pause` | Pause the current track. | Requester, moderator or DJ. |
| `/resume` | Resume paused playback. | Requester, moderator or DJ. |
| `/skip` | Skip to the next queued track. | Requester, moderator or DJ. |
| `/stop` | Stop playback and clear the queue. | Requester, moderator or DJ. |
| `/queue [page] [limit]` | Show a page of the queue. | Page 1–1000, limit 1–25; same voice channel. |
| `/nowplaying` | Show the current track and playback state. | Same voice channel. |
| `/volume <level>` | Set playback volume (0–200%). | Moderator/DJ; the production example applies a 50% ceiling. |
| `/panel` | Open the Components V2 control panel. | Buttons: Pause/Resume, Skip, Stop, Shuffle, Repeat, Previous, Refresh. |

The example also includes `/leave`, `/shuffle`, `/repeat`, `/remove`, `/move`, `/clear` and `/seek`. See [docs/MUSIC.md](docs/MUSIC.md#supported-music-commands) and [examples/music-bot/README.md](examples/music-bot/README.md) for the complete command, option, queue and policy reference.

### Voice and audio status

| Status | Scope |
| --- | --- |
| **Implemented** | Voice lifecycle and transport, DAVE provider integration and frame encryption, Opus/FFmpeg provider packages, media transport, bounded audio playback, music queue/player/policy/runtime, 17-command example and Components V2 panel. |
| **Offline-tested** | Windows x86-64 under Blood 0.0.29: voice 115/115 tests, music-bot-core 10/10, music-bot 7/7, production 27 pure + 1 native, all 20 music simulator scenarios true, fresh isolated voice/Opus/DAVE/FFmpeg consumers, and 87 benchmarks including 30 voice/DAVE/audio/music. |
| **Historical live evidence** | M7-B minimal live verification (Blood 0.0.26): DAVE protocol 1 handshake, encrypted generated-tone playback confirmed audible by the operator, clean bounded shutdown and guarded cleanup. M7-C Phase C short encrypted playback smoke (Blood 0.0.28): DAVE protocol 1, `aead_aes256_gcm_rtpsize`, audible synthetic Demo Tone, 938 equal frames played/encrypted/sent and clean bounded shutdown. **No live Discord operation was performed under Blood 0.0.29.** |
| **Unverified / not implemented** | Broader live slash/panel controls, live reconnect/RESUME, second-participant/authorization cases, moderator/DJ roles, multi-guild live playback and extended live playback; audio receive/recording; streaming-service or external URL playback; Linux and macOS. Blood TLS/crypto remain unaudited, and no independent security audit or production certification is claimed. |

## Offline development

The offline simulator dispatches commands, buttons, selects and modals against deterministic stubs without a token, network call or Gateway connection. `inspect` prints registered routes and a read-only command deployment plan; `doctor` validates configuration and reports missing environment variables without exposing credentials.

```text
$ blood run -- try ping
status=ok kind=slash name=ping reply_kind=4
reply={"content":"Pong!","allowed_mentions":{"parse":[]}}

$ blood run -- inspect
routes:
/ping - Reply with Pong.
components:
  (none)
plan: create=1 update=0 unchanged=0 delete=0 collisions=0

$ blood run -- doctor
config: ok
token: DISCORD_BOT_TOKEN (missing)
application id: DISCORD_APPLICATION_ID (missing)
guild id: DISCORD_GUILD_ID (missing)
intents: 1
shards: 0/1
routes: 1 commands, 0 components, 0 collectors, 0 tasks
```

The same workflow works across the repository examples:

```sh
blood run examples/m52-panel -- try panel --json
blood run examples/m52-workflow -- try feedback --json
blood run examples/music-bot
```

`blood run examples/music-bot` exercises join, playback, queue paging, pause/resume, volume, repeat, shuffle, seek, move, remove, skip, panel controls, throttling, stale-generation rejection, clear, leave and cleanup in one offline run. The `bdiscord` CLI also exposes `try`, `inspect` and `doctor`.

## API reference

Start with the [API Reference](docs/API.md) for the complete public API and [Quickstart](docs/QUICKSTART.md) for feature walkthroughs. Common entry points:

| Area | Entry points | More |
| --- | --- | --- |
| Client and runtime | `bdiscord.Client`, `ClientConfig`, `Client.start`, `RunControl`, `StateStore`, `StateBackend`, `TaskSpec` | [API](docs/API.md) · [Architecture](docs/ARCHITECTURE.md) |
| Commands and interactions | `@derive(bdiscord.Command)`, `command_decl`, `SlashBuilder`, `CommandModule`, `PanelBuilder`, `ModalBuilder`, `ComponentRoute` | [Command declarations](docs/M5.2-COMMAND-DECLARATIONS.md) · [Quickstart](docs/QUICKSTART.md) |
| REST, Gateway and models | `Rest`, `GatewayTransport`, intents/events/cache, `ApiError`, cursor pagination, guild and moderation helpers | [Endpoint coverage](docs/ENDPOINT-COVERAGE.md) · [Gateway coverage](docs/GATEWAY-EVENT-COVERAGE.md) |
| Voice, audio and music | `bdiscord_voice.VoiceManager`, `AudioPlayer`, `MusicQueue`, `MusicPlayer`, `MusicPolicy`, `MusicRuntime` | [Voice](docs/VOICE.md) · [Music](docs/MUSIC.md) |

## CLI

The `bdiscord` CLI is built from the repository workspace, not from the library package. From the repository root:

```sh
blood build --dev apps/bdiscord-cli -o bdiscord
./bdiscord --version
./bdiscord --help
```

On Windows, run `.\bdiscord.exe`. The CLI reports `bdiscord 0.17.0` and provides REST management commands for bot identity, guilds, channels, messages, roles, members, moderation and generic `call`, plus `register-commands` and Gateway `listen`. It is not required to use the SDK. Build notes and historical CLI behavior are in [docs/INSTALL.md](docs/INSTALL.md#cli).

## Documentation

| Topic | Guides |
| --- | --- |
| **Getting started** | [Installation](docs/INSTALL.md) · [Quickstart](docs/QUICKSTART.md) · [v0.17.0-preview release notes](docs/release-notes-0.17.0-preview.md) · [Changelog](CHANGELOG.md) |
| **API and architecture** | [API Reference](docs/API.md) · [Architecture](docs/ARCHITECTURE.md) · [Endpoint coverage](docs/ENDPOINT-COVERAGE.md) · [Gateway event coverage](docs/GATEWAY-EVENT-COVERAGE.md) |
| **Commands and interactions** | [Command declarations](docs/M5.2-COMMAND-DECLARATIONS.md) · [Studio guide](docs/STUDIO.md) · [Workshop guide](docs/WORKSHOP.md) · [Quickstart](docs/QUICKSTART.md) |
| **Voice and audio** | [Voice guide](docs/VOICE.md) · [Music guide](docs/MUSIC.md) · [Offline music bot](examples/music-bot/README.md) · [Production composition](examples/music-bot-production/README.md) |
| **CLI and tooling** | [CLI build and usage](docs/INSTALL.md#cli) · [Commands tour](examples/commands-tour/README.md) · [DX tour](examples/dx-tour/README.md) · [Feature tour](examples/feature-tour/README.md) · [Management tour](examples/management-tour/README.md) |
| **Testing and performance** | [Testing record](docs/TESTING.md) · [Performance and benchmarks](docs/PERFORMANCE.md) · [Live verification](docs/LIVE-VERIFICATION.md) |
| **Security and compatibility** | [Security policy](SECURITY.md) · [Threat model](docs/THREAT-MODEL.md) · [Compatibility](docs/COMPATIBILITY.md) · [Platform support](docs/PLATFORM-SUPPORT.md) · [Migration guide](docs/MIGRATION.md) · [Blood 0.0.29 migration](docs/MIGRATION-0.0.29.md) |
| **Contribution and maintenance** | [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [License](LICENSE) · [Roadmap](docs/ROADMAP.md) · [Historical records](docs/history/README.md) |

## Performance and verification

Verified offline on Windows x86-64 with Blood 0.0.29 for `v0.17.0-preview`:

| Check | Result |
| --- | --- |
| Automated tests | **942 passing** (920 pure/offline + 22 strict native) |
| Benchmarks | **87** preserved (57 core + 30 voice/DAVE/audio/music) |
| Standalone bot tests | **76/76** standalone bot tests in an isolated copy (source not included in the public release) |
| Compiler and platform | **Blood 0.0.29**, **Windows x86-64** |
| Workspace checks | `blood check` ok, `blood lint` **0 findings** across 36 packages |

<details>
<summary>Verification methodology and evidence</summary>

- The 942 distinct executions are 910 main pure/offline tests plus 10 explicit `examples/music-bot-core` pure tests (920 pure/offline) and 22 strict native tests. The multi-target pure selector reports 910/910 because it omits the dependency-package tests, which were run explicitly.
- Benchmarks are offline benchmarks run with `--samples 5 --min-ms 50 --json`; raw results are recorded in [docs/TESTING.md](docs/TESTING.md) and [docs/PERFORMANCE.md](docs/PERFORMANCE.md). They are synthetic/offline measurements, not live Discord network performance, and host variance applies. No broad speed improvement or 500 ms p95 target is claimed as achieved.
- Fresh isolated consumers for core, voice, Opus, DAVE and FFmpeg passed lock/check/lint/test/build (1/1 each where applicable). The 76-test standalone bot passed in an isolated copy; its source is not part of the public release.
- The 1800-second production-config soak is historical Blood 0.0.28 evidence (`ok=true`, 0 underruns; synthetic in-process codec/sink). No live Discord operation was performed under Blood 0.0.29; historical live evidence is the M7-B minimal check (Blood 0.0.26) and the M7-C Phase C short encrypted playback smoke (Blood 0.0.28).
- Hosted GitHub Actions checks are currently unavailable for this repository because of an existing billing restriction. The verified results above are local Windows x86-64 results; Linux and macOS verification procedures are documented in [docs/PLATFORM-SUPPORT.md](docs/PLATFORM-SUPPORT.md).
- Full scope, per-package counts, command outputs and known limitations are recorded in [docs/TESTING.md](docs/TESTING.md), [docs/PERFORMANCE.md](docs/PERFORMANCE.md), [docs/release-notes-0.17.0-preview.md](docs/release-notes-0.17.0-preview.md), [docs/VOICE.md](docs/VOICE.md) and [docs/MUSIC.md](docs/MUSIC.md).

</details>

## Compatibility and roadmap

| Item | Status |
| --- | --- |
| **Blood compiler** | Blood **0.0.29** is required for `v0.17.0-preview`. The previous `v0.16.0-preview` release remains on Blood 0.0.26. |
| **Windows x86-64** | Offline verified under Blood 0.0.29 (942 tests, 87 benchmarks, 0 lint findings, 76/76 standalone bot tests). Historical live evidence is limited to the checks described above. |
| **Linux x86-64** | Not verified for `v0.17.0-preview`; the reproducible procedure is in [docs/PLATFORM-SUPPORT.md](docs/PLATFORM-SUPPORT.md). No support claim is made. |
| **macOS x86-64 / arm64** | Not verified; no support claim is made. |
| **Other architectures** | Not verified; not claimed. |
| **Optional native dependencies** | Official `discord/libdave` v1.3.0, Xiph.Org libopus 1.6.1 and a user-installed FFmpeg CLI are needed only by the optional provider packages. Core `bdiscord` and pure `bdiscord_voice` require no native library or FFI. |
| **TLS provider** | Blood 0.0.29 requires an explicit `tls.Tls` provider: pure-Blood `tls.Unaudited` is used in examples/CLI, with optional `tls.awslc`/`crypto.awslc`. Blood TLS/crypto remain unaudited. |
| **Known limitations** | No audio receive/recording; no streaming-service or external URL playback; broader live voice/panel controls, live reconnect/RESUME, multi-guild live playback and Linux/macOS remain unverified; shard coordination is single-process; shutdown is cooperative; `v0.17.0-preview` remains a pre-release. |

`v0.17.0-preview` is a published pre-release; `v0.16.0-preview` remains the previous pre-release on Blood 0.0.26. Future work is tracked in [docs/ROADMAP.md](docs/ROADMAP.md); roadmap items do not imply release dates or commitments. The next validation steps are broader authorized live voice/control coverage and Linux/macOS verification.

## Contributing and community

Contributions are welcome: bug fixes with regression tests, documentation improvements, examples and platform verification. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and report reproducible bugs or feature requests through the issue tracker. For security issues, follow [SECURITY.md](SECURITY.md) and do not post tokens, private IDs, personal paths or exploit details publicly.

- [Issues](https://github.com/ayoubboto/discord-blood/issues) · [Pull requests](https://github.com/ayoubboto/discord-blood/pulls)
- [Contributing guidelines](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security policy](SECURITY.md) · [License (MIT)](LICENSE)

Discord Blood is an independent open-source project and is not affiliated with or endorsed by Discord Inc.
