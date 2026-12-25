# Migrating to 0.8.0

Existing command, slash, on, listen and dispatch calls continue to work for legacy routes. Rebuild both applications from source. New fields have defaults. Exhaustive struct destructuring may need a rest pattern. Modules are opt-in. Keep one DispatchState per offline session when testing throttled commands. The Gateway worker supplies that state automatically.

The original showcase registration is separate from the workshop. The new --sync-plan mode reads Discord metadata and --sync-changes writes only changed or missing managed commands. The original --sync retains its full upsert behavior. No new intents are required for the workshop. Review the [workshop guide](WORKSHOP.md) before making any live changes.

Review fixes in this preview are additive: interaction replies are validated against the interaction that produced them (slash accepts 4, 5 and 9; components accept 4, 5, 6, 7 and 9; a modal submission cannot open another modal and accepts 6/7 only with a source message; autocomplete answers only 8 with a valid `choices` array of at most 25 entries; callback data must be one JSON object). A handler that previously returned an unusable callback now gets one safe ephemeral fallback and consumes no cooldown. `RunReport` gained `close` (`CLOSE_NONE`, `CLOSE_ABORTED`, `CLOSE_REQUESTED`) with a default, so existing `RunReport` literals keep working; `completion=completed` does not imply a confirmed close handshake. `Client.sync_guild` rejects a malformed remote option tree before any write.

## 0.6.1 to 0.7.0 preview

Gateway protocol state now lives in `GatewaySession`; `listen_loop` is I/O only and no public call
changed shape. `max_concurrency` 0 is normalized to one bucket everywhere (parse, plan, gate,
discovery). A failed `--auto-shards` shard is refreshed and retried at most once. To share rate
limits between retained `Rest` clients, merge books with `Rest.book` / `RateBook.absorb` and
install them with `Rest.adopt`.

This pass changes three 0.7.0 signatures (none were in 0.6.x): `StartGate.refresh` now
takes the expected generation (read `gate_generation(gate)` or `gate.generation` before requesting
discovery); `RateBook.absorb` takes `now_ms` (route mappings are stamped at that time); `Rest.adopt`
merges into the client's book and needs `std.sys.Clock` instead of replacing it. `Client.run_managed`
keeps its signature; `Client.run_report` returns a structured `RunReport` (fatal/invalid flags) and
`listen_loop` aborts the socket instead of closing 1000 on recoverable disconnects.

Keep existing single-shard launch commands. Re-register the example once to use the new /guide sdk group. Use --sync only if repeated command upserts on startup are intentional. Registration stops on failure and earlier writes can remain. Avoid running manual shards alongside --auto-shards.

Existing collectors default to messages. For components set kind, custom_id and source_message as well as channel, author, limit and until_ms. A retained Rest may now wait before requests to a limited bucket. Check for HTTP 429 even when transport succeeds. Existing sync_epoch callers can continue unchanged.

## 0.6.0 to 0.6.1 preview

- Supply valid IDs for the guild, member and channel when computing permissions. A channel missing guild_id can occur in nested responses. When the parent guild is known, set the channel guild field from that trusted context. Unknown and conflicting guild contexts return zero permissions or false for hierarchy checks.
- For wire events, use a User Select for selected_user(). Use values for string, role, channel and mentionable menus. Unnamed interactions and unsupported component types are ignored. A tokenless payload no longer reserves its ID in the live deduplication window.
- Cache entries expire when the supplied clock reaches their deadline. READY, new messages, member joins and reaction changes now advance the cache epoch. Keep the last value returned by Rest.sync_epoch per client and synchronize before a cached read. A changed epoch clears that client's complete cache. High-traffic channels may see more cache misses. The cache is local to the process.
- The example now uses the SDK version constant in its live report. No new intents or commands are required.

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

The second review pass adds `RunReport.established` and `RunReport.completion` (and the
`RUN_COMPLETED`, `RUN_STARTUP_FAILED`, `RUN_TRANSPORT_EXHAUSTED`, `RUN_CANCELLED`, `RUN_FATAL`,
`RUN_WORKER_FAILED` constants); `ok` is true only for `completed`. Build reports with
`outcome_report(RunSignals { .. }, completion, fatal_code, transcript)` or
`RunReport.cancelled()` rather than a bare `RunReport { .. }` literal, and combine worker join
results with `merge_worker_failure(outcome, WorkerStatus { .. })`.

The final stabilization pass adds `exit_disconnect(cause)` (exit cause -> disconnect reason; the
socket loop now records a cause per exit and maps it once before the close decision). No signature
in this pass changed: `RateBook.absorb`, `run_completion`, `outcome_report`,
`merge_worker_failure` and `Client.run_report` keep their shapes, and `RateBook.deadlines` keeps
`ttl_ms: 0` (its expiry is the stored deadline value, which `absorb` now prunes and counts).
