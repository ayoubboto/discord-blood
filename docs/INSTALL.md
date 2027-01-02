# Install Discord Blood in an independent project

> [!IMPORTANT]
> **`v0.21.0-preview` published pre-release (Blood 0.0.30, published 2027-01-02):** `v0.21.0-preview` is published as a GitHub pre-release on **Blood 0.0.30**. The previous published `v0.20.0-preview`, `v0.19.0-preview` and `v0.18.0-preview` pre-releases remain on **Blood 0.0.30**; `v0.17.0-preview` remains on **Blood 0.0.29** and earlier instructions and evidence are preserved. The original immutable tagged snapshot retains historical release-candidate wording in its files; current-main documentation records publication status. See [MIGRATION-0.0.30.md](MIGRATION-0.0.30.md) and [MIGRATION.md](MIGRATION.md).

Discord Blood has separate installation paths for the published release, previous published releases and historical releases:

- **Published `v0.21.0-preview` release (Blood 0.0.30):** requires **Blood 0.0.30**, explicit `tls.Tls` provider wiring and `source:` on root `Grant` entries; no compiler migration or `package.lock` change from `v0.20.0-preview`. Release-facing SDK packages (`bdiscord`, `bdiscord-cli`, `hello`/showcase, core/voice benchmark packages), optional voice/audio/music packages and applicable release-facing examples (`examples/music-bot*`, `examples/voice-*`) use version `0.21.0`; independent helper/demo/benchmark manifests (`apps/bdiscord-bench-effect`, `apps/bdiscord-bench-scheduler`, `examples/commands-tour`, `examples/dx-tour`, `examples/feature-tour`, `examples/management-tour`, `examples/minimal-bot`, `examples/m52-*`, `examples/http-interactions`, `examples/oauth2-tour`) retain `0.1.0`. The manifest below targets the published `v0.21.0-preview` tag.
- **Previous published `v0.20.0-preview` release (Blood 0.0.30):** requires **Blood 0.0.30**, explicit `tls.Tls` provider wiring and `source:` on root `Grant` entries. Release-facing packages use version `0.20.0`; helper/demo/benchmark manifests use `0.1.0`. Install from `v0.20.0-preview`; its release notes and evidence are preserved.
- **Previous published `v0.19.0-preview` release (Blood 0.0.30):** requires **Blood 0.0.30**, explicit `tls.Tls` provider wiring and `source:` on root `Grant` entries. Release-facing packages use version `0.19.0`; helper/demo/benchmark manifests use `0.1.0`. Install from `v0.19.0-preview`; its complete manifest and notes are preserved below.
- **Previous published `v0.18.0-preview` release (Blood 0.0.30):** requires **Blood 0.0.30**, explicit `tls.Tls` provider wiring and `source:` on root `Grant` entries. Release-facing packages use version `0.18.0`; helper/demo/benchmark manifests retain `0.1.0`. Install from `v0.18.0-preview`; its complete manifest and notes are preserved later in this guide. The earlier published `v0.17.0-preview` release remains on Blood 0.0.29 and is not compatible with Blood 0.0.30.
- **Earlier published `v0.17.0-preview` release (Blood 0.0.29):** requires Blood 0.0.29; release notes and migration record remain in [release-notes-0.17.0-preview.md](release-notes-0.17.0-preview.md) and [MIGRATION-0.0.29.md](MIGRATION-0.0.29.md). Its tag is unchanged.
- **Earlier `v0.16.0-preview` release (Blood 0.0.26):** historical published pre-release; its manifest/steps are preserved later in this guide.

See [release-notes-0.21.0-preview.md](release-notes-0.21.0-preview.md), [release-notes-0.20.0-preview.md](release-notes-0.20.0-preview.md), [release-notes-0.19.0-preview.md](release-notes-0.19.0-preview.md), [release-notes-0.18.0-preview.md](release-notes-0.18.0-preview.md), [release-notes-0.17.0-preview.md](release-notes-0.17.0-preview.md), [MIGRATION.md](MIGRATION.md), [MIGRATION-0.0.30.md](MIGRATION-0.0.30.md), [MIGRATION-0.0.29.md](MIGRATION-0.0.29.md) and [MIGRATION-0.0.28.md](MIGRATION-0.0.28.md) for the release, compiler migrations and TLS provider assessment, and [QUICKSTART.md](QUICKSTART.md) for the feature tour.

## Published v0.21.0-preview install (Blood 0.0.30)

### Requirements

- [Blood 0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30) (verified official Windows x86-64 archive SHA-256 `cd2afe5aeeb4a63d72cf7800b27bb349a99b069ddbae7592852778dbf9fddbec`; Linux x86-64 CI pin `634709a5df3dcea0b6922ad6d48c426cfe92987f1457c4a13e678ab4915cf1ab`).
- A native linker toolchain (Clang/lld on Linux, MSVC on Windows) and Git.

### 1. Create a project and add the dependency

```sh
blood new mybot
cd mybot
blood pkg add github:ayoubboto/discord-blood@v0.21.0-preview --path apps/bdiscord --dry-run
blood pkg add github:ayoubboto/discord-blood@v0.21.0-preview --path apps/bdiscord
```

You can also build the CLI from this workspace and run `./bdiscord new mybot`, which generates a project pinned to `v0.21.0-preview` (or pass `--tag`; historical `v0.20.0-preview`/`v0.19.0-preview`/`v0.18.0-preview` mappings require Blood 0.0.30). For local development snapshots, a local `file://` snapshot/tag can still be used.

### 2. Write `package.blood`

The complete release manifest for a core bot is:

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
                tag: "v0.21.0-preview"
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

Runtime reliability, sharding, rolling-restart, backpressure, handler-isolation, pacing, session-recovery and diagnostics APIs are part of core `bdiscord` and require no extra native provider. Shared-state/shared-rate-limit provider layers are optional; their bundled `Memory` stores are single-process simulations only and do not provide cross-process infrastructure. Optional voice/audio/music additions (streaming Ogg boundary repacking/seek/gapless timing, processing pipeline, opt-in overlapping crossfade, playlists/queue persistence, metadata/source providers) live in the `bdiscord_voice*` packages and require no native provider unless you explicitly enable codec/DAVE/FFmpeg packages. Use the minimal `/ping` `main.blood` from the Quickstart and provide `tls.Unaudited`, `http.ClientFetch` (or `http.Client.Live`/`http.Client.Reactor`), the `std.sys` services and `std.tasks.Tasks = std.tasks.PoolTasks`.

### 3. Lock, check and test offline

```sh
blood pkg lock
blood check
blood lint
blood test --engine native --skip-tag native
blood run -- try ping
```

`blood pkg lock` reports 6 verified dependencies for the core manifest above. Follow [release-notes-0.21.0-preview.md](release-notes-0.21.0-preview.md), [V021-AUDIO-ENGINE.md](V021-AUDIO-ENGINE.md), [V021-AUDIO-PROCESSING.md](V021-AUDIO-PROCESSING.md), [V021-MUSIC.md](V021-MUSIC.md), [V021-AUDIO-SOURCES.md](V021-AUDIO-SOURCES.md), [SHARED-STATE-FOUNDATION.md](SHARED-STATE-FOUNDATION.md), [SHARED-STATE-RUNTIME.md](SHARED-STATE-RUNTIME.md), [SHARED-RATE-LIMITS.md](SHARED-RATE-LIMITS.md), [ROLLING-RESTART-EXECUTION.md](ROLLING-RESTART-EXECUTION.md), [SESSION-RECOVERY.md](SESSION-RECOVERY.md) and [TESTING.md](TESTING.md) for full setup, scope and limitations.

## Previous published v0.19.0-preview install (Blood 0.0.30; historical)

### Requirements

- [Blood 0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30) (verified official Windows x86-64 archive SHA-256 `cd2afe5aeeb4a63d72cf7800b27bb349a99b069ddbae7592852778dbf9fddbec`; Linux x86-64 CI pin `634709a5df3dcea0b6922ad6d48c426cfe92987f1457c4a13e678ab4915cf1ab`).
- A native linker toolchain (Clang/lld on Linux, MSVC on Windows) and Git.

### 1. Create a project and add the published dependency

```sh
blood new mybot
cd mybot
blood pkg add github:ayoubboto/discord-blood@v0.19.0-preview --path apps/bdiscord --dry-run
blood pkg add github:ayoubboto/discord-blood@v0.19.0-preview --path apps/bdiscord
```

You can also build the CLI from this workspace and run `./bdiscord new mybot`, which generates a project pinned to `v0.19.0-preview` (or pass `--tag`; for historical `v0.18.0-preview` the generated README requires Blood 0.0.30). For local development snapshots, a local `file://` snapshot/tag can still be used.

### 2. Write `package.blood`

The complete release manifest for a core bot is:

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
                tag: "v0.19.0-preview"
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

The HTTP interactions, Webhook Events, OAuth2, role connection, widget PNG and pagination additions are optional additive SDK APIs and require no extra native provider for core consumers. Use the minimal `/ping` `main.blood` from the Quickstart and provide `tls.Unaudited`, `http.ClientFetch` (or `http.Client.Live`/`http.Client.Reactor`), the `std.sys` services and `std.tasks.Tasks = std.tasks.PoolTasks`.

### 3. Lock, check and test offline

```sh
blood pkg lock
blood check
blood lint
blood test --engine native --skip-tag native
blood run -- try ping
```

`blood pkg lock` reports 6 verified dependencies for the core manifest above. HTTP interaction/Webhook Events handlers are subject to synchronous-callback and process-local dedupe limits; OAuth2 is separate from bot-token `Rest` and performs no live operation in offline tests. See [release-notes-0.19.0-preview.md](release-notes-0.19.0-preview.md), [HTTP-INTERACTIONS.md](HTTP-INTERACTIONS.md), [WEBHOOK-EVENTS.md](WEBHOOK-EVENTS.md), [OAUTH2.md](OAUTH2.md) and [PAGINATION.md](PAGINATION.md).

## Previous published v0.18.0-preview install (Blood 0.0.30; historical)

### Requirements

- [Blood 0.0.30](https://github.com/anomalyco/blood/releases/tag/v0.0.30) for this release.
- A native linker toolchain (Clang/lld on Linux, MSVC on Windows).
- Git (used to fetch the published package tag or a local snapshot tag).

### 1. Create a project and add the published dependency

```sh
blood new mybot
cd mybot
blood pkg add github:ayoubboto/discord-blood@v0.18.0-preview --path apps/bdiscord --dry-run
blood pkg add github:ayoubboto/discord-blood@v0.18.0-preview --path apps/bdiscord
```

You can also build the CLI from this workspace and run `./bdiscord new mybot`, which generates a project pinned to `v0.18.0-preview` (or pass `--tag`). For local development snapshots, tag a local clone/copy of the release tree as `v0.18.0-preview` and use `file:///<path-to-local-clone>` as the dependency URL, or use a workspace `.Path { path: "<local-checkout>/apps/bdiscord" }` during repository development. Local transitive `file://` snapshot consumers need `BLOOD_PKG_ALLOW_LOCAL=1` for package commands (local testing only).

`blood pkg add --dry-run` prints the exact `Dep` and `Grant` lines without modifying files. Paste them into `package.blood` or use the complete manifest below.

### 2. Write `package.blood`

Blood 0.0.30 requires `source:` on every root `Grant`, explicit `tls.Tls` provider wiring (`tls.Unaudited` is the pure-Blood default; optional official `tls.awslc` is opt-in), and a direct `tls` dependency in any consumer whose source names `tls.Unaudited`. The release-tag manifest is:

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

For local development or while publication is pending, a local snapshot Git source or a workspace `.Path { path: "<local-checkout>/apps/bdiscord" }` is also valid; local transitive `file://` snapshot consumers need `BLOOD_PKG_ALLOW_LOCAL=1` for Blood package commands (local testing only). Do not point at `v0.17.0-preview` (Blood 0.0.29) or `v0.16.0-preview` (Blood 0.0.26) with Blood 0.0.30.

Pin the resolved commit and content hashes:

```sh
blood pkg lock
```

`blood pkg lock` reports 6 verified dependencies for the core consumer manifest above. `Client.start`/`Client.run*`, `GatewayTransport.Live` and `VoiceTransport.Live` require `tls.Tls`; provide `tls.Unaudited` in the root block as shown below.

### 3. Write the minimal bot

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

The same files are available in [`examples/minimal-bot/`](../examples/minimal-bot/). That repository folder is a workspace member, so its local manifest uses a `.Path` dependency and relies on `workspace.blood` grants; an independent project must include the full manifest with grants shown above and the published-tag dependency.

### 4. Check, build and run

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

Notes for the 0.18.0-preview manifest:

- No `ffi: Ffi {}` and no `allow_ffi` are needed for a core consumer. The library package has no `entry` and no `ffi`; the CLI entry point lives in the separate `apps/bdiscord-cli` package.
- The `caps` on the `bdiscord` dependency cover the services the SDK uses. The direct `http` and `tls` dependencies and `grants` cover the official `http` package and its transitive `schedule`/`tls.io` packages and the explicit TLS provider.
- `blood pkg add --dry-run` prints the exact `Grant` lines for the source you select. If your bot code never references `http` directly, the minimal manifest can be reduced accordingly; keep the direct `tls` dependency if the source names `tls.Unaudited` (or another `tls.Tls` backend).
- `http.ClientFetch` remains supported and is used by the minimal example. Provide an explicit `tls.Tls` layer (`tls.Unaudited` pure-Blood for development/tests, or optional official `tls.awslc` with `tls.awslc.Sys` and its pinned native archives) in the same root `provide` block; a direct `tls` dependency plus `source:` grants are required as shown above. For lower interaction latency, provide `http.Client.Live` or `http.Client.Reactor` instead; `HttpPoolMetrics.Reactor` can record connection dials/reuses when paired with `http.Client.Reactor`. The 500 ms p95 target is a measurement objective, not a guarantee.
- On POSIX, private state/journal/log files are tightened to owner-only permissions (`0600`); Windows has no POSIX mode bits and the helpers are no-ops there. See [SECURITY.md](../SECURITY.md) and [API.md](API.md) for application permissions, credential redaction and storage file permissions.

## Previous `v0.16.0-preview` release install (Blood 0.0.26, historical)

> **Release status:** `v0.16.0-preview` remains a historical published pre-release on Blood 0.0.26. `v0.15.0-preview` is the preceding published pre-release; `v0.14.0-preview` the earlier one. See [release notes](release-notes-0.16.0-preview.md), [live verification](LIVE-VERIFICATION-0.16.0.md) and [platform support](PLATFORM-SUPPORT.md). The published `v0.21.0-preview` instructions are above and the previous published `v0.20.0-preview`/`v0.19.0-preview`/`v0.18.0-preview` instructions remain preserved; `v0.17.0-preview` remains on Blood 0.0.29.

### 1. Create a project

```sh
blood new mybot
cd mybot
```

### 2. Add the dependency

First ask Blood what the dependency needs. This prints the exact `Grant` lines and does not modify files:

```sh
blood pkg add github:ayoubboto/discord-blood@v0.16.0-preview --path apps/bdiscord --dry-run
```

Paste the printed `Grant` lines into `package.blood` (or `workspace.blood` if the project has a workspace). Then install for real:

```sh
blood pkg add github:ayoubboto/discord-blood@v0.16.0-preview --path apps/bdiscord
```

`blood pkg add` writes the `Dep` line. Add the `caps` list to that dependency so the library's functions are allowed to use the services they declare. Blood 0.0.26 also requires a direct `http` dependency when your bot code references `http` directly (as the minimal bot does), and removes the conflicting `bdiscord -> http` grant. The final `package.blood` for the published `v0.16.0-preview` tag should look like this:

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

Pin the resolved commit and content hashes:

```sh
blood pkg lock
```

### 3. Write the minimal bot for Blood 0.0.26

Replace `main.blood` with (the `v0.16.0-preview` release does not take the 0.0.28/0.0.29 `tls.Unaudited` provider or direct `tls` dependency):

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
        http.ClientFetch(http.ClientFetchConfig.default()), std.tasks.Tasks = std.tasks.PoolTasks,
    } {
        let client = bdiscord.Client.new(bdiscord.ClientConfig.default())
        client.command("ping", "Reply with Pong", ping)
        client.start(86_400, false)
    }
}
```

### 4. Check, build and run

```sh
blood check
blood build --dev mybot.main -o mybot
DISCORD_BOT_TOKEN=... ./mybot
```

Without `DISCORD_BOT_TOKEN`, the program prints `Set DISCORD_BOT_TOKEN` and exits with code 2. To register `/ping` in a development guild, set `DISCORD_APPLICATION_ID` and `DISCORD_GUILD_ID` and run once with `client.start(86_400, true)`, then switch back to `false`. Keep credentials in the process environment; do not put them in source files or shell history. Use an isolated development application and guild: Blood's TLS implementation is unaudited.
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

## Supported v0.21.0-preview setups (normal bot, voice bot, music bot)

The core SDK remains dependency-light. Choose the smallest setup that matches the bot; ordinary
bots must not depend on voice, DAVE, Opus or FFmpeg packages. The published `v0.21.0-preview`
release contains core `bdiscord` plus `bdiscord_voice`,
`bdiscord_voice_opus`, `bdiscord_voice_dave`, `bdiscord_voice_ffmpeg`, `bdiscord_voice_*` tools,
the `voice-*` examples, `examples/music-bot*` and the reusable `music_bot` package on Blood
0.0.30. Point all dependencies at the same `v0.21.0-preview` tag. The previous published
`v0.20.0-preview`, `v0.19.0-preview` and `v0.18.0-preview` tags remain available on Blood 0.0.30. The standard
`examples/http-interactions` and `examples/oauth2-tour` examples are additive Blood 0.0.30
projects. The `v0.16.0-preview` release contains only core `bdiscord` on Blood 0.0.26. For
local development snapshots, a local `file://` snapshot can still be used; local transitive
`file://` snapshot consumers need `BLOOD_PKG_ALLOW_LOCAL=1` for package commands (local
testing only).

### 1. Normal bot (core only, no voice dependencies)

Use only `bdiscord` (plus Blood's direct `http` and `tls` dependencies if your code references
`http` or `tls.Unaudited` directly). The manifest has no `bdiscord_voice*` dependency and no
`ffi` block:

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
            source: .Git { url: "https://github.com/ayoubboto/discord-blood.git", tag: "v0.21.0-preview", path: "apps/bdiscord" }
            caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
        }
    ]
    grants: [
        Grant { source: .Blood, via: ["bdiscord", "http", "schedule"], caps: [.Clock] }
        Grant { source: .Blood, via: ["bdiscord", "http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

Use the 0.0.30 minimal `main.blood` above and provide `tls.Unaudited`, `http.ClientFetch` (or
`http.Client.Live`/`http.Client.Reactor`), `std.sys` services and
`std.tasks.Tasks = std.tasks.PoolTasks`. `blood pkg lock` reports 6 verified dependencies for the
core manifest; `blood check`, `lint`, `test` and `build` pass without any native library or
FFI. Running without `DISCORD_BOT_TOKEN` prints `Set DISCORD_BOT_TOKEN` and exits 2.

### 2. Voice bot (optional `bdiscord_voice`, no native codecs required)

Add `bdiscord_voice` from the same `v0.21.0-preview` tag with the same `bdiscord`/`http`/`tls`
dependency pattern (the previous `v0.16.0-preview` tag does not contain this package).
Voice lifecycle, transport, handshake, reconnect/resume, command runtime, streaming audio, processing and deterministic tests
need no libopus, libdave or FFmpeg and no `allow_ffi`. For an isolated project use the published Git tag (or a local snapshot for local testing); a
`.Path` entry is valid only inside a workspace that contains the SDK package:

```blood
Dep {
    name: "bdiscord_voice"
    source: .Git { url: "https://github.com/ayoubboto/discord-blood.git", tag: "v0.21.0-preview", path: "apps/bdiscord-voice" }
    caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
}
```

`bdiscord` and `bdiscord_voice` in that manifest must point to the same `v0.21.0-preview` tag;
add `Dep { name: "tls", source: .Blood, caps: [.Fs] }` when the root source provides
`tls.Unaudited` (both packages already require `tls.Tls` in live transport layers).

Provide `bdiscord_voice.VoiceTransport.Live`, `bdiscord_voice.VoiceUdp.Live`,
`bdiscord_voice.AudioEncoder.Unavailable` and `bdiscord_voice.DaveProvider.Unavailable` when
only connection lifecycle/commands are needed. Media transmission remains disabled unless
`VoiceConfig.media_transport_enabled = true` is explicitly set; unavailable providers fail
closed. `blood pkg lock` reports 7 verified dependencies for the voice setup, with no FFI entry.
For real audio playback, add the optional official providers below.

### 3. Music bot with local sources (official providers or offline demo)

- **Offline demo/simulator (no native libraries):** build `examples/music-bot` directly from
  the published `v0.21.0-preview` release tree (or a local `0.21.0` checkout); it uses a deterministic demo PCM encoder and synthetic
  catalog, runs all 17 commands/panel controls offline, and fails closed for `-- live`. This is
  the simplest way to try the music bot without installing codecs. It is not available at the
  published `v0.16.0-preview` tag.
- **Production music bot with generated/local audio:** depend on the reusable `music_bot`
  package from `examples/music-bot-core` in the published `v0.21.0-preview` release (or a local
  `0.21.0` checkout), plus `bdiscord`,
  `bdiscord_voice`, `bdiscord_voice_opus` (official libopus) and `bdiscord_voice_dave` (official
  libdave), all from that same `v0.21.0-preview` tag/checkout (not from `v0.16.0-preview`). Both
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
  [M7B-OWNER-SETUP-GUIDE.md](M7B-OWNER-SETUP-GUIDE.md); the M7-C Phase C short encrypted playback
  smoke test passed under Blood 0.0.28 at `3709e5f`, no live Discord operation was performed under
  Blood 0.0.30, and the updated broader single-owner M7-C control checklist is in
  [M7C-OWNER-TESTING-CHECKLIST.md](M7C-OWNER-TESTING-CHECKLIST.md) and is not executed/authorized
  (Phase D paused). Live operations require separate explicit authorization.
- **Local source catalog:** add `MusicCatalogEntry` values to `MusicBotConfig.catalog` using
  `AudioSourceSpec.wav_file(path)`, `AudioSourceSpec.ogg_opus_file(path)` or
  `AudioSourceSpec.OpusFrames` / `AudioSourceSpec.synthetic(...)` for local/generated audio.
  Never use personal, copyrighted or user-supplied audio in tests. Pre-encoded Opus frames at
  unity volume do not call the encoder; volume changes or PCM/WAV playback require a working
  encoder. Streaming Ogg partial-boundary volume conversion repacks into aligned 20 ms frames and
  preserves exact playable duration metadata; in-memory Ogg exact decode/repack is also supported.
- **FFmpeg (optional):** add `bdiscord_voice_ffmpeg` from the `v0.21.0-preview` tag only when
  local files need conversion or optional metadata probing; it invokes the user-installed
  `ffmpeg`/`ffprobe` CLI with a local-path-only protocol whitelist and bounded output/timeout. It is not linked or required for core, voice or
  music playback of already supported local sources and is not available at the published
  `v0.16.0-preview` tag.

`blood pkg lock` for the release setups reports 8 verified dependencies for the official
Opus/DAVE consumer setups (with the provider FFI C shim entry) and 8 for the optional FFmpeg
consumer; missing provider libraries fail closed with clear diagnostics instead of silently
falling back.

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
