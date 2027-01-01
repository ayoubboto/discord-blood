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
  <a href="docs/release-notes-0.18.0-preview.md"><img src="docs/assets/badges/version-v0.18.0-preview.svg" alt="Version v0.18.0-preview"></a>
  <a href="docs/TESTING.md"><img src="docs/assets/badges/offline-tests-933.svg" alt="933 of 933 pure/offline tests passing; 955/955 unique tests passed including 22 strict native for v0.18.0-preview"></a>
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
> **v0.18.0-preview published pre-release:** `v0.18.0-preview` is published as the current GitHub pre-release on **Blood 0.0.30**. The previous published `v0.17.0-preview` remains on Blood 0.0.29; its published-tag instructions, release notes and historical live evidence remain accurate and are preserved. See [docs/MIGRATION-0.0.30.md](docs/MIGRATION-0.0.30.md).

> [!NOTE]
> **Preview release:** `v0.18.0-preview` requires **Blood 0.0.30** and is verified offline on Windows x86-64: **955/955 unique tests passing** (**933/933 pure/offline** + **22/22 strict native**). Strict native tests used verified official libdave 1.3.0 and libopus 1.6.1 in an isolated environment (not committed or bundled) with FFmpeg 9.0.1. No live Discord operation has been performed under Blood 0.0.29 or Blood 0.0.30. See [Performance and verification](#performance-and-verification) and the [release notes](docs/release-notes-0.18.0-preview.md).

> [!NOTE]
> **Unreleased `v0.19.0-preview` development (PRs #38–#47, reviewed and reconciled):** no merge, tag or publication yet. Source inventory is **1011 unique tests = 989 pure/offline + 22 strict native**; the final local-receipt deadline correction passed focused `v019` regression **56/56** with **38-package** `blood check` ok and `blood lint` 0 findings (the prior consolidated pure/offline lane executed **986/986 passed** before the added regressions). The 22 strict native tests remain in source but were **not rerun** in this correction batch, so no "1011 passing" claim is made. This is separate from the published `v0.18.0-preview` evidence below; no live Discord operation was performed.

Discord Blood is a Blood-native SDK and CLI for building Discord bots and tools. It is designed for Blood developers who want typed APIs, deterministic offline testing and an offline-first workflow, with optional native-backed voice and audio when needed. The core SDK provides REST and Gateway clients, typed slash commands, Components V2, modals, interaction collectors, permission checks, bounded state, scheduled tasks, structured logging, diagnostics and moderation helpers. Ordinary bots need no voice stack: encrypted voice, Opus audio, FFmpeg conversion and music controls live in optional packages that isolate native providers.

## Quick start

### 1. Install Blood 0.0.30

Install [Blood 0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30) for your platform and confirm `blood --version` reports `0.0.30`. You also need Git and a native linker toolchain (MSVC on Windows, Clang/lld on Linux). Windows builds may need the Microsoft Visual C++ Redistributable 2015–2022 (x64).

### 2. Create a project

```sh
blood new mybot
cd mybot
```

### 3. Add Discord Blood from the published tag

Replace `package.blood` with this complete manifest. It pins the published `v0.18.0-preview` tag and declares the `source:` and explicit `tls` grants required for Blood 0.0.30.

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
                tag: "v0.18.0-preview"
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
- `docs/INSTALL.md` documents the optional voice/audio/music manifests, provider dependencies and the historical `v0.16.0-preview` (Blood 0.0.26) and `v0.17.0-preview` (Blood 0.0.29) install paths.

</details>

## Installation

The manifest above is a complete core-only install: `blood pkg lock` resolves 6 verified dependencies, and `blood check`/`blood build` require no native voice library or FFI. The published `v0.18.0-preview` release targets Blood 0.0.30; do not use `v0.17.0-preview` or older tags with Blood 0.0.30.

Voice and audio packages (`bdiscord_voice`, `bdiscord_voice_opus`, `bdiscord_voice_dave`, `bdiscord_voice_ffmpeg`) are optional additions pinned to the same `v0.18.0-preview` tag. Release-facing SDK packages, CLI, showcase, core/voice benchmark packages, optional voice/audio/music packages and applicable release-facing examples (`examples/music-bot*`, `examples/voice-*`) use version `0.18.0`; independent helper/demo/benchmark manifests (`apps/bdiscord-bench-effect`, `apps/bdiscord-bench-scheduler`, `examples/commands-tour`, `examples/dx-tour`, `examples/feature-tour`, `examples/management-tour`, `examples/minimal-bot`, `examples/m52-*`) retain their existing `0.1.0` versions. See [docs/INSTALL.md](docs/INSTALL.md) for optional manifests, provider setup, upgrades, CLI build instructions and historical release paths.

## What's new in v0.18.0-preview

- **Blood 0.0.30 compatibility:** official lockfile packages, CI pins, production preflight and docs require Blood 0.0.30; stricter ownership/borrowing rules required no SDK source changes. See [docs/MIGRATION-0.0.30.md](docs/MIGRATION-0.0.30.md).
- **Typed `Mentionable` options:** `Mentionable` derives to Discord `MENTIONABLE`, decodes the id and optional resolved user/role snapshots, and works through registration and the offline simulator.
- **Named permissions:** command attributes accept comma-separated names such as `@bdiscord.Command(permissions: "manage_messages, ban_members")`; `command_permission_mask` exposes the same validation at runtime.
- **Fluent command policies:** `CommandPolicy.new().cooldown(...).check(...).middleware(...).ack(...).defer_ephemeral()` composes immutable policies while existing struct literals keep working.
- **Generated command help:** `Client.command_help(name)`, `Client.command_help_json(name)` and `Client.help_json()` render descriptions, usage, constraints, permissions and cooldowns; see [docs/COMMAND-HELP.md](docs/COMMAND-HELP.md).
- **Derived autocomplete:** `command_decl_autocomplete<T>` / `command_decl_autocomplete_policy<T>` pair a derived command with a typed autocomplete callback and focused-option helpers while preserving manual routes.
- **Fluent component policies:** `ComponentPolicy` composes ownership, permissions, checks, guards, middleware, cooldown, acknowledgement and private deferred behavior; apply it with `ComponentRoute.with_policy`.
- **`bdiscord new`:** scaffolds a minimal Blood 0.0.30 `/ping` project offline with dry-run, tag validation and staged atomic writes.
- **Improved simulator diagnostics:** `try` and script reports now classify failures with `status`, `error_kind`, `error_field`, `retry_ms` and actionable `suggestion` hints; see [docs/SIMULATOR.md](docs/SIMULATOR.md).
- **Consumer-defined command deployment and safe diff:** `bdiscord deploy` previews by default, accepts `--commands`/`--commands-file` exported from your own bot, and requires explicit `--apply`, `--mode`, `--prune` or `--bulk-replace` for writes; see [docs/DEPLOY-CLI.md](docs/DEPLOY-CLI.md).

Practical examples:

```blood
/// Assign a role or member.
@derive(bdiscord.Command)
@bdiscord.Command(name: "assign", permissions: "manage_roles")
pub struct Assign {
    /// Member or role to assign.
    pub target: bdiscord.Mentionable,
}
```

```blood
let policy = bdiscord.CommandPolicy.new()
    .cooldown(1000u64, "user")
    .check(bdiscord.Check.guild_only())
    .defer_ephemeral()
bot.command_decl_policy<Assign>(policy, assign)

// Pair the derived command with typed autocomplete.
bot.command_decl_autocomplete<Search>(search, search_autocomplete)

// Generate help from the registered schema and policy.
let help_text = bot.command_help("/assign")
let all_help_json = bot.help_json()
```

```blood
let route = bdiscord.ComponentRoute.new("button", "assign:{owner}:{id}", assign_button)
let .Ok(route) = route.with_policy(
    bdiscord.ComponentPolicy.new()
        .owner_param("owner")
        .require_permission(bdiscord.PERM_MANAGE_ROLES)
        .defer_ephemeral(),
) else { return }
let _ = bot.component_route(route)
```

```sh
./bdiscord new mybot --dry-run
./bdiscord deploy --commands-file commands.json --json                  # read-only preview
./bdiscord deploy --commands-file commands.json --apply --mode create-only --json
```

**Migrating from `v0.17.0-preview`:** install Blood 0.0.30, update `package.lock` with `blood pkg update` and `blood pkg lock`, update the Discord Blood dependency tag to `v0.18.0-preview`, then run `blood check`, `blood lint` and `blood test --engine native --skip-tag native`. The SDK API is additive and source-compatible; the `bdiscord new` default tag changes to `v0.18.0-preview`, and Blood 0.0.30's stricter ownership/borrowing checks may require fixes in your own code. See [docs/MIGRATION.md](docs/MIGRATION.md) and [docs/release-notes-0.18.0-preview.md](docs/release-notes-0.18.0-preview.md).

## Examples

Two offline previews from the repository, followed by example projects grouped by experience level.

### Offline simulator

<p align="center">
  <a href="docs/assets/readme/offline-simulator.png"><img src="docs/assets/readme/offline-simulator.png" width="820" alt="Offline simulator terminal preview showing try ping returning Pong!, inspect listing /ping, and doctor reporting config ok with missing credentials."></a>
</p>

<p align="center"><sub>Real offline output from the Quick Start project — no token, network request or Gateway connection.</sub></p>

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
| **Offline-tested** | Published `v0.18.0-preview` evidence: Windows x86-64 under Blood 0.0.30 **955/955 unique tests passed** (933 pure/offline + 22 strict native), including voice 115/115, music-bot-core 10/10, music-bot 7/7, production 27 pure + 1 native; optional Opus/DAVE/FFmpeg consumers passed; production preflight 11/11 positive with verified official libdave 1.3.0 and libopus 1.6.1 in an isolated environment; all 20 music simulator scenarios true; 87/87 benchmark availability verified. The unreleased v0.19 correction batch did not rerun voice/native/consumer lanes. |
| **Historical live evidence** | M7-B minimal live verification (Blood 0.0.26): DAVE protocol 1 handshake, encrypted generated-tone playback confirmed audible by the operator, clean bounded shutdown and guarded cleanup. M7-C Phase C short encrypted playback smoke (Blood 0.0.28): DAVE protocol 1, `aead_aes256_gcm_rtpsize`, audible synthetic Demo Tone, 938 equal frames played/encrypted/sent and clean bounded shutdown. **No live Discord operation was performed under Blood 0.0.29 or Blood 0.0.30.** |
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
| Commands and interactions | `@derive(bdiscord.Command)`, `Mentionable`, named `permissions`, `CommandPolicy`, `ComponentPolicy`, `command_decl_autocomplete`, `command_help`, `ComponentRoute` | [Command declarations](docs/M5.2-COMMAND-DECLARATIONS.md) · [Command help](docs/COMMAND-HELP.md) · [Quickstart](docs/QUICKSTART.md) |
| REST, Gateway and models | `Rest`, `GatewayTransport`, intents/events/cache, `ApiError`, cursor pagination, guild and moderation helpers | [Endpoint coverage](docs/ENDPOINT-COVERAGE.md) · [Gateway coverage](docs/GATEWAY-EVENT-COVERAGE.md) |
| Voice, audio and music | `bdiscord_voice.VoiceManager`, `AudioPlayer`, `MusicQueue`, `MusicPlayer`, `MusicPolicy`, `MusicRuntime` | [Voice](docs/VOICE.md) · [Music](docs/MUSIC.md) |
| CLI and offline workflow | `bdiscord new`, `bdiscord deploy`, `bdiscord try`, `bdiscord inspect`, `bdiscord doctor` | [Simulator](docs/SIMULATOR.md) · [Deploy CLI](docs/DEPLOY-CLI.md) |

## CLI

The `bdiscord` CLI is built from the repository workspace, not from the library package. From the repository root:

```sh
blood build --dev apps/bdiscord-cli -o bdiscord
./bdiscord --version
./bdiscord --help
```

On Windows, run `.\bdiscord.exe`. The CLI reports `bdiscord 0.18.0` and provides REST management commands for bot identity, guilds, channels, messages, roles, members, moderation and generic `call`, plus offline `new`, `deploy`, `try`, `inspect` and `doctor`, `register-commands` and Gateway `listen`. It is not required to use the SDK. Build notes and historical CLI behavior are in [docs/INSTALL.md](docs/INSTALL.md#cli).

## Documentation

| Topic | Guides |
| --- | --- |
| **Getting started** | [Installation](docs/INSTALL.md) · [Quickstart](docs/QUICKSTART.md) · [v0.18.0-preview release notes](docs/release-notes-0.18.0-preview.md) · [Changelog](CHANGELOG.md) |
| **API and architecture** | [API Reference](docs/API.md) · [Architecture](docs/ARCHITECTURE.md) · [Endpoint coverage](docs/ENDPOINT-COVERAGE.md) · [Gateway event coverage](docs/GATEWAY-EVENT-COVERAGE.md) |
| **Commands and interactions** | [Command declarations](docs/M5.2-COMMAND-DECLARATIONS.md) · [Command help](docs/COMMAND-HELP.md) · [Simulator diagnostics](docs/SIMULATOR.md) · [Studio guide](docs/STUDIO.md) · [Workshop guide](docs/WORKSHOP.md) · [Quickstart](docs/QUICKSTART.md) |
| **Voice and audio** | [Voice guide](docs/VOICE.md) · [Music guide](docs/MUSIC.md) · [Offline music bot](examples/music-bot/README.md) · [Production composition](examples/music-bot-production/README.md) |
| **CLI and tooling** | [CLI build and usage](docs/INSTALL.md#cli) · [Deploy CLI](docs/DEPLOY-CLI.md) · [Commands tour](examples/commands-tour/README.md) · [DX tour](examples/dx-tour/README.md) · [Feature tour](examples/feature-tour/README.md) · [Management tour](examples/management-tour/README.md) |
| **Testing and performance** | [Testing record](docs/TESTING.md) · [Performance and benchmarks](docs/PERFORMANCE.md) · [Live verification](docs/LIVE-VERIFICATION.md) |
| **Security and compatibility** | [Security policy](SECURITY.md) · [Threat model](docs/THREAT-MODEL.md) · [Compatibility](docs/COMPATIBILITY.md) · [Platform support](docs/PLATFORM-SUPPORT.md) · [Migration guide](docs/MIGRATION.md) · [Blood 0.0.30 migration](docs/MIGRATION-0.0.30.md) |
| **Contribution and maintenance** | [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [License](LICENSE) · [Roadmap](docs/ROADMAP.md) · [Historical records](docs/history/README.md) |

## Performance and verification

### Unreleased `v0.19.0-preview` development batch (PRs #38–#47)

| Check | Result |
| --- | --- |
| Workspace checks | `blood check` ok and `blood lint` **0 findings** across **38 packages** on the local consolidated integration candidate |
| Executed offline lane | Prior consolidated pure/offline lane **986/986 passed**; final local-receipt deadline correction focused `v019` regression **56/56 passed** |
| Source inventory | **1011 unique tests = 989 pure/offline + 22 strict native** (recalculated from source selectors; includes review regressions for #38–#47, legacy manual `Command` trait compatibility, local-receipt deadline regressions and companion batch tests) |
| Strict native / benchmarks / soak / live | 22 strict native tests preserved in source but **not rerun** for this correction batch; no benchmark campaign or soak; no live Discord/OAuth2/endpoint-registration operation; no claim of 1011 passing |
| Scope | HTTP interactions and signed Webhook Events (bounded replay/delivery dedupe and retry semantics, local-receipt bounded pending waiting or explicit failure without 202 acknowledgements), OAuth2 framework with callback validation and `/oauth2/@me` endpoints, widget PNG/invite CSV/role connections, scoped autocomplete metadata/validation, bounded pagination collectors with hard limits and timestamp-tie handling, hardened structured error diagnostics, scoped Gateway cache corrections |

Published `v0.18.0-preview` evidence below remains separate and unchanged. Verified offline on Windows x86-64 with Blood 0.0.30 for the published `v0.18.0-preview` pre-release:

| Check | Result |
| --- | --- |
| Automated tests | **955/955 unique tests passing**: **933/933 pure/offline** + **22/22 strict native** |
| Native providers | **22/22 strict native tests passed** with verified official libdave 1.3.0 (`1764d01a...`) and libopus 1.6.1 (`00fdbcf1...`) in an isolated environment plus FFmpeg 9.0.1; Opus/DAVE/FFmpeg consumers passed with active resources 0; production preflight **11/11** positive |
| New regression tests | **23** new pure/offline tests over the 932-test `v0.17.0-preview` baseline; **0** baseline tests removed |
| Benchmarks | **87/87 available** (`ok=true`; 57 core + 30 voice/DAVE/audio/music; single-sample availability run, not a performance campaign) |
| Standalone bot tests | **76/76** standalone bot tests in an isolated temp copy (private source not included in the public release) |
| Compiler and platform | **Blood 0.0.30**, **Windows x86-64** |
| Workspace checks | `blood check` ok, `blood lint` **0 findings** across 36 packages |

<details>
<summary>Verification methodology and test-count reconciliation</summary>

- **Current inventory:** **955/955 unique workspace tests passed** = **933/933 pure/offline** + **22/22 strict native** (`apps/bdiscord` **755/755**, `apps/bdiscord-voice` **115/115**, `apps/hello` **17/17**, production example **27 pure + 1 strict native**, `examples/music-bot` **7/7**, `examples/music-bot-core` **10/10**, plus `apps/bdiscord-voice-interop` pure **1/1** and `examples/m52-help` **1/1**). The final corrected release passed all 955 unique tests offline under Blood 0.0.30, including strict native tests with recovered, hash-verified official libdave 1.3.0 and libopus 1.6.1 plus FFmpeg 9.0.1 in an isolated temporary environment; provider binaries remain ignored local dependencies and are not committed or bundled.
- **Historical correction:** `v0.17.0-preview` contained **932 unique tests** (**910 pure/offline** + **22 strict native**). Historical reporting counted **942 executions** because CI ran the 10 `examples/music-bot-core` tests a second time through a redundant explicit step; those tests were already part of the 910-test main pure/offline lane. The published release record is preserved, but subsequent current-facing documentation reports unique tests and CI now runs each test once without removing coverage.
- **Benchmarks:** the 87 benchmark cases were verified for availability with `--samples 1 --min-ms 1 --json` (`ok=true`). This is not a comparative performance measurement; historical full benchmark baselines remain in [docs/PERFORMANCE.md](docs/PERFORMANCE.md).
- **Fresh isolated consumers:** a core consumer and scaffolded project install/check/build/run path passed against a local snapshot; fresh optional Opus, DAVE and FFmpeg consumers passed lock/check/lint/test (1/1 each)/build/run with verified providers and active resources 0. The private 76-test standalone bot passed in an isolated temp copy; its source is not part of the public release.
- **Historical live evidence:** the 1800-second production-config soak remains Blood 0.0.28 evidence (`ok=true`, 0 underruns; synthetic in-process codec/sink). No live Discord operation was performed under Blood 0.0.29 or Blood 0.0.30; historical live evidence is the M7-B minimal check (Blood 0.0.26) and the M7-C Phase C short encrypted playback smoke (Blood 0.0.28).
- **Hosting:** hosted GitHub Actions remains unavailable for this repository because of an existing billing restriction. The results above are local Windows x86-64 results; Linux and macOS verification procedures are documented in [docs/PLATFORM-SUPPORT.md](docs/PLATFORM-SUPPORT.md).
- Full scope, per-package counts, command outputs and known limitations are recorded in [docs/TESTING.md](docs/TESTING.md), [docs/PERFORMANCE.md](docs/PERFORMANCE.md), [docs/release-notes-0.18.0-preview.md](docs/release-notes-0.18.0-preview.md), [docs/VOICE.md](docs/VOICE.md) and [docs/MUSIC.md](docs/MUSIC.md).

</details>

## Compatibility and roadmap

| Item | Status |
| --- | --- |
| **Blood compiler** | Blood **0.0.30** is required for `v0.18.0-preview`. The published `v0.17.0-preview` remains on Blood 0.0.29; `v0.16.0-preview` remains on Blood 0.0.26. |
| **Windows x86-64** | Offline verified under Blood 0.0.30 (**955/955 unique tests passing**, including 22/22 strict native; 87 benchmark availability, 0 lint findings, 76/76 standalone bot tests in an isolated copy). Historical live evidence is limited to the checks described above. |
| **Linux x86-64** | Not verified for `v0.18.0-preview`; the reproducible procedure is in [docs/PLATFORM-SUPPORT.md](docs/PLATFORM-SUPPORT.md). No support claim is made. |
| **macOS x86-64 / arm64** | Not verified; no support claim is made. |
| **Other architectures** | Not verified; not claimed. Non-Windows AArch64 requires Clang 18+ / Apple Clang 17+ with Blood 0.0.30. |
| **Optional native dependencies** | Official `discord/libdave` v1.3.0, Xiph.Org libopus 1.6.1 and a user-installed FFmpeg CLI are needed only by the optional provider packages. Core `bdiscord` and pure `bdiscord_voice` require no native library or FFI. |
| **TLS provider** | Blood 0.0.30 requires an explicit `tls.Tls` provider: pure-Blood `tls.Unaudited` is used in examples/CLI, with optional `tls.awslc`/`crypto.awslc`. Blood TLS/crypto remain unaudited. |
| **Known limitations** | No audio receive/recording; no streaming-service or external URL playback; broader live voice/panel controls, live reconnect/RESUME, multi-guild live playback and Linux/macOS remain unverified; shard coordination is single-process; shutdown is cooperative; `v0.18.0-preview` remains a pre-release. |

`v0.18.0-preview` is published as the current GitHub pre-release; `v0.17.0-preview` remains the previous published pre-release on Blood 0.0.29, and `v0.16.0-preview` remains an earlier pre-release on Blood 0.0.26. Future work is tracked in [docs/ROADMAP.md](docs/ROADMAP.md); roadmap items do not imply release dates or commitments. The next validation steps are broader authorized live voice/control coverage and Linux/macOS verification.

## Contributing and community

Contributions are welcome: bug fixes with regression tests, documentation improvements, examples and platform verification. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and report reproducible bugs or feature requests through the issue tracker. For security issues, follow [SECURITY.md](SECURITY.md) and do not post tokens, private IDs, personal paths or exploit details publicly.

- [Issues](https://github.com/ayoubboto/discord-blood/issues) · [Pull requests](https://github.com/ayoubboto/discord-blood/pulls)
- [Contributing guidelines](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security policy](SECURITY.md) · [License (MIT)](LICENSE)

Discord Blood is an independent open-source project and is not affiliated with or endorsed by Discord Inc.
