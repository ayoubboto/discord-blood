# Detailed command help

`bdiscord` generates detailed help directly from the command schemas and route metadata already
registered on a `Client`. Existing [`Client.help_text()`](API.md#0160-m52-additions-0160-checkpoint)
and `Client.command_metadata_json()` remain unchanged; the detailed helpers are additive:

- `Client.command_help(name) -> Option<str>` — human-readable help for one slash or context-menu
  command. A leading `/` is accepted for slash commands.
- `Client.command_help_json(name) -> Option<str>` — structured JSON for one command.
- `Client.help_json() -> str` — `{"commands":[...]}` for every registered slash/context-menu
  command.
- `command_option_type_name(kind) -> str` and `command_permission_names(mask) -> Vec<str>` —
  reusable formatting helpers.

## Human-readable output

```blood
let .Some(help) = bot.command_help("/search")
std.sys.Stdio.write_out(help)?
```

```text
/search
Search the catalog.

Usage:
  /search query=<string> [limit=<integer>] [archived=<boolean>]

Arguments:
  query (String, required) - Search query.
    choices: All=a, Open=b
    length: 1..40
  limit (Integer, optional) - Maximum results.
    range: 1.0..25.0
  archived (Boolean, optional) - Include archived entries.

Permissions: none
Cooldown: none
```

Help includes command descriptions, generated usage examples, required and optional arguments,
argument types, choices, numeric/length bounds, channel/file types, autocomplete flags,
subcommand groups and subcommands, permissions (numeric mask and bit names), cooldowns, and
optional flags such as NSFW, direct-message permission, contexts and integration types.

## Structured JSON

`Client.command_help_json(name)` returns one object; `Client.help_json()` returns:

```json
{
  "commands": [
    {
      "name": "search",
      "kind": "slash",
      "description": "Search the catalog.",
      "usage": ["/search query=<string> [limit=<integer>] [archived=<boolean>]"],
      "permission": 0,
      "permission_names": [],
      "cooldown_ms": 0,
      "cooldown_scope": "user",
      "nsfw": false,
      "dm_permission": null,
      "contexts": [],
      "integration_types": [],
      "default_member_permissions": "",
      "options": []
    }
  ]
}
```

Each option includes `type` (Discord option kind), `type_name`, `name`, `description`, `required`,
`autocomplete`, `choices`, `channel_types`, nullable bounds/lengths, `file_types` and recursive
`options` for subcommands/groups. Context-menu commands use kind `user_command` or
`message_command` and a usage such as `Apps > Inspect user (user command)`.

## Related APIs

- [Command declarations](M5.2-COMMAND-DECLARATIONS.md)
- [API reference](API.md)
- [Offline simulator and diagnostics](QUICKSTART.md)
