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
