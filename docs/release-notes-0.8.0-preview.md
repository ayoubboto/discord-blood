# Discord Blood v0.8.0-preview — Developer Experience

Discord Blood is a Discord SDK and bot CLI written entirely in Blood. Version 0.8.0-preview adds
the developer-facing pieces a bot needs after the transport works: command modules, scoped
cooldowns, observers, scheduled reminders, a guild sync preview and richer embeds. All SDK code and
every regression test remain Blood; there is no new runtime dependency.

## Highlights

- **Command modules** — `CommandModule` (`apps/bdiscord/modules.blood`) mounts slash commands,
  buttons, selects, modals and autocomplete routes atomically. A module owns its routes, can be
  unmounted and remounted, runs ordered guards before the handler and rejects late collisions
  without committing earlier routes.
- **Cooldowns and safe failures** — `Cooldown` / `DispatchState` / `dispatch_at` enforce
  user-, channel- or guild-scoped cooldowns with exact expiry and a bounded 4,096-entry table.
  `CommandFailure` and `Client.on_failure` turn failures into fixed private messages; handler
  error text is never echoed. Only a successful reply consumes a cooldown slot.
- **Interaction callback validation** — every interaction reply is validated against the
  interaction that produced it before a cooldown is written: slash commands accept 4, 5 and 9;
  components accept 4, 5, 6, 7 and 9; a modal submission cannot open another modal and accepts
  6/7 only with a source message; autocomplete answers only 8 with a valid `choices` array of at
  most 25 entries; callback data must be one JSON object. Deferred 5 and 6 may omit `data`. An
  invalid reply becomes one safe ephemeral fallback and consumes no cooldown.
- **Observers** — `Client.subscribe(kind, key, handler)` returns a handle for
  `Client.unsubscribe`; legacy `listen` observers stay installed.
- **Scheduled reminders** — `Schedule` (`apps/bdiscord/schedule.blood`) keeps up to 32 in-memory
  reminders, delivers mention-safe messages on shard zero after READY or RESUMED, coalesces
  repeats and drops a fired one-shot explicitly instead of using a deadline sentinel.
- **Guild sync preview** — `Client.sync_guild(mut api, app, guild, apply)` compares the managed
  commands with the guild's commands and, with `apply = false`, reports `create`/`update`/
  `unchanged`/`written` without writing. Remote option trees are validated structurally first;
  a malformed remote command returns `malformed remote command` and issues no POST. Unrelated
  commands are never pruned.
- **Builders and example** — `EmbedBuilder.author(name, link)` and `EmbedBuilder.url(link)`, a
  community notice board example (`apps/hello/workshop.blood`) with offline demos
  (`--workshop-demo`, `--workshop-schema`, `--schedule-demo`) and the workshop guide
  (`docs/WORKSHOP.md`).
- **Honest close reporting** — `RunReport.close` (`CLOSE_NONE`, `CLOSE_ABORTED`,
  `CLOSE_REQUESTED`) separates run completion from a confirmed WebSocket close handshake:
  `http.WsConn.close` returns no status, so a graceful run records only that a 1000 close frame
  was requested.

## Review fixes in this preview

1. `Schedule.tick` no longer uses `due_ms == std.u64.MAX` as its removal marker.
2. `Client.sync_guild` validates the remote option tree (`valid_remote_options`) before planning
   any write.
3. The sequential HTTP test provider installs a transport error for unscripted requests instead
   of replaying its last reply (test fixture only).
4. Interaction replies are validated per interaction context (see above).
5. `RunReport.close` records how the last socket was released; `merge_worker_failure` preserves it.

## Verification

- Windows x86-64, Blood 0.0.22, native engine: `blood check` ok, `blood lint` 0 findings,
  **206 native tests** passed (0 failed, 0 skipped, 0 refused) — 150 from 0.7.0 preserved, 21 from
  the 0.8.0 candidate, 12 review regression tests, 3 independent-review tests, 19
  interaction-callback tests and 1 close-reporting test. Both development builds succeed.
- Automated live run against Discord (dedicated test bot and guild, temporary Blood-only harness
  outside the repository): 16 PASS, 0 FAIL, 1 UNVERIFIED, exit code 0.
  - Interactive workshop run on the same day through the temporary launcher: 12 PASS, 0 FAIL —
    preflight identity/scope, single-command `/notice` registration, live `/notice` publication,
    embed rendering, **Got it** button, private acknowledgement, 30 s cooldown and expiry, listener
    restart, the old button still answering after the restart, mention suppression and cleanup of
    only the created command.
  - Production Gateway loop (`Client.run_report`, shipped `listen_loop`): HELLO, IDENTIFY, READY,
    3 heartbeat acknowledgements in 110 s, `RunReport` `ok=true` `established=true`
    `completion=completed`.
  - Separate test loop (`GatewaySession` + `http.WsConn`): controlled socket interruption and a
    `RESUMED` dispatch after reconnect. **Production-loop reconnection and RESUME were not
    verified live.**
  - REST: bot identity and application id, guild and channel isolation, embed create/read/edit,
    dry-run sync with zero writes (`create=1 update=0 unchanged=0 written=0`), scheduled reminder
    delivered and cancelled reminder absent (unique per-run marker).
  - Offline dispatch: private permission denial, channel cooldown wait and expiry.
  - UNVERIFIED: the WebSocket close handshake (`http.WsConn.close` reports no status).
- Full records: `docs/TESTING.md`, `docs/API.md` (Live verification 0.8.0).

## Upgrade notes

See [docs/MIGRATION.md](MIGRATION.md). Existing command, slash, `on`, `listen` and `dispatch`
calls keep working. New fields have defaults; modules are opt-in; keep one `DispatchState` per
offline session for throttled commands.

## Still unverified

Production-loop reconnection and RESUME, live multi-sharding, the repository showcase registration
path (`--workshop-register`), moderation and upload paths, and the WebSocket close handshake
(`http.WsConn.close` returns no status). `pkg/tls` remains unaudited. GitHub Actions does not run
for these commits (account billing lock); the same commands pass locally.
