<p align="center">
  <img src="apps/bdiscord/assets/dblood.png" width="160" alt="Discord Blood logo">
</p>

<h1 align="center">Discord Blood</h1>

<p align="center">
  <strong>A Discord SDK and bot CLI written entirely in Blood.</strong><br>
  REST, Gateway, slash commands, components, modals, collectors, moderation and deterministic offline tests.
</p>

<p align="center">
  <a href="LICENSE"><img src="docs/assets/badges/license-mit.svg" alt="License: MIT"></a>
  <a href="https://github.com/anomalyco/blood/releases/tag/v0.0.28"><img src="docs/assets/badges/blood-0.0.28.svg" alt="Blood 0.0.28"></a>
  <a href="docs/release-notes-0.16.0-preview.md"><img src="docs/assets/badges/version-v0.16.0-preview.svg" alt="Version v0.16.0-preview"></a>
  <a href="docs/TESTING.md"><img src="docs/assets/badges/native-tests-736.svg" alt="736 native tests passing"></a>
  <a href="docs/PLATFORM-SUPPORT.md"><img src="docs/assets/badges/verified-windows-x86-64.svg" alt="Verified on Windows x86-64"></a>
</p>

<p align="center">
  <a href="docs/INSTALL.md">Install</a> ·
  <a href="docs/QUICKSTART.md">Quickstart</a> ·
  <a href="docs/API.md">API</a> ·
  <a href="docs/ARCHITECTURE.md">Architecture</a> ·
  <a href="docs/COMPATIBILITY.md">Compatibility</a> ·
  <a href="docs/TESTING.md">Testing</a> ·
  <a href="docs/history/README.md">History</a> ·
  <a href="SECURITY.md">Security</a> ·
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

> [!NOTE]
> **Unreleased development checkpoint (`develop/0.17.0` with locally integrated Blood 0.0.28 candidate, M7-C encrypted playback smoke test passed; broader M7-C controls prepared):** adds the optional `apps/bdiscord-voice/` package for voice connection lifecycle, transport/session management, an effectful command-to-manager runtime, bounded offline audio/media transport and streaming playback, and the M5 music queue/player/manager/policy/runtime; the optional `apps/bdiscord-voice-dave/` provider for official `discord/libdave` v1.3.0 (verified dynamic loading, DAVE opcodes 21-31, official frame crypto, offline MLS/frame interoperability); the optional `apps/bdiscord-voice-opus/` provider for official libopus 1.6.1; the optional `apps/bdiscord-voice-ffmpeg/` local-only CLI bridge; the reusable `examples/music-bot-core/` app/config, offline `examples/music-bot/` simulator/commands/panel with 17 derived/effectful commands, and the optional official-provider `examples/music-bot-production/` composition (real effectful dispatch, self-user resolution, periodic pumping, cooperative cancellation and graceful shutdown; demo `live` fails closed). M5.7/M6/M6.1 delivered automatic reconnect/session-replacement readiness restoration, bounded `pump_voice` recovery, generation-safe events, provider-aware capacity limits, drift/cadence soak instrumentation, the real libopus+libdave workload/scaling/capacity/stress runner, sanitized opt-in production diagnostics, cooperative signal shutdown, and the M7-A offline live-verification preparation (journaled guild command deployment with guarded cleanup, production safety guards, non-authenticated preflight and owner guide). **M7-B minimal live verification completed successfully at `ac2734b`:** on the owner's existing dedicated test server, the bot completed the DAVE handshake (`dave_required=true`, `dave_ready=true`, protocol 1), transmitted generated synthetic audio with encrypted media counters at 250/250 frames and the owner confirmed the tone was **audible**; shutdown was bounded and clean, and both CreateOnly deployment manifests were cleaned with guarded cleanup restoring the 14 pre-existing commands. **M7-C offline preparation** reconciles six review findings: bracketed IPv6 voice endpoints and destination-family UDP sockets; full-width DAVE version validation with distinct fail-closed stages; a shared bounded multi-guild WebSocket poll budget (4 sessions per pump, round-robin) with absolute cadence anchoring and bounded production catch-up; remembered recognized-participant seeding across DAVE recreation/reconnect while keeping authorization fail-closed and separate; portable manifest path tests with Windows backslash coverage gated to Windows; and three longer, quiet, distinct default synthetic fixtures (30 s/40 s/25 s at 440/330/550 Hz) for practical control testing. **Blood 0.0.28 migration (locally integrated fast-forward into `develop/0.17.0` from `migration/blood-0.0.28`; unpublished; rollback branch `rollback/develop-0.17.0-blood-0.0.26` preserves `f0b8d80`):** moves the workspace to verified Blood 0.0.28, updates official `.Blood` packages in `package.lock`, adds explicit `tls.Tls` capability/provider wiring (`tls.Unaudited` pure-Blood for CLI/examples/tests; optional official `tls.awslc`/`crypto.awslc` remain opt-in, not mandatory), updates root `Grant source:` entries, corrects standalone example manifests/docs and CI inventory, adds TLS provider/localhost-HTTPS regressions (5 total in the TLS suite) and deferred-component panel regressions, propagates validated production player config with controlled 30% default and 50% runtime ceiling, and updates preflight/CI/docs. Current offline verification: main pure/offline lane **908/908** plus explicit music-bot-core pure **10/10** (**918** pure/offline), strict native **22/22** (**940** distinct executions); **87** benchmarks preserved; production **27 pure + 1 native**; voice **115/115**; music-bot example **7/7**; workload/poll-budget **ok=true**; 0 lint findings; fresh isolated consumers and 76-test standalone bot pass; corrected 1800 s production-config offline soak recorded (`ok=true`, 0 underruns; synthetic in-process, details in [docs/TESTING.md](docs/TESTING.md)). **M7-C short encrypted playback smoke test passed under Blood 0.0.28 at `3709e5f` (owner-confirmed audible, DAVE protocol 1, clean bounded shutdown, 17 commands deployed and 14 pre-existing commands preserved). Broader M7-C single-owner live controls remain prepared but NOT executed or authorized; no broader live or cleanup mutation was performed.** The M7-B live record was executed under Blood 0.0.26 and covers only the minimal join/DAVE/encrypted audible generated-tone/graceful-shutdown path; broader slash commands and panel controls, reconnect/resume, second-participant/authorization scenarios, moderator/DJ role checks, multi-guild operation, Linux/macOS and GitHub Actions remain unverified. No audio receive/recording exists, and no publication/push/merge/tag is part of 0.17.0 work. See [docs/VOICE.md](docs/VOICE.md), [docs/MUSIC.md](docs/MUSIC.md), [docs/TESTING.md](docs/TESTING.md), [docs/MIGRATION-0.0.28.md](docs/MIGRATION-0.0.28.md), the [M7 live plan](docs/M7-LIVE-VERIFICATION-PLAN.md) and the [M7-C owner testing checklist](docs/M7C-OWNER-TESTING-CHECKLIST.md). This does not change the current published release below.
>
> **Release status:** `v0.16.0-preview` is the current published GitHub pre-release, built with Blood 0.0.26. `v0.15.0-preview` is the previous published pre-release. This release adds opt-in derive-based automatic slash-command declarations, offline `try`/`inspect`/`doctor` workflows, expanded REST and Gateway coverage, typed application commands with safe read-only-by-default deployment, structured API errors and cursor pagination, modern Components V2, improved collectors and interaction sessions, bounded Gateway caching, Blood 0.0.26 compatibility and corrected ephemeral response handling. Verification: **736** native SDK tests, **57** benchmarks, **76** standalone bot tests and **9/9** independent-consumer tests; focused live verification was executed on Windows x86-64 with the defects found there fixed and re-verified. See [0.16.0 release notes](docs/release-notes-0.16.0-preview.md), [0.16.0 live verification](docs/LIVE-VERIFICATION-0.16.0.md), [testing](docs/TESTING.md) and [platform support](docs/PLATFORM-SUPPORT.md) for complete results and limitations. Linux and macOS remain unverified, GitHub Actions is blocked by the existing billing restriction, upstream TLS/crypto remain unaudited, and no 500 ms p95 objective is claimed achieved.

Discord Blood is a Blood-native SDK for building Discord bots and tools. It provides typed slash commands, Components V2 panels, modals, collectors, REST and Gateway clients, bounded workers, structured logging, scheduled tasks and management/moderation helpers — with deterministic offline tests and no external language runtime.

## Why Discord Blood?

- **Blood-native:** the SDK, examples and tests are Blood; no external language runtime is required.
- **Batteries included:** REST, Gateway, slash commands, components, modals, collectors, management, moderation, AutoModeration and structured logging in one library.
- **Safety-focused defaults:** bounded queues, state and collectors; credential-key redaction; terminal sanitization; REST path and webhook-token validation; deterministic offline tests.

## Features

| Area | What you get |
| --- | --- |
| **Automatic command declarations** | Opt-in `@derive(bdiscord.Command)` on structs and enums generates canonical `ApplicationCommandSpec` schemas, doc-comment descriptions, typed option decoding and subcommand/subcommand-group parsing, registered through `command_decl`/`command_decl_policy`. Existing `ApplicationCommandSpec` and legacy command APIs remain available. |
| **Offline simulator and developer workflows** | `bdiscord try`, `bdiscord inspect` and `bdiscord doctor` run commands, scripted scenarios and diagnostics without a token or Gateway connection; `simulator_main(app)` supports independently compiled consumers. |
| **Gateway & REST** | WebSocket Gateway sessions with identify/resume, heartbeats, reconnect classification, injectable transport and a rate-limit-aware REST client. Expanded coverage includes users/DMs, guild message search, modern pins, thread options, typed webhooks, invite target users, applications, voice and guild extras. |
| **Typed commands & safe deployment** | Typed guild/global application-command CRUD and permissions, localization/contexts/integration types, read-only-by-default deployment planning with explicit write/prune/bulk-replace opt-ins, slash commands, context menus, autocomplete, buttons, selects, modals, interaction metadata/resolved data, parameterized component routes, checks, middleware, cooldowns and deferred plans. |
| **Structured API errors & pagination** | Bounded credential-safe `ApiError`/`FieldError` parsing, typed JSON helpers, reusable cursor pagination and additive models. |
| **Messages & Components V2** | Classic embeds and cards, modern Components V2 panels, File/Collapsible/Overflow Menu/Menu Action Item builders, action rows, modals, collectors, message builders, raw component validation, attachments and multipart uploads. |
| **Collectors & interaction sessions** | Collector guild/message/idle filters, cancellation, multi-collector matching, `Confirmation`, `InteractionSession`, owner-bound buttons/selects/modals, ephemeral and follow-up replies. |
| **Gateway cache** | Bounded Gateway cache with partial-update merge, typed event accessors, unknown-event payload capture and voice/thread/member models. |
| **Runtime & reliability** | Bounded worker queues, in-memory `StateStore`, durable `StateBackend` (memory, file and checksummed journal), declarative scheduled tasks, bounded/async structured logging with expanded credential-key redaction, diagnostics, pooled HTTP metrics, atomic/shared rate limits, single-process shard supervision, presence pacing and cooperative stop. |
| **Guild management & moderation** | Channels, threads, forums, roles, members, permissions, overwrites, invites, scheduled events, audit logs, AutoModeration, guild settings, entitlements and subscriptions; permission/hierarchy-checked moderation helpers and confirmed REST outcomes. |
| **Safety & limits** | Application-permission parsing/checks separate from member permissions, owner-only POSIX permissions for private state/journal/log files, redacted `RestReply` Show output with sanitized bucket, terminal sanitization, REST path and webhook-token validation, bounded caches/collectors and zeroed cleared state rows. |
| **Optional voice, DAVE, offline audio and music (unreleased 0.17.0 M1-M5 + M5.7)** | Separate `bdiscord_voice` package: connection lifecycle, Gateway bridge, voice WebSocket/UDP handshake, IP Discovery, Select Protocol, heartbeats/ACK/sequence/resume, bounded reconnect/queues, effectful command runtime, per-guild isolation, redacted diagnostics, offline RTP/transport crypto, WAV/Ogg Opus/Opus-frame/PCM sources, bounded streaming `StreamingAudioPlayer`, deterministic `AudioPlayer`, bounded `MusicQueue`/`MusicPlayer`/`PlayerManager`/`MusicPolicy`/`MusicRuntime` controls, repeat/shuffle/history/events and metrics. M5.7 adds readiness restoration, bounded `pump_voice` recovery, generation-safe event ordering, StreamingAudioPlayer Speaking cleanup and provider-aware capacity limits. Optional `bdiscord_voice_dave` (verified official libdave v1.3.0, official frame crypto, offline MLS/frame interoperability), `bdiscord_voice_opus` (official libopus 1.6.1) and `bdiscord_voice_ffmpeg` (local-only CLI bridge) are separate. `examples/music-bot-core` (`music_bot`) holds reusable app/config, offline `examples/music-bot` demonstrates 17 derived/effectful commands, Components V2 panel, policy/safety and an offline simulator with no native codec required, and optional `examples/music-bot-production` composes the official providers with real effectful dispatch, self-user resolution, periodic pumping, cancellation and graceful shutdown (demo `live` fails closed). Media transmission is opt-in and offline-verified only; core and pure voice consumers need no libdave/libopus/FFmpeg/FFI; no audio receive or live Discord audio transmission. |
| **Tooling & compatibility** | `bdiscord` CLI, offline showcase demos, native benchmarks, **736** published `v0.16.0-preview` tests and unreleased 0.17.0 offline verification (**908** main pure/offline lane + **10** explicit music-bot-core pure + **22** strict native = **940** distinct executions), **87** unreleased pure benchmarks (57 core + 30 voice/DAVE/audio/music; 83 existing preserved + 4 new reliability), **Blood 0.0.28 compatibility locally integrated into `develop/0.17.0`** (unpublished; rollback branch preserves `f0b8d80`; published `v0.16.0-preview` remains on Blood 0.0.26) and additive source compatibility for `v0.15.0-preview` consumers except the Blood-mandated explicit `tls.Tls` provider wiring. |

## Requirements

- [Blood 0.0.28](https://github.com/anomalyco/blood/releases/tag/v0.0.28) for the unreleased 0.17.0 development tree (locally integrated Blood 0.0.28 candidate on `develop/0.17.0`; local rollback branch `rollback/develop-0.17.0-blood-0.0.26` preserves `f0b8d80`). The published `v0.16.0-preview` tag and its release notes remain on Blood 0.0.26. Blood 0.0.28 requires an explicit `tls.Tls` provider (e.g. pure-Blood `tls.Unaudited` or optional official `tls.awslc`) and `source:` on root `Grant` entries; see [docs/MIGRATION-0.0.28.md](docs/MIGRATION-0.0.28.md) and [docs/INSTALL.md](docs/INSTALL.md).
- A native linker toolchain (Clang/lld on Linux, MSVC on Windows)
- Git for independent package installation

All SDK, example and test source is Blood. Windows builds import `VCRUNTIME140.dll` and the Universal CRT; install the Microsoft Visual C++ Redistributable 2015–2022 (x64) if those DLLs are not already present.

## Installation

### Unreleased 0.17.0 development tree (Blood 0.0.28)

No 0.17.0 release tag or Blood 0.0.28-compatible published SDK package exists yet. Do not use the published `v0.16.0-preview` tag with Blood 0.0.28. Create a local snapshot tag from a local 0.17.0 checkout, create a project, and use the local snapshot source:

```sh
git clone <path-to-local-0.17.0-checkout> discord-blood-snapshot
cd discord-blood-snapshot
git tag local-0.17.0-snapshot   # local only; do not push or publish
cd ..
blood new mybot
cd mybot
```

Write `package.blood` with `source:` grants, direct `http`/`tls` dependencies and the local snapshot Git source (replace the URL with the forward-slash absolute path to your snapshot; full details and the minimal `main.blood` are in [INSTALL.md](docs/INSTALL.md)):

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
            source: .Git { url: "file:///<absolute-path-to-discord-blood-snapshot>", tag: "local-0.17.0-snapshot", path: "apps/bdiscord" }
            caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
        }
    ]
    grants: [
        Grant { source: .Blood, via: ["bdiscord", "http", "schedule"], caps: [.Clock] }
        Grant { source: .Blood, via: ["bdiscord", "http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

Then run `blood pkg lock`, copy the minimal bot source from [INSTALL.md](docs/INSTALL.md) / [`examples/minimal-bot/main.blood`](examples/minimal-bot/main.blood), and run `blood check`. The root `provide` block must include `tls.Unaudited` (or another `tls.Tls` backend; optional `tls.awslc` is not mandatory). See [docs/INSTALL.md](docs/INSTALL.md) for voice/music provider manifests and [docs/MIGRATION-0.0.28.md](docs/MIGRATION-0.0.28.md) for the compiler/provider assessment.

### Published `v0.16.0-preview` release (Blood 0.0.26, historical/current public release)

The current published pre-release remains on Blood 0.0.26 and is installed with the published tag:

```sh
blood new mybot
cd mybot
blood pkg add github:ayoubboto/discord-blood@v0.16.0-preview --path apps/bdiscord --dry-run
blood pkg add github:ayoubboto/discord-blood@v0.16.0-preview --path apps/bdiscord
blood pkg lock
```

Its `package.blood` (Blood 0.0.26) has a direct `http` dependency and no direct `tls` dependency/provider; the exact historical manifest and 0.0.26 minimal bot are preserved in [docs/INSTALL.md](docs/INSTALL.md#published-v0160-preview-release-install-blood-0026-historicalcurrent-public-release). See [docs/MIGRATION.md](docs/MIGRATION.md) for migration notes and [docs/PLATFORM-SUPPORT.md](docs/PLATFORM-SUPPORT.md) for the supported-platform matrix. Release archives and checksums are attached to the `v0.16.0-preview` GitHub pre-release; `v0.15.0-preview` is the previous published pre-release and `v0.14.0-preview` the earlier one.

### Build the workspace and CLI

From the repository root (the directory containing `workspace.blood`):

```sh
blood check apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench
blood lint apps/bdiscord apps/bdiscord-cli apps/hello apps/bdiscord-bench
blood test --engine native apps/bdiscord apps/bdiscord-cli apps/hello
blood build --dev apps/bdiscord-cli -o bdiscord
blood build --dev apps/hello -o showcase
./showcase --demo
```

On Windows use `.\bdiscord.exe` and `.\showcase.exe`.

## Quick start

A complete bot with `/ping` and a typed `/echo` command backed by bounded state:

```blood
namespace mybot;

priv fn ping(e: bdiscord.Event) -> bdiscord.Reply {
    bdiscord.reply("Pong!")
}

priv fn echo(ctx: bdiscord.CommandContext, state: bdiscord.StateStore) -> Result<bdiscord.Reply, bdiscord.CommandError> {
    let name = ctx.options.text("name")?
    let count = state.increment("echo:${name}", ctx.now_ms, 1u64, 0u64) ?? 0u64
    .Ok(bdiscord.reply("hello ${name} ${count}"))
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
        let spec = bdiscord.SlashBuilder.new("echo", "Echo a name")
        spec.text_option("name", "Name", true, 64u64)
        let _ = client.slash_typed(spec, echo)
        client.start(86_400, false)
    }
}
```

Set `DISCORD_BOT_TOKEN` in the process environment and run the bot. To register `/ping` and `/echo` in a development guild, set `DISCORD_APPLICATION_ID` and `DISCORD_GUILD_ID` and call `client.start(86_400, true)` once, then switch back to `false`. Keep credentials out of source files, screenshots and shell history.

### Minimal derive-based bot

Declare a slash command from a struct and doc comment; the derive generates the canonical command spec and typed option decoder:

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
    provide { std.sys.SystemFs, std.sys.SystemEnv, std.sys.SystemStdio } {
        bdiscord.simulator_main(app)
    }
}
```

The same pattern is in [`examples/m52-ping/`](examples/m52-ping/); `app()` can also be passed to live client entry points when credentials are configured. For enums, subcommands and subcommand groups, see [docs/M5.2-COMMAND-DECLARATIONS.md](docs/M5.2-COMMAND-DECLARATIONS.md).

For middleware, component routes, deferred plans, scheduled tasks and structured logging, continue with the [Quickstart](docs/QUICKSTART.md).

## Offline simulator

The `bdiscord` CLI includes offline command simulation and diagnostics that do not need a token or Gateway connection:

```sh
./bdiscord try ping --json
./bdiscord try echo --option hello --json
./bdiscord inspect --json
./bdiscord doctor --json
blood run examples/m52-ping -- try ping --json
blood run examples/m52-ping -- inspect --json
blood run examples/m52-ping -- doctor --json
```

`inspect` prints command schemas and deployment planning information; `doctor` validates configuration and diagnostics; `try` dispatches commands, buttons, selects and modals against deterministic stubs.

## Examples

| Example | What it shows | Run offline |
| --- | --- | --- |
| [Minimal bot](examples/minimal-bot/) | Smallest independent-project bot with `/ping` (Blood 0.0.28 local snapshot template) | Copy template |
| [Derive ping](examples/m52-ping/) | `@derive(bdiscord.Command)` declaration and simulator | `blood run examples/m52-ping -- try ping --json` |
| [Showcase](apps/hello/) | Panels, embeds, buttons, selects, modals, Studio and workshop demos | `./showcase --demo` |
| [Studio](docs/STUDIO.md) | Paged session guide with owner checks and a feedback form | `./showcase --studio-demo` |
| [Workshop](docs/WORKSHOP.md) | Community notice board with a slash command and button flow | `./showcase --workshop-demo` |
| [Developer-experience tour](examples/dx-tour/) | Config validation, typed commands, middleware, state, tasks and logging | `blood run examples/dx-tour` |
| [Feature tour](examples/feature-tour/) | Context menus, modals, selects/buttons, Components V2, polls, webhooks, threads and slash metadata | `blood run examples/feature-tour` |
| [Management tour](examples/management-tour/) | Permissions, management, moderation, audit logs, events, collectors and attachments | `blood run examples/management-tour` |
| [Voice audio](examples/voice-audio/) | Offline local WAV/Opus source, start/stop, volume, cancellation, missing dependency, invalid audio and fake transport playback | `blood run examples/voice-audio` |

The eight `examples/m52-*` examples cover struct commands, options, moderation, panels, workflows, groups and automatic help. See [docs/M5.2-COMMAND-DECLARATIONS.md](docs/M5.2-COMMAND-DECLARATIONS.md).

## CLI

The `bdiscord` executable is built from `apps/bdiscord-cli`:

```sh
./bdiscord --help
./bdiscord whoami
DISCORD_BOT_TOKEN=offline-placeholder ./bdiscord slash echo --option hello
./bdiscord listen --seconds 3600
./bdiscord try ping --json
./bdiscord inspect --json
./bdiscord doctor --json
```

`bdiscord register-commands GUILD_ID` bulk-overwrites the application's guild commands. Use a dedicated test application. The CLI assumes a trusted local operator; moderation commands act with the bot's privileges.

## Documentation

| Start here | Go deeper | Project |
| --- | --- | --- |
| [Installation](docs/INSTALL.md) | [API reference](docs/API.md) | [Security policy](SECURITY.md) |
| [Quickstart](docs/QUICKSTART.md) | [Architecture](docs/ARCHITECTURE.md) | [Contributing](CONTRIBUTING.md) |
| [Examples](examples/) | [Compatibility](docs/COMPATIBILITY.md) | [Code of Conduct](CODE_OF_CONDUCT.md) |
| [Studio guide](docs/STUDIO.md) | [Migration](docs/MIGRATION.md) | [Support](SUPPORT.md) |
| [Workshop](docs/WORKSHOP.md) | [Live verification](docs/LIVE-VERIFICATION-0.16.0.md) | [Testing](docs/TESTING.md) |
| [Documentation index](docs/index.md) | [Roadmap](docs/ROADMAP.md) · [History](docs/history/README.md) | [Performance](docs/PERFORMANCE.md) |
| [Changelog](CHANGELOG.md) | [0.16.0 release notes](docs/release-notes-0.16.0-preview.md) | [Music player guide](docs/MUSIC.md) |

Additional guides: [optional voice lifecycle/transport](docs/VOICE.md), [music player/queue/controls](docs/MUSIC.md), [M5.2 command declarations](docs/M5.2-COMMAND-DECLARATIONS.md), [threat model](docs/THREAT-MODEL.md), [platform support](docs/PLATFORM-SUPPORT.md), [endpoint coverage](docs/ENDPOINT-COVERAGE.md), [Gateway event coverage](docs/GATEWAY-EVENT-COVERAGE.md), [Blood 0.0.28 migration](docs/MIGRATION-0.0.28.md), [0.0.26 migration](docs/MIGRATION-0.0.26.md), and [0.15.0 live verification](docs/LIVE-VERIFICATION-0.15.0.md). Private development records are kept outside the public repository; see [docs/index.md](docs/index.md) for public documentation.

## Repository layout

| Path | Purpose |
| --- | --- |
| `apps/bdiscord/` | SDK library package: client, REST, Gateway, builders, modules, state, logging, management, moderation and tests |
| `apps/bdiscord-voice/` | Optional voice lifecycle, transport, effectful command runtime, offline media transport, bounded streaming audio pipeline/player and M5 music queue/player/manager/policy/runtime (`bdiscord_voice`) |
| `apps/bdiscord-voice-dave/` | Optional official libdave v1.3.0 provider (`bdiscord_voice_dave`); requires separately installed verified native library |
| `apps/bdiscord-voice-opus/` | Optional official libopus 1.6.1 audio encoder/decoder provider (`bdiscord_voice_opus`); requires separately installed verified native library |
| `apps/bdiscord-voice-ffmpeg/` | Optional FFmpeg CLI bridge (`bdiscord_voice_ffmpeg`) decoding local authorized/synthetic files; does not bundle FFmpeg |
| `apps/bdiscord-voice-bench/` | Native benchmarks for optional voice/DAVE/audio/music protocol, queue, framing, crypto, parsing, policy, snapshot and playback metrics paths |
| `apps/bdiscord-voice-dave-bench/` | Native measurement runner for the real libdave provider (requires installed library) |
| `apps/bdiscord-voice-audio-bench/` | Native measurement runner for libopus encode/decode, WAV conversion, streaming/wall-clock playback, cancellation, lifecycle, multi-guild, FFmpeg and M5 music queue/player stress |
| `apps/bdiscord-cli/` | Process entry point for the `bdiscord` executable |
| `apps/bdiscord-bench/` | Native Blood benchmarks for SDK hot paths |
| `apps/bdiscord-bench-effect/` | Effectful runtime benchmarks |
| `apps/bdiscord-bench-scheduler/` | Background scheduler benchmarks |
| `apps/hello/` | Example bot, offline demos and Studio/workshop examples |
| `examples/` | Independent-project templates: minimal bot, derive examples, feature tour, management tour, developer-experience tour, voice examples and `music-bot` (17 derived/effectful commands, Components V2 panel, policy and offline simulator) |
| `docs/` | Guides, API reference, architecture, compatibility, testing, performance and release records |
| `docs/history/` | Archived historical reports and older verification records |
| `tools/package-public.ps1` | Public source archive builder enforcing `.releaseignore` |
| `licenses/` | Discord Blood license and preserved upstream Blood/Unicode notices |

## Security and limitations

- The bot token is read from the process environment and is sent only in the `Authorization` header and Gateway IDENTIFY/RESUME frames over TLS. The SDK does not write it to files or logs.
- `LogRecord.redacted()` redacts credential-like field keys, but caller-provided `message` text and raw payload helpers are the caller's responsibility. `RestReply` Show output redacts the response body and sanitizes the bucket.
- On POSIX, private state/journal/manifest/backup/log files are tightened to owner-only permissions (`0600`) and permission failures fail closed; Windows has no POSIX mode bits and the helpers are no-ops there.
- Application permissions (`app_permissions`) are parsed and checked separately from member `permissions`; missing or malformed bitfields fail closed.
- Blood's `pkg/tls` and `pkg/crypto` implementations are unaudited. Blood 0.0.28 requires an explicit `tls.Tls` provider; this repository uses pure-Blood `tls.Unaudited` in CLI/tests/examples (no extra native dependency). Official `tls.awslc`/`crypto.awslc` providers are supported opt-in alternatives with pinned native archives; see [docs/MIGRATION-0.0.28.md](docs/MIGRATION-0.0.28.md). Use an isolated development application and guild; do not use production credentials, administrator grants or real moderation data in tests.
- No HTTP interaction signature verification, audio receive/recording, Gateway WebSocket compression or live Linux networking verification is claimed. The unreleased 0.17.0 voice/music packages cover connection lifecycle, transport/session management, an effectful command runtime, an optional verified official libdave provider with offline MLS/frame interoperability, offline RTP/transport crypto, a bounded streaming audio pipeline/player, bounded music queue/player/manager/policy/runtime, the music-bot example and optional official libopus/FFmpeg bridges; media transmission is opt-in and fail-closed. Minimal M7-B live verification on a dedicated test server confirmed DAVE-negotiated encrypted outbound generated-tone playback was audible and shutdown/cleanup were clean; broader live controls/panel usage, reconnect/resume, second-participant/authorization cases, moderator/DJ role flows, multi-guild operation and audio receive/recording remain unverified or unsupported. See [docs/VOICE.md](docs/VOICE.md) and [docs/M7C-OWNER-TESTING-CHECKLIST.md](docs/M7C-OWNER-TESTING-CHECKLIST.md). Per-command guild application-command permission REST endpoints are implemented and offline-tested; `Rest.edit_command_permissions` requires a caller-supplied Bearer token (`Rest.new_bearer`) with documented `applications.commands.permissions.update` scope. OAuth2 authorization flows, token acquisition/refresh and local scope verification are not implemented; the batch edit-permissions endpoint is disabled by Discord.
- **v0.16.0-preview verification limits:** focused live verification was executed on Windows x86-64 and found and fixed derived-command runtime dispatch and public deferred-ephemeral reply defects; the final supervised guided retest captured counters/latency for `/runtime-status`, public/private `/sdk-echo` and cooldown, while the operator skipped the remaining interactive steps in that supervised session. No destructive live moderation was performed and `/warn` was verified only with isolated synthetic state. The live REST comparison sample was small (n=30 per version) and the v0.16 median was 2.9% slower in that run; no performance improvement or 500 ms p95 objective is claimed. Linux and macOS support remain unverified, and GitHub Actions remains blocked by the existing billing restriction. See [SECURITY.md](SECURITY.md), [docs/LIVE-VERIFICATION-0.16.0.md](docs/LIVE-VERIFICATION-0.16.0.md) and [docs/PLATFORM-SUPPORT.md](docs/PLATFORM-SUPPORT.md) for full disclosures.

## Contributing

Contributions are welcome. Keep the SDK and tests Blood-native, preserve existing tests, add focused regression tests for fixes, and run the verification commands in [CONTRIBUTING.md](CONTRIBUTING.md). Report security issues privately as described in [SECURITY.md](SECURITY.md).

## License

Discord Blood is released under the [MIT License](LICENSE). Upstream notices for Blood and its dependencies are preserved in [licenses/THIRD-PARTY-NOTICES.md](licenses/THIRD-PARTY-NOTICES.md) and [licenses/UNICODE-LICENSE.txt](licenses/UNICODE-LICENSE.txt); the historical vendored source snapshot was removed from the current tree while those notices and attribution remain.

Made with ♥ by Ayouboto.
