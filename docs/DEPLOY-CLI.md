# Safe CLI command deployment and diff

`bdiscord deploy` previews or applies the built-in CLI slash commands
(`slash_commands_json()`) through the SDK safe deployment planner. It is guild-scoped and
read-only by default.

```sh
bdiscord deploy [--guild ID] [--app ID] [--dry-run] [--apply] [--mode MODE] \
  [--prune NAMES] [--bulk-replace] [--json] [--remote JSON|--remote-file PATH] \
  [--commands JSON|--commands-file PATH]
```

## Safety defaults

- **Preview is the default.** Omitting `--apply` calls the read-only planner (`plan_commands`)
  and never writes. `--dry-run` is explicit preview and cannot be combined with `--apply`.
- **Writes require `--apply`.** Apply uses the SDK deployment path with `apply = true` and a
  non-plan mode. The SDK still validates every write, mode and opt-in.
- **`--prune NAMES` is explicit.** `NAMES` is a comma-separated list of remote command names
  (repeat `--prune` to add more). Only listed remote commands that are not present locally are
  planned for deletion. Unlisted remote commands are preserved. Preview with `--prune` is
  read-only and useful for reviewing the deletion diff.
- **`--bulk-replace` is explicit.** It requires `--mode replace`, cannot be combined with
  `--prune`, and replaces the guild command list with one bulk overwrite request. It is never
  enabled by default.
- **Remote fixtures are read-only.** `--remote JSON` and `--remote-file PATH` supply a
  deterministic remote command list for offline diffing (with BOM stripping for files). They do
  not require a token, never perform HTTP, and cannot be combined with `--apply`.
- **Your own command schemas:** `--commands JSON` and `--commands-file PATH` replace the default
  built-in CLI command registry with a consumer-defined command JSON array (the same format as
  `Client.commands()`). This works for preview and explicit apply; BOM is stripped from files.
  `--commands` and `--commands-file` are mutually exclusive. Without either flag, the built-in
  `slash_commands_json()` set is used.
- **Guild scope only.** The CLI requires valid application and guild ids (flags or
  `DISCORD_APPLICATION_ID` / `DISCORD_GUILD_ID`). Global deployment is not exposed here.
- **Credentials stay in the environment.** Live preview/apply reads `DISCORD_BOT_TOKEN` only for
  the REST client; token values are never printed or included in reports. Offline fixtures never
  read a token.

## Modes

| Mode | Behavior |
| --- | --- |
| `plan` | Read-only comparison; preview default. Never valid with `--apply`. |
| `create-only` | Creates missing commands; changed existing commands are reported as `schema_diff` collisions. |
| `update-only` | Updates existing commands; missing local commands are reported as `missing_remote` collisions. |
| `replace` | Upserts creates and updates without deleting unrelated commands; default for `--apply` and `--bulk-replace`. Bulk overwrite is still a separate `--bulk-replace` opt-in. |

Mode names are case-insensitive; `_` is accepted in place of `-`.

## Using your own application commands and project

`bdiscord deploy` supports arbitrary consumer-defined command schemas; the built-in CLI command
registry is only the default. Export your project's local command array from `Client.commands()`
(the same JSON used for Discord command registration) to a file, then preview and apply it:

```blood
// Example export helper in your project (run once or as a build/deploy step).
let bot = app()
let .Ok(json) = bot.commands() else { ... }
let _ = try { std.sys.Fs.write("commands.json", std.bytes.of_str(json))?; true } catch { std.sys.IoError { .. } => false }
```

```sh
# Read-only preview of your project's commands against the guild
bdiscord deploy --app "$DISCORD_APPLICATION_ID" --guild "$DISCORD_GUILD_ID" \
  --commands-file commands.json --json

# After reviewing the diff, explicitly apply only creates
bdiscord deploy --app "$DISCORD_APPLICATION_ID" --guild "$DISCORD_GUILD_ID" \
  --commands-file commands.json --apply --mode create-only --json
```

Inline JSON works too for tests and CI fixtures: `--commands '[{"type":1,"name":"ping","description":"Ping"}]'`.
Arrays may contain chat-input, user and message context-menu commands in the standard Discord
schema accepted by `ApplicationCommandSpec.parse`. The report shows `"commands_source"` as
`built-in`, `inline` or `file` (and human output shows `commands=...`).

The CLI does not dynamically load or introspect a compiled Blood project/binary; it needs the
exported JSON array or inline JSON. In-process applications can instead call the library helper
`deploy_run_commands(bot, mut api, app, guild, options)` with their constructed `Client` directly,
without exporting JSON.

## Examples

Offline preview against an empty remote list (no token or network):

```sh
bdiscord deploy --app 1 --guild 10 --remote "[]"
```

Offline JSON diff with an explicit prune preview:

```sh
bdiscord deploy --app 1 --guild 10 --remote-file remote.json --prune legacy,old --json
```

Live read-only preview using environment ids:

```sh
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=1 DISCORD_GUILD_ID=10 bdiscord deploy --json
```

Explicit apply:

```sh
# Create only (existing changes become collisions)
bdiscord deploy --apply --mode create-only --json

# Update only
bdiscord deploy --apply --mode update-only --json

# Upsert creates/updates, then explicitly delete only named remote commands
bdiscord deploy --apply --mode replace --prune legacy,old --json

# Explicit bulk overwrite (cannot be combined with --prune)
bdiscord deploy --apply --mode replace --bulk-replace --json
```

## Output

Human output starts with the operation (`deploy preview` or `deploy apply`), scope, ids, mode and
fixture flag, followed by summary and execution counters, grouped command items, collisions and an
optional safe error summary.

`--json` reports:

- `ok`, `planned`, `apply`, `dry_run`, `mode`, `scope`, `application_id`, `guild_id`, `fixture`,
  `commands_source`
- `bulk_replace`, `bulk_replaced`
- `planned_operations`, `created_count`, `updated_count`, `unchanged_count`, `deleted_count`,
  `concurrent_upserts`
- `written`, `attempted`, `confirmed`, `failed`, `ambiguous`, `unattempted`, `error`
- `created`, `updated`, `unchanged`, `deleted`, `preserved`, `replaced` arrays with
  `name`/`kind`/`remote_id`/`action`/`status`
- `collisions` array with `name`/`kind`/`reason`/`remote_id` (`schema_diff`, `type_mismatch`,
  `missing_remote`, `concurrent_upsert`)

Reports contain only safe command metadata and counters; no credentials, token-bearing URLs or
raw response bodies are emitted.

### Exit statuses

| Code | Meaning |
| --- | --- |
| `0` | Help, successful preview, or report with no failures/ambiguous operations (`ok = true`). |
| `1` | Deployment/API/runtime failure (for example HTTP failure, failed write, ambiguous write or report with safe `error`). |
| `2` | Usage/input/validation error: bad flags or flag values, missing/invalid application or guild id, read-only fixture combined with `--apply`, unreadable fixture file, invalid mode/opt-in combination, or a missing token on the live path. |

## Library helpers

The same behavior is available from `bdiscord`:

- `DeployCliOptions` / `DeployCliOptions.new()`
- `deploy_mode_name(raw)`, `deploy_effective_mode(options)`
- `deploy_parse_args(words) -> Result<DeployCliOptions, str>`
- `deploy_config(options) -> Result<CommandDeploymentConfig, str>`
- `deploy_client_from_commands_json(json) -> Result<Client, str>`, `deploy_local_client()` and
  `deploy_commands_source(options)`
- `deploy_run_commands(bot, mut api, app, guild, options) -> Result<CommandDeploymentReport, ApiError>`
- `deploy_report_json(report, app, guild, options)` and `deploy_report_text(report, app, guild, options)`
- `deploy_exec_words(words) -> u8`, `deploy_usage()`

`bdiscord deploy` is also listed in the CLI `--help` output. The existing
`Client.plan_commands`/`deploy_commands` APIs remain unchanged.

## Limitations

- The CLI deploys the built-in CLI command set by default; consumer-defined schemas must be
  supplied through `--commands`/`--commands-file` (exported from `Client.commands()` or written as
  standard command JSON). The CLI cannot dynamically load a compiled Blood project or binary.
- No manifest, rollback, cleanup plan or global deploy is provided by this CLI command; use the
  production example or SDK planners for those workflows.
- Offline fixtures never apply writes and do not validate Discord-side permission overwrites.
- No live Discord operation or hosted CI run is performed by the offline tests; REST behavior is
  covered with deterministic stubs.
