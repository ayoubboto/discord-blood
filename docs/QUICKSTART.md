# Quickstart (v0.21.0-preview published pre-release; v0.20.0-preview, v0.19.0-preview and v0.18.0-preview previous published; Blood 0.0.30)

## 0. Scaffold a project offline (CLI)

The repository-built `bdiscord` CLI can generate a minimal release-tag project without a token or network connection:

```sh
blood build --dev apps/bdiscord-cli -o bdiscord
./bdiscord new mybot
cd mybot
```

`bdiscord new mybot` writes `package.blood`, `main.blood` (an offline-testable `/ping` command) and a short `README.md`. Use `--template modular` for a mounted `CommandModule` with a component route/policy, `--template http-interactions` for a signed HTTP interactions endpoint starter (`DISCORD_PUBLIC_KEY`), or `--template voice-music` for an optional `bdiscord_voice` dependency with an in-memory `MusicQueue` starter; `minimal` remains the default. Names may contain ASCII letters, digits, `-` and `_` (the package namespace replaces `-` with `_`) and must not normalize to a reserved Blood keyword. Use `bdiscord new mybot --dry-run` to print the files without writing them, or `--tag <TAG>` to choose another valid Git tag; the default is the `v0.21.0-preview` release tag (use `--tag v0.20.0-preview`, `--tag v0.19.0-preview` or `--tag v0.18.0-preview` for previous published releases on Blood 0.0.30, or `--tag v0.17.0-preview` with Blood 0.0.29 for the earlier release), generated package/README text uses the requested tag, and tag validation rejects invalid Git ref forms and surrounding whitespace. The generated README records Blood 0.0.30 or newer for the default mainline, Blood 0.0.30 for historical `v0.20.0-preview`/`v0.19.0-preview`/`v0.18.0-preview`, documented compiler requirements for the other known historical tags and tag-release-notes guidance for custom tags. Files are staged in a sibling directory and renamed into place only after every write succeeds; failed writes clean up the staging directory and never create a partial project. The command never overwrites existing directories or files and exits 2 on invalid names, tags or usage errors.

The generated manifest pins the `v0.21.0-preview` tag and includes the required Blood 0.0.30 `tls`/`http` dependencies and `source:` grants. After scaffolding, run `blood pkg lock`, `blood check` and `blood run -- try ping`, then follow the steps below for live credentials.

## 0.1 Preview or apply slash command deployment safely (CLI)

`bdiscord deploy` compares local command schemas with a guild's remote commands and is read-only by default; use `--commands`/`--commands-file` (or `deploy_export_commands_file(app(), "commands.json")`) to supply your own application's commands. The built-in CLI registry is only the preview/demonstration default:

```sh
# Offline diff with a deterministic remote fixture (no token or network)
./bdiscord deploy --app 1 --guild 10 --remote "[]" --json

# Live preview using DISCORD_BOT_TOKEN, DISCORD_APPLICATION_ID and DISCORD_GUILD_ID
./bdiscord deploy --json

# Export your project's commands, then explicitly write with the consumer schema
./bdiscord deploy --commands-file commands.json --apply --mode create-only --json
./bdiscord deploy --commands-file commands.json --apply --mode replace --prune legacy --json
./bdiscord deploy --commands-file commands.json --apply --mode replace --bulk-replace --json
```

Preview never writes. Writes require `--apply`; live `--apply` requires `--commands`/`--commands-file` with your schema (the built-in demonstration registry needs explicit `--allow-built-in`). `--prune NAMES` and `--bulk-replace` are explicit opt-ins, and `--bulk-replace` requires `--mode replace` and cannot be combined with `--prune`. Modes are `plan`, `create-only`, `update-only` and `replace` (default for `--apply` and `--bulk-replace`). `--remote`/`--remote-file` fixtures are read-only and never combined with `--apply`. Consumer schemas can be exported directly with `deploy_export_commands_file(app(), "commands.json")` (or `deploy_export_commands_json`) and are fully validated/bounded (1 MiB, 130 commands; malformed/duplicate/invalid input fails exit 2 before writes). The CLI does not dynamically introspect a compiled Blood project. Reports are human-readable or `--json` (including `commands_source`); exit codes are `0` success/help, `1` deployment/API failure and `2` usage/input/validation error. See [DEPLOY-CLI.md](DEPLOY-CLI.md) for flags, safety defaults, report fields and library helpers.

This guide shows the smallest useful Discord Blood bot and the main developer-experience features through the published **v0.21.0-preview** pre-release. Install the package first with [INSTALL.md](INSTALL.md). The published **v0.21.0-preview** pre-release requires **Blood 0.0.30** and explicit `tls.Tls` provider wiring (`tls.Unaudited` in the snippet below); the previous published **v0.20.0-preview**, **v0.19.0-preview** and **v0.18.0-preview** pre-releases also require **Blood 0.0.30**; the earlier published **v0.17.0-preview** requires **Blood 0.0.29**, `v0.16.0-preview` remains on Blood 0.0.26 and `v0.15.0-preview` used Blood 0.0.25. See [release-notes-0.21.0-preview.md](release-notes-0.21.0-preview.md), [release-notes-0.20.0-preview.md](release-notes-0.20.0-preview.md), [release-notes-0.19.0-preview.md](release-notes-0.19.0-preview.md), [release-notes-0.18.0-preview.md](release-notes-0.18.0-preview.md), [MIGRATION.md](MIGRATION.md), [MIGRATION-0.0.30.md](MIGRATION-0.0.30.md), [THREAT-MODEL.md](THREAT-MODEL.md) and [PLATFORM-SUPPORT.md](PLATFORM-SUPPORT.md).

## 0.2 Verified HTTP interactions, Webhook Events, OAuth2 and bounded pagination

These optional endpoints and framework modules from v0.19 remain available and unchanged in v0.21:

- **HTTP interactions:** mount `bdiscord.InteractionHttpApp(bot, config)` on `POST /interactions`; official Blood Ed25519 verification, PING/PONG, shared dispatch and bounded replay/deduplication are handled for you. Handlers must return synchronous callback replies. See [HTTP-INTERACTIONS.md](HTTP-INTERACTIONS.md) and [examples/http-interactions](../examples/http-interactions/README.md).
- **Webhook Events:** mount `bdiscord.WebhookEventHttpApp(config)` on `POST /webhook-events` with a `WebhookEventHandler`; PING and acknowledged events return `204`, failed handlers release the reservation for retry, and dedupe is bounded/process-local (use `WebhookEvent.idempotency_key()` for durable effects). See [WEBHOOK-EVENTS.md](WEBHOOK-EVENTS.md).
- **OAuth2:** use `OAuth2Client` with `OAuth2Pkce` and `OAuth2Callback` separately from bot-token `Rest`; public clients require PKCE, and `role_connections.write` is rejected for public/PKCE flows. See [OAUTH2.md](OAUTH2.md), [ROLE-CONNECTIONS.md](ROLE-CONNECTIONS.md) and [examples/oauth2-tour](../examples/oauth2-tour/README.md).
- **Bounded pagination:** use `Rest.collect_messages` and the other endpoint collectors with `PaginationLimits`; duplicate items, stalled cursors and identical timestamp ties fail closed. See [PAGINATION.md](PAGINATION.md).

All four features are deterministic offline in the test suite; no live Discord, OAuth2 or endpoint-registration operation is performed. See [release-notes-0.21.0-preview.md](release-notes-0.21.0-preview.md) for current limitations and [release-notes-0.19.0-preview.md](release-notes-0.19.0-preview.md) for the original feature details.

## 0.3 Voice audio engine, processing, music framework and audio sources (v0.21)

The v0.21 release adds optional voice/audio/music capabilities in `bdiscord_voice` and the isolated FFmpeg bridge, all disabled-by-default or opt-in where they change playback behavior:

- **Audio engine and sources:** streaming Ogg Opus partial-boundary volume repacking, bounded/primed Ogg file seek, gapless transitions, sample-accurate seek/position, bounded metadata extraction (`AudioMetadata`) and the bounded `AudioSourceProvider.Local` seam; optional `Ffmpeg.probe_metadata` in `bdiscord_voice_ffmpeg`. See [V021-AUDIO-ENGINE.md](V021-AUDIO-ENGINE.md) and [V021-AUDIO-SOURCES.md](V021-AUDIO-SOURCES.md).
- **Processing and overlapping crossfade:** `AudioProcessingConfig` provides gain, fades, shelf equalizer/bass/treble and clipping prevention; opt-in `overlap_crossfade = true` mixes outgoing/incoming tracks with bounded 4-context worst-case capacity. See [V021-AUDIO-PROCESSING.md](V021-AUDIO-PROCESSING.md).
- **Music framework:** playlists, explicit opt-in queue persistence over existing `StateBackend` with restore authorization, queue search/history pagination, restoreable shuffle, per-guild settings, paused/alone inactivity policies, consolidated diagnostics and panel/command improvements. See [V021-MUSIC.md](V021-MUSIC.md) and [MUSIC.md](MUSIC.md).
- The offline `examples/voice-audio` and `examples/music-bot` examples exercise these paths without credentials; production providers remain optional and isolated. No live Discord operation is performed by the test suite.

## 1. Minimal bot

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

On Blood 0.0.30 the package manifest also needs `Dep { name: "tls", source: .Blood, caps: [.Fs] }` when the source names `tls.Unaudited` (and `source:` on root `Grant` entries); see [INSTALL.md](INSTALL.md). `ClientConfig.default()` requests only the `GUILDS` intent. `ClientConfig.guild_bot()` adds guild messages and the privileged message-content intent.

## 1b. Simplified command declarations (M5.2)

The opt-in `@derive(bdiscord.Command)` API generates the canonical `ApplicationCommandSpec` and a typed option decoder from a struct and its doc comments:

```blood
/// Greet a user.
@derive(bdiscord.Command)
pub struct Greet {
    /// The user to greet.
    pub user: bdiscord.UserRef,
    /// Optional greeting text.
    pub message: Option<str>,
}

priv fn greet(ctx: bdiscord.CommandContext, state: bdiscord.StateStore) -> Result<bdiscord.Reply, bdiscord.CommandError> {
    let _ = state.len()
    let args = Greet.from_context(ctx)?
    .Ok(bdiscord.reply("Hello ${args.user.id}"))
}

let bot = bdiscord.Client {}
bot.command_decl<Greet>(greet)
```

Enums declare subcommands and subcommand groups; see [M5.2-COMMAND-DECLARATIONS.md](M5.2-COMMAND-DECLARATIONS.md) and the eight `examples/m52-*` workspace examples. Existing `ApplicationCommandSpec`/`command_spec_typed`/`command`/`slash` APIs remain unchanged.

## 2. Validate configuration and register a typed command

```blood
let config = bdiscord.ClientConfig { log_level: bdiscord.LogLevel.Info }
let report = bdiscord.ClientConfig.check(config)
if !report.ok() {
    std.sys.Stdio.eprintln(report.first())
    return 2u8
}
let bot = bdiscord.Client.new(config)
```

Typed handlers receive `CommandContext` and the bounded `StateStore` explicitly:

```blood
priv fn echo(ctx: bdiscord.CommandContext, state: bdiscord.StateStore) -> Result<bdiscord.Reply, bdiscord.CommandError> {
    let name = ctx.options.text("name")?
    let count = state.increment("echo:${name}", ctx.now_ms, 1u64, 0u64) ?? 0u64
    .Ok(bdiscord.reply("hello ${name} ${count}"))
}

let spec = bdiscord.SlashBuilder.new("echo", "Echo a name")
spec.text_option("name", "Name", true, 64u64)
let _ = bot.slash_typed(spec, echo)
```

`CommandOptions` provides `text`, `optional_text`, `integer`, `number`, `boolean`, `user`, `channel`, `role`, `attachment`, `focused`, `has` and `raw`. Validation failures return `CommandError` with a field name.

## 3. Middleware, checks and cooldowns

```blood
priv fn count_middleware(ctx: bdiscord.CommandContext, state: bdiscord.StateStore) -> Result<(), bdiscord.CommandError> {
    let _ = state.increment("middleware", ctx.now_ms, 1u64, 0u64)
    .Ok(())
}

let module = bdiscord.CommandModule.new("tools")
let _ = module.middleware(bdiscord.Middleware { name: "count", run: count_middleware })
let _ = module.command_typed(spec, bdiscord.Cooldown { ms: 1000u64, scope: "user" }, echo)
let _ = bot.mount(module)
```

Route policy:

```blood
let policy = bdiscord.CommandPolicy {
    cooldown: bdiscord.Cooldown { ms: 1000u64, scope: "user" },
    checks: [
        bdiscord.Check.permission_all(bdiscord.PERM_MANAGE_CHANNELS),
        bdiscord.Check.guild_only(),
    ],
    middleware: [bdiscord.Middleware { name: "count", run: count_middleware }],
}
let _ = module.policy("echo", policy)
```

The same policy can be composed fluently (each helper returns a new value):

```blood
let policy = bdiscord.CommandPolicy.new()
    .cooldown(1000u64, "user")
    .check(bdiscord.Check.permission_all(bdiscord.PERM_MANAGE_CHANNELS))
    .check(bdiscord.Check.guild_only())
    .middleware(bdiscord.Middleware { name: "count", run: count_middleware })
    .defer_ephemeral()
let _ = module.policy("echo", policy)
```

Order is permission → policy checks → module guards → module middleware → route middleware → cooldown → handler. Parameterized component routes also run module guards and middleware before their handler. Rejected checks/middleware do not consume a cooldown. Cooldowns can be inspected with `DispatchState.cooldown_remaining`, `reset_cooldown` and `clear_cooldowns` using a `CooldownKey`.

## 4. Parameterized component routes

```blood
priv fn component(ctx: bdiscord.ComponentContext, state: bdiscord.StateStore) -> Result<bdiscord.Reply, bdiscord.CommandError> {
    let id = ctx.required_param("id")?
    .Ok(bdiscord.reply("component ${id} owner ${ctx.owner_matches()}"))
}

let route = bdiscord.ComponentRoute.new("button", "tour:{owner}:{id}", component)
route.owner_param("owner")
route.require_permission(bdiscord.PERM_MANAGE_CHANNELS)
route.check(bdiscord.Check.guild_only())
let _ = bot.component_route(route)
```

Patterns are colon-delimited; `{name}` captures one segment and a final `*` captures the remainder. Ownership, permission masks and checks are enforced server-side before the handler runs. Custom-id parameters are routing data only; handlers must still verify resource ownership through their own server-side lookups.

Component routes also support the fluent policy style used for commands. `ComponentPolicy` covers ownership, permissions, checks, guards, middleware, cooldown, acknowledgement and private deferred behavior; `ComponentPolicy.from_command(policy)` reuses command policy defaults:

```blood
let policy = bdiscord.ComponentPolicy.new()
    .owner_param("owner")
    .require_permission(bdiscord.PERM_MANAGE_CHANNELS)
    .check(bdiscord.Check.guild_only())
    .middleware(bdiscord.Middleware { name: "audit", run: component_middleware })
    .cooldown(1000u64, "user")
    .defer_ephemeral()
let route = bdiscord.ComponentRoute.new("button", "tour:{owner}:{id}", component)
let .Ok(route) = route.with_policy(policy) else { return }
let _ = bot.component_route(route)
```

Existing `ComponentRoute.owner_param`, `require_permission`, `check`, `cooldown` and direct field assignments remain supported. Denied component interactions stay private (ephemeral) and do not run the handler. Mounting a module preserves the route's policy fields (ownership, permission, cooldown, acknowledgement and private deferred behavior) and prepends module guards/middleware before route guards/middleware.

## 4b. Mentionable options, named permissions, help and typed autocomplete

Named `permissions` replace manual bitfields in command attributes, and `Mentionable` maps a user-or-role option to Discord `MENTIONABLE` with optional resolved snapshots:

```blood
/// Assign a role or member.
@derive(bdiscord.Command)
@bdiscord.Command(name: "assign", permissions: "manage_roles, mention_everyone")
pub struct Assign {
    /// Member or role to assign.
    pub target: bdiscord.Mentionable,
}
```

Help is generated from the registered schema and policy:

```blood
let .Some(text) = bot.command_help("/assign")
let json = bot.command_help_json("assign")
let all = bot.help_json()
```

Typed autocomplete uses a derived command declaring an autocomplete option and a callback with the standard handler signature:

```blood
@derive(bdiscord.Command)
@bdiscord.Command(name: "search")
pub struct Search {
    /// Query to complete.
    @bdiscord.Command(autocomplete: true)
    pub query: str,
}

priv fn search_autocomplete(ctx: bdiscord.CommandContext, state: bdiscord.StateStore) -> Result<bdiscord.Reply, bdiscord.CommandError> {
    let _ = state.len()
    if ctx.focused_is("query") {
        return .Ok(bdiscord.suggestions(["alpha", "amber"]))
    }
    .Ok(bdiscord.suggestions([]))
}

let _ = bot.command_decl_autocomplete<Search>(search, search_autocomplete)
```

Duplicate typed routes are rejected before mutation, and parent permissions/guards/checks/middleware still run before autocomplete handlers. See [COMMAND-HELP.md](COMMAND-HELP.md) and [M5.2-COMMAND-DECLARATIONS.md](M5.2-COMMAND-DECLARATIONS.md).

## 5. Acknowledgement-first deferred plans

Blood function pointers cannot cross the bounded worker queues, so deferred work is a bounded `DeferredPlan` rather than an arbitrary callback:

```blood
priv fn slow(ctx: bdiscord.CommandContext, state: bdiscord.StateStore) -> Result<bdiscord.Reply, bdiscord.CommandError> {
    let plan = bdiscord.DeferredPlan.new()
    plan.edit("Done")
    plan.action("POST", "/channels/2/messages", "{\"content\":\"follow-up\"}")
    .Ok(bdiscord.Reply.defer_plan(plan))
}
```

The worker sends the callback first and applies the plan only after a successful acknowledgement. It never sends a second acknowledgement and never receives the interaction token. Plans are bounded to 8 REST actions and 25 follow-ups.

## 6. Declarative scheduled tasks

```blood
let task = bdiscord.TaskSpec.new("heartbeat", 60_000u64)
task.action("GET", "/gateway/bot", "")
task.timeout(10_000u64)
let _ = bot.task(task)
```

Tasks are bounded to 32 per client and 8 REST actions per task. `TaskScheduler.tick` is non-blocking and only uses `try_send` into the bounded delivery queue, so Gateway heartbeats and urgent acknowledgements are not blocked. Missed intervals are skipped by default; `catch_up` advances from the old deadline one occurrence per tick. `Client.cancel_task(name)` marks a task cancelled for the next tick; `RunControl` stops scheduling at shutdown. Cancellation is cooperative; forced termination is not supported.

## 7. Structured logging and diagnostics

```blood
let record = bdiscord.LogRecord {
    level: bdiscord.LogLevel.Info,
    target: "app",
    message: "started",
    fields: [("token", "secret-token"), ("safe", "ok")],
}
std.sys.Stdio.eprintln(record.redacted().json())
```

`LogRecord.redacted()` replaces values for credential-like field keys (`token`, `secret`, `authorization`, `password`, `passwd`, `pwd`, `cookie`, `url`, `credential`, `key`, `session`, `bearer`, `signature`, `webhook`, `oauth`, `auth` exact/underscore forms, `authentication`, plus `passphrase`, `certificate`, `private`, `mnemonic`, `recovery`, `verifier`, `assertion`, exact `pin`, `otp`, `totp`, `jwt`, `nonce`, `csrf`, `xsrf`, `seed`, `pkce`). **Caller-provided message text is not automatically sanitized**; keep secrets out of `message`. `Client.log` uses the configured `log_level` and sink; default is `Off`. `Client.describe()` and `Client.diagnostics()` are identifier-free static summaries; live run counters are in `RunReport.diagnostics_json`.

## 8. Graceful stop

```blood
let control = bdiscord.RunControl.new()
let report = bot.run_controlled(token, 86_400u64, control)
```

`RunControl.stop()` is cooperative: the Gateway loop exits between socket operations, urgent acknowledgements drain, and the delivery worker stops after its current job. Remaining jobs are reported in `RunReport.unfinished_jobs`; `shutdown_grace_ms` is validated but is not a hard preemption deadline.

## 9. Application permissions

Interaction `app_permissions` is parsed separately from the invoking member's `permissions`:

```blood
let app_can_send = e.app_has_permission(bdiscord.PERM_SEND_MESSAGES)
let policy = bdiscord.CommandPolicy {
    checks: [bdiscord.Check.app_permission_all(bdiscord.PERM_SEND_MESSAGES)],
}
```

`Check.app_permission_all(mask)` requires every bit; `Check.app_permission_any(mask)` requires at least one. Missing, malformed, negative and overflowing bitfields fail closed as 0; Administrator in `app_permissions` implies every application permission. `parse_permission_bits`, `app_permissions`, `default_member_permissions` and `has_app_permission` are available for direct parsing. Member permission checks (`Check.permission_all`/`permission_any`) remain independent.

## 10. Pooled transport, journal state, async logging and shared rate limits

For lower interaction latency and durable runtime state, compose the M1-M6 services in the live path:

```blood
let rate_state = bdiscord.RateLimitState.shared()
provide {
    http.Client.Reactor(http.ClientReactorConfig.default()),
    bdiscord.HttpPoolMetrics.Reactor,
    bdiscord.RateLimits.Shared(rate_state),
    bdiscord.StateBackend.Journal(state_cfg),
    bdiscord.Log.AsyncFile(log_cfg),
    bdiscord.GatewayTransport.Live,
    bdiscord.BackgroundScheduler.Persistent,
    bdiscord.HandlerRuntime.Live(token, runtime_cfg),
    BotRuntime,
} {
    // Fork bdiscord.Log.async_file_worker(LogAsyncRuntime.worker_state().share())
    // inside a scope, call StateBackend.hydrate(now_ms), then run the effectful
    // entry point with pool metrics. Call LogControl.shutdown() and join the
    // worker on exit.
}
```

- **Pooled transport:** `http.Client.Reactor` + `HttpPoolMetrics.Reactor` records connection dials/reuses; `Client.run_report_controlled_effectful_with_pool_metrics` exposes the counters in `RunReport.ack_latency`.
- **Journal state:** `StateBackend.Journal` stores a checksummed snapshot, appends checksummed records, compacts periodically, rotates backups and migrates v0.14.0 JSON on hydrate. Call `StateBackend.hydrate(now_ms)` explicitly before use.
- **Async logging:** `Log.AsyncFile` enqueues redacted records without disk I/O; fork `Log.async_file_worker` in the same scope and call `LogControl.shutdown()` before joining it. `flush()`/`shutdown()` are explicit barriers and must not be called from Gateway/acknowledgement paths.
- **Shared rate limits:** provide `RateLimits.Shared(state)` to coordinate preflight REST and runtime workers in one process.
- **Private storage files:** on POSIX, state/journal/manifest/backup/log files are tightened to `0600`; permission failures fail closed. Windows has no POSIX mode bits and the helpers are no-ops there.
- **Sharding boundaries:** the supervisor accepts at most 64 shards; background scheduling and background workers run only on shard zero; all coordination is single-process only (no cross-process IDENTIFY budget, rate-limit book, presence pacing, scheduler leadership or exactly-once scheduled jobs).

## M3: typed commands, safe deployment and modern components

```blood
// Build and validate a typed command schema.
let spec = bdiscord.ApplicationCommandSpec.new(bdiscord.COMMAND_TYPE_CHAT_INPUT, "guide", "Guide")
spec.contexts = [0u64, 1u64]
spec.name_localizations = [("fr", "Guide")]
let .Ok(command_json) = spec.build() else { ... }

// Planning is read-only by default; writes need explicit opt-in.
let plan = bdiscord.CommandDeploymentConfig.new() // Plan, apply = false
let .Ok(report) = bot.plan_commands(mut api, app_id, guild_id, plan) else { ... }
// Explicit write: CommandDeploymentConfig { mode: .CreateOnly, apply: true }
// Explicit prune: { mode: .Replace, apply: true, prune: true, prune_names: ["old"] }
// Explicit bulk replace: { mode: .Replace, apply: true, bulk_replace: true }

// Command permission edits require a Bearer token.
let bearer = bdiscord.Rest.new_bearer(oauth_token)
let .Ok(perms) = bearer.edit_command_permissions(app_id, guild_id, command_id, permissions) else { ... }

// Interaction metadata and resolved data.
let .Some(event) = bdiscord.event_from("INTERACTION_CREATE", payload, "!") else { ... }
let locale = event.locale
let target = event.resolved_user("42")

// Autocomplete pairs, deferred ephemeral replies and builder-based follow-ups.
let choices = bdiscord.suggestions_pairs([("Commands", "commands"), ("Components", "components")])
let reply = bdiscord.Reply.defer_ephemeral()
let follow = bdiscord.MessageBuilder.new()
follow.content("Done")
let _ = reply.followup_builder(follow, true)

// Components V2: File, Collapsible, Overflow Menu, gallery and thumbnail specs.
let panel = bdiscord.PanelBuilder.new()
panel.text("Release notes")
panel.file("attachment://notes.pdf", true)
let menu = bdiscord.OverflowMenuBuilder.new()
menu.group("Actions")
menu.item("Kick", "kick", false)
panel.section_overflow("Choose an action", menu)
let .Ok(panel_json) = panel.build_checked() else { ... }
```

See `examples/commands-tour` for a complete offline tour. `docs/ENDPOINT-COVERAGE.md` lists command endpoints and permissions; `docs/API.md` documents the new models, builders and validation helpers.

## Limits to know

- `StateStore`: 32 entries, 32-byte keys, 128-byte values; in-memory only; durable persistence is application-owned; cleared rows are zeroed.
- `Client.collect`: at most `MAX_COLLECTORS` (256) collectors per client.
- `RestReply` Show redacts `body` and sanitizes the bucket; read `reply.body` explicitly when needed.
- Parameterized component routes run module and route guards/middleware and module failure handlers; autocomplete evaluates parent checks and middleware.
- `sanitize_terminal` strips C0/C1, bidi, zero-width/format and line/paragraph separator controls, and normalizes invalid UTF-8 while preserving printable Unicode.
- `DispatchState` uses a bounded try-lock; contended dispatch returns `Busy. Try again shortly.` instead of deadlocking. Slow handlers should use `Reply.defer_plan`.
- No arbitrary background callbacks or forced task termination.
- No optional voice/DAVE provider binaries are bundled in core; HTTP interaction/Webhook Events verification uses official Blood Ed25519 primitives but has no independent audit or live endpoint verification; OAuth2 has no per-request local scope verification and token storage is application-owned; bounded dedupe is process-local, not a distributed lock. Command permission edits require a Bearer token; the batch edit permissions endpoint is disabled by Discord.
- v0.15.0-preview is published after offline and focused live verification; the measured live REST median latency reduction was 29.7% (v0.14.0 median 276.5 ms vs v0.15.0 median 194.5 ms, n=40 each), while the 500 ms p95 target is not claimed achieved. The published 0.16.0-preview release is Windows x86-64 offline-verified (736 tests, 57 benchmarks); M7-B focused live verification was executed on 2026-12-29 with live defects fixed and re-verified offline, followed by a final focused guided retest against corrected implementation `e5cabf5`. See [LIVE-VERIFICATION-0.16.0.md](LIVE-VERIFICATION-0.16.0.md). Linux and macOS remain unverified (Linux offline verification was not possible in this environment) and GitHub Actions remains blocked by the existing billing restriction; see [PLATFORM-SUPPORT.md](PLATFORM-SUPPORT.md).
- Live verification is a separate, explicitly authorized step; see [LIVE-VERIFICATION.md](LIVE-VERIFICATION.md).
