# 0.4.0 to 0.6.0

Use Event.id for acknowledgement and Event.message_ref() for the source message. Expect None for slash commands without source messages. The example now requires --prefix for !quote. The default keeps privileged intents disabled. Re-register the example in a test guild to use /guide. See API.md for standalone shard processes and live testing.

# Migrating from 0.3.0 to 0.4.0 preview

## 0.4.0 maintenance pass (additive)

- `SlashBuilder` now rejects a required option after an optional one. Reorder options (required first) or `.build()` returns an error.
- New typed accessors `Event.guild_ref()`, `Event.channel_ref()`, `Event.message_ref()` (listeners.blood). Existing `Event.guild`, `Event.channel`, `Event.id` strings are unchanged.
- No existing function signature changed.


Keep a named REST instance with `let api = bdiscord.Rest.new(token)`. REST requests and writes now take a mutable receiver. Replace `client.register(api, app, guild)` with `client.register(mut api, app, guild)`. Update wrappers to accept mutable REST clients. Cached snapshots clear before writes even when a request fails. Gateway changes and writes from other instances require manual invalidation or TTL expiry.

Keep existing command and button handlers. Use `client.slash` for new typed commands. Register changed schemas again in a test guild, especially the CLI purge count and thread permissions. The CLI bulk overwrite replaces existing guild commands.

# Migrating from 0.2.0 to 0.3.0

Nothing from 0.2.0 was removed.

- `Card`, `modal()`, `ephemeral()`, `reply()`, `announce()` keep working.
- New: `EmbedBuilder`, `RowBuilder`, `ModalBuilder`, `PanelBuilder` (Components V2),
  `SlashBuilder` — each ends with `.build()` (JSON) or `.reply()` (`Reply`).
- `slash_commands_json()` now emits `{"type":1,...}` objects through `SlashBuilder`; `channel`,
  `role` and `purge` include `default_member_permissions`.
- `Rest.new(token)` now owns a `Cache`; use `Rest.get_cached(path, now_ms)` for GETs you repeat
  (60 s, 128 entries).
- The example bot (`apps/hello`) gained `/status`, `/verify`, `/who`, `/language`, `/classic`,
  `/legacy`; `/panel` is now a Components V2 container.
