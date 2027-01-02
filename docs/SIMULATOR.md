# Offline simulator, inspect and doctor

> **Status:** included in the published `v0.21.0-preview` and `v0.20.0-preview` pre-releases (baseline in previous published `v0.19.0-preview` and `v0.18.0-preview`), with scoped autocomplete simulation flags and script support. Requires **Blood 0.0.30**.

The simulator exercises registered slash commands, component routes and scripts without a bot
token, gateway connection or HTTP request. It is intended for command authoring, CI checks and
deterministic offline tests.

## CLI

```sh
bdiscord try <command> [options] [--button|--select|--modal|--autocomplete] [--json]
bdiscord inspect [--json] [--app ID] [--guild ID] [--remote JSON|--remote-file PATH]
bdiscord doctor [--json]
```

`try` options:

| Option | Purpose |
| --- | --- |
| `--subcommand PATH` | Slash subcommand path, for example `"role add"`. |
| `--option key=value` | Slash option; repeat for multiple options. |
| `--button`, `--select`, `--modal`, `--autocomplete` | Simulate a component or autocomplete interaction instead of a slash command. |
| `--focused OPTION` | Focused option name for `--autocomplete`. |
| `--value VALUE` | Select value (repeat for multi-select input) or partial value for `--autocomplete` (at most once for autocomplete; duplicates are a usage error). |
| `--field key=value` | Modal field; repeat for multiple fields. |
| `--source-message ID`, `--origin-id ID` | Component source/origin ids. |
| `--user ID`, `--guild ID`, `--channel ID` | Invoking user, guild and channel context. |
| `--permissions N` | Member permission bitfield (decimal). |
| `--now MS` | Deterministic clock for cooldown checks. |
| `--rest-status N` | Classify planned REST actions as confirmed/failed/not_sent (`0` = not sent). |
| `--script JSON`, `--script-file PATH` | Run a JSON array of interaction steps. |
| `--json` | Emit structured JSON with diagnostics. |

`--help`/`-h` is available at the top level and on `try`, `inspect` and `doctor`.

### Exit statuses

| Code | Meaning |
| --- | --- |
| `0` | Success, `inspect`/`doctor`, help, or every step in a script succeeded. |
| `1` | A simulated interaction or script step failed (including a missing route or cooldown). |
| `2` | Usage or input error: missing command name, missing flag value, malformed numeric flag, unknown option/extra argument, unknown simulator command, or an unreadable script/remote file. |

## Scripts

Scripts are a JSON array. Each step is an object; `kind` defaults to `slash`.

```json
[
  { "kind": "slash", "name": "search", "subcommand": "items", "options": { "query": "a" } },
  { "kind": "button", "name": "confirm:1", "source_message": "10", "origin_id": "20", "user_id": "100" },
  { "kind": "select", "name": "pick:1", "values": ["a", "b"] },
  { "kind": "modal", "name": "feedback:1", "fields": { "name": "Ada" } },
  { "kind": "autocomplete", "name": "search", "subcommand": "items", "focused": "query", "value": "al", "options": { "limit": "5" } }
]
```

Steps may also set `permissions`, `now_ms`, `guild`, `channel` and `rest_status`. One
`DispatchState` is shared across the script so cooldowns advance deterministically with `now_ms`.
A malformed script or unknown step kind produces a failed report.

## Structured diagnostics

`SimulatorResult` (and every script step) includes:

- `status`: coarse classification, one of `ok`, `validation`, `denied`, `guard`, `cooldown`,
  `capacity`, `missing` or `error`.
- `error_kind`: precise failure source (`missing`, `permission`, `validation`, `user`, `guard`,
  `cooldown`, `capacity`, `handler`, `cancelled`, `context`, `state_required` or `script`).
- `error_field`: safe validation field name when known (for example `query` or `subcommand`).
- `retry_ms`: cooldown delay in milliseconds, `0` otherwise.
- `suggestion`: bounded, actionable hint derived from the registered schema/route policy.
- Existing `reply_kind`, `reply_data`, `error`, `actions`, `followups`, `edit_original` and
  `delete_original` fields remain unchanged.

`reply.error_kind`, `reply.error_field` and `reply.error_retry_ms` are attached directly by the
route rejection helpers on ephemeral fallback replies. They are internal metadata and are never
serialized to Discord. Failure classification therefore remains correct even when an application
registers a custom `on_failure` message renderer.

**Legacy fallback:** replies without explicit `Reply.error_kind` are classified only when they
are ephemeral interaction replies whose content exactly matches a recognized default failure text
(`Missing permission.`, `This command is unavailable here.`, `This component is unavailable here.`,
`Try again in <N> ms.`, `Busy. Try again shortly.`, or `Command unavailable.`). The matching
structured `error_kind` and cooldown `retry_ms` are then populated. Explicit metadata always wins,
and ordinary user messages containing similar phrases or non-ephemeral replies remain `ok` with
empty diagnostics.

| Route or handler failure | `status` | `error_kind` |
| --- | --- | --- |
| No matching route/component | `missing` | `missing` |
| Permission bitfield or component ownership | `denied` | `permission` |
| `CommandError.validation`, missing/invalid option, unknown subcommand | `validation` | `validation` |
| `CommandError.user` | `validation` | `user` |
| Route check/guard, component guard, guard middleware | `guard` | `guard` |
| Route or handler cooldown | `cooldown` | `cooldown` |
| Capacity limit | `capacity` | `capacity` |
| `CommandError.internal`, cancelled, context/state failures | `error` | `handler`/`cancelled`/`context`/`state_required` |

### Suggestions

Suggestions are deterministic and limited to registered route names, schemas and simple typo
matching:

- **Unknown command/component:** nearest command name (`Did you mean /search?`) or available
  command/pattern list.
- **Missing or invalid options:** required option usage and allowed choice values from the
  command spec.
- **Subcommands:** nearest subcommand path (`Did you mean subcommand \`role add\`?`) or available
  subcommand paths.
- **Permissions:** required permission names and bitmask (`Requires permission MANAGE_MESSAGES;
  pass --permissions 8192.`), or component ownership with `--user`.
- **Guards/checks:** required guild/DM context, route/component permission check mask, or a
  guard/middleware hint.
- **Cooldowns:** retry delay and deterministic `--now` target.

### JSON

`--json` emits one object. `try --script ... --json` emits `{ "ok": bool, "steps": [...] }`.
Each result object contains the diagnostic fields alongside the existing reply/action fields:

```json
{
  "ok": false,
  "status": "denied",
  "kind": "slash",
  "name": "search",
  "reply_kind": 4,
  "reply_data": "{\"content\":\"Missing permission.\",\"flags\":64}",
  "error": "",
  "error_kind": "permission",
  "error_field": "",
  "retry_ms": 0,
  "suggestion": "Requires permission MANAGE_MESSAGES; pass --permissions 8192.",
  "edit_original": "",
  "delete_original": false,
  "actions": [],
  "followups": []
}
```

## Inspect and doctor

- `bdiscord inspect` prints help/routes/components and a read-only offline deployment plan;
  `--remote JSON` or `--remote-file PATH` supplies a deterministic remote command list.
- `bdiscord doctor` prints configuration/route diagnostics. `DoctorEnvironment` carries only
  presence booleans for credentials; token, application-id and guild-id values are never read
  or printed. `doctor_hints(bot, env)` returns actionable, secret-free hints (missing env names,
  config field/code/message issues, missing routes, sharding and privileged intents); `doctor_json`
  includes them in a `hints` array and `doctor_text` prints safe `config issue:`/`hint:` lines.
- `simulator_main(app)` lets an independently compiled consumer expose its own `Client` route
  factory without dynamic loading. `simulator_exec_words(words, app)` is the testable seam.

## Limitations

- Everything is offline: no token, gateway, HTTP, live Discord validation or real rate limits.
- `--rest-status` only classifies planned `RestAction`/`DeferredPlan` entries; it never performs a
  request.
- Suggestions are best-effort hints for registered metadata; handlers that reject without a
  structured `CommandError` field/message receive only a generic hint.
- Message matching fallbacks exist for legacy string-returning handlers; new typed handlers and
  route policies populate structured metadata.
