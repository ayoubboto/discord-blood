# API reference (0.8.0 preview candidate)

## Modules and runtime state

See the [workshop](WORKSHOP.md) for complete usage, registration modes and limits.

| Call | Behavior |
| --- | --- |
| `CommandModule.new(name)` | Create a named set of statically compiled handlers. |
| `module.guard(predicate)` | Add an ordered Event → bool guard to the whole module. |
| `module.command(spec, cooldown, handler)` | Attach a SlashBuilder to an Event → Result<Reply,str> handler. Check the result. |
| `module.component(kind,key,handler)` | Add a button, select, modal or autocomplete route. |
| `client.mount(module)` | Validate route collisions and the full command list before committing. |
| `client.unmount(name)` | Remove the routes owned by a configured module. |
| `client.subscribe(kind,key,observer)` | Return a handle for removing an observer with `unsubscribe`. |
| `client.on_failure(handler)` | Map a CommandFailure to safe display text. |
| `client.dispatch_at(mut state,event,now_ms)` | Dispatch with explicit local cooldown state. |
| `client.sync_guild(mut api,app,guild,apply)` | Return CommandChanges with create/update lists and unchanged/written counts. False previews changes. |
| `client.schedule.add(reminder)` | Configure a timed message. Remove by name with `cancel`. |
| `embed.author(name,link)` and `embed.url(link)` | Set an author, optional author link and clickable title. |

## Earlier APIs

[Example modes and permissions](index.md) · [Migration](MIGRATION.md)

## New SDK calls

- `SlashBuilder.group(child)` takes a builder containing direct subcommands. Match the space-separated path in Event.subcommand. A group cannot contain another group.
- `Collector` accepts kind "button" or "select" with exact custom_id, source_message, channel and author. Set an absolute monotonic until_ms and limit 1–100. Event.collected contains button IDs or the first value per menu submission. Event.collection_complete marks the final matching event. Overlapping matches expose the last matching collector snapshot. Normal handlers remain responsible for responding.
- `Rest.upload(channel,name,data)` posts a single binary slice in files[0]. Use a nonempty ASCII basename of up to 128 bytes with letters, digits, dot, dash or underscore. The client caps files at 10 MiB and rejects boundary collisions. Check the HTTP status before assuming delivery.
- `Rest.audit(guild,limit,before)` returns an uncached raw REST reply. Pass 1–100 and an empty string for the first page or an entry ID for the next.
- `Rest.apply_event(t,d)` accepts individual Gateway event names and data. Message changes invalidate channel-specific keys and aggregate searches. Other recognized mutations flush the cache. If you only have an epoch, use sync_epoch. Avoid doing both for each event.
- A retained Rest observes final responses and stores up to 256 route mappings and 256 cooldowns. Shared bucket hashes are scoped by channel or guild. A known wait above 30 seconds returns a local 429 with retry_after_ms. Each client has independent state. Low-level calls and Gateway workers do not share this book.
- `Discovery.parse`, `StartGate` and `Client.run_managed` support the example launcher. It checks available worker slots and an initial budget for all shards, with a local cap of 64 shards and 64 buckets; `max_concurrency` 0 is treated as one bucket, as in `session_start_plan`. Each IDENTIFY consumes a permit, with 5100 ms reserved per bucket. RESUME uses none. Exhaustion stops the affected shard. Refresh discovery before a new launch. No automatic budget renewal, cross-process coordination, or restart of failed tasks is provided.


- `Client.slash(spec, handler) -> Result<(),str>` accepts a SlashBuilder and binds its responder.
- `Client.listen(kind, key, observer)` runs matching synchronous observers before a permitted responder. The observer returns a string to append to Event.notes, or an empty string to skip.
- `Event.actor()` and `Event.selected_user()` return `Option<UserRef>`. Read the snowflake through `.id`. Use the second helper only for single user selectors.
- `Event.guild_ref()`, `Event.channel_ref()`, `Event.message_ref()` return `Option<GuildRef>`, `Option<ChannelRef>`, `Option<MessageRef>`; invalid or missing ids give `.None`.
- `SlashBuilder` enforces required-before-optional option order; `.build()` returns an error otherwise.
- `SlashBuilder.integer_option(name, description, required, low, high)` uses inclusive nonnegative bounds. Boolean and attachment options are also available.

## Client (`client.blood`)
- `Client {}` — `intents`, `prefix` ("!"), `routes`, `builtins`
- `Client.command(name, description, handler)`, `Client.on_command(name, description, argument, permission, handler)`
- `Client.on(kind, key, handler)` — kinds: `button`, `select`, `modal`, `slash`, `prefix`
- `Client.dispatch(Event) -> Option<Reply>`, `Client.commands() -> Result<str, str>`
- `reply(text)`, `ephemeral(text)`, `announce(channel, text)`, `Event.option(key)`

## Builders (`builders.blood`)
- `EmbedBuilder.new()` → `.title`, `.description`, `.color`, `.footer`, `.image`, `.thumbnail`, `.field(name, value, inline)`, `.build()`, `.reply()`
- `RowBuilder.new()` → `.button(id, label, style)`, `.link(label, url)`, `.select(id, placeholder, labels)`, `.user_select(id, placeholder)`, `.build()`, `.reply()`
- `ModalBuilder.new(id, title)` → `.input(id, label, style 1|2, required, max_length)`, `.build()`, `.reply()` (kind 9)
- `PanelBuilder.new()` → `.accent(rgb)`, `.text(s)`, `.separator(divider, spacing 1|2)`, `.section(text, button_id, button_label)`, `.gallery(urls)`, `.build()` (flag 32768), `.reply()`
- `SlashBuilder.new(name, description)` → `.permission(bit)`, `.text_option(name, description, required, max_length)`, `.build()`

## REST (`api.blood`, `discord.blood`)
- `Rest.new(token)`, `.request(method, path, body)`, `.send(channel, Card)`, `.edit(channel, id, text)`, `.delete_message(channel, id)`, `.react(channel, id, emoji)`, `.get_cached(path, now_ms), .clear_cache()`
- `Client.register(mut api, app_id, guild_id)`, `Client.start(seconds, register)`
- `rest_call(RestRequest)` (429 retry, bounded), `rest_call_nowait`, `rate_limit_of`, `retry_after_ms`, `seconds_to_ms`, `backoff_ms`, `jitter_offset`

## Cache (`cache.blood`)
- `Cache.new(cap, ttl_ms)`, `Cache.get(c, key, now_ms)`, `Cache.put(mut c, key, value, now_ms)`

## Permissions (`permissions.blood`)
- `PERM_ADMINISTRATOR`, `PERM_MANAGE_CHANNELS`, `PERM_MANAGE_MESSAGES`, `PERM_MANAGE_ROLES`
- `has_permission(bits, bit)`, `member_permissions(d)`, `valid_id(id)`, `required_permission(name)`, `command_allowed(name, bits)`

Channel overwrite resolution (`models.blood`): `Channel.permissions_for(c, g, m)` follows Discord's
algorithm — guild base permissions (`@everyone` role, member roles, owner Administrator), then the
`@everyone` channel overwrite, then every matching non-everyone role overwrite aggregated (all
denies together, then all allows together, so the result does not depend on role order), then the
member-specific overwrite (deny, then allow). Owner and Administrator bypass every overwrite. A
member or channel whose guild id does not match `g.id` yields 0.

## Public API quickstart

The public API is the set of Blood functions and types another app imports from bdiscord. Everything runs in your process. The bot token stays in the host environment. There is no hosted service or public HTTP endpoint.

## First run

Open the directory containing workspace.blood. Install Blood 0.0.22 and a compatible native linker. Start with apps/hello/package.blood for the dependency declaration and apps/hello/main.blood for the providers required by Client.start. Build the example using the README commands. Run the offline demo before using credentials.

## Add a typed command

Inside apps/hello/main.blood, add this file-level handler.

```blood
priv fn ticket(e: bdiscord.Event) -> bdiscord.Reply {
    bdiscord.ephemeral("Ticket ${e.option("number")}")
}
```

Inside bot(), before its final client expression, add the registration.

```blood
let ticket_spec = bdiscord.SlashBuilder.new("ticket","Look up a ticket number")
ticket_spec.integer_option("number","Ticket number",true,1,9999)
if client.slash(ticket_spec,ticket).is_err() { return bdiscord.Client {} }
```

This example echoes a number privately. It does not connect to a ticket database. Rebuild and use the example's explicit registration mode in a private guild. The same specification supplies the schema and the permission checked during dispatch. Put required options first. Option values arrive as strings, including booleans. Validate inputs again before taking actions.

## Replies and observers

Use one responding route per key. The first matching responder wins. Multiple Client.listen observers can inspect the same event in registration order. Each takes one Event and returns a string. Nonempty strings append to Event.notes in order, so the next listener and the responder can use them. The Verify example labels the context as server or private. They run synchronously, cannot reply, and must stay fast. A denied route returns a private error before observers run. Unmatched events can still reach observers. These callbacks are pure Blood functions with no network provider.

Event.actor() identifies the person interacting. Event.selected_user() requires one valid snowflake. For events decoded from Discord, it also checks that Event.component_type is "5" (User Select). Manually constructed events with no component type preserve the previous behavior. Event.guild_ref(), Event.channel_ref() and Event.message_ref() return typed refs (GuildRef, ChannelRef, MessageRef) or None for a missing or malformed snowflake. Use it only for a known user-select route. The helper does not fetch a Discord member or verify guild membership. Verify is a private acknowledgement demo and grants no role.

## Boundaries

Reuse a Rest instance for repeated cached GETs and supply a consistent millisecond clock. Writes clear the local cache. No cross-process sharing or Gateway synchronization is provided. Avoid caching sensitive data. See API.md for the method list and MIGRATION.md for changed signatures.

This preview has no hosted API, full object model, or guarantee of feature parity with discord.js or discord.py. The offline tests use stubs. Run live checks in an isolated guild before deployment.

## Preview features and live modes

Built from 202dc5396e2102dc7af6a4c6991dad407a051c7f. All SDK, application and test sources are Blood. Run from the workspace root with Blood 0.0.22 and a native linker. No external service is required for offline checks. See TESTING.md.

## Run the example

Build with `blood build --dev apps/hello -o showcase`. On Windows use showcase.exe and the corresponding executable path. Inject a fresh DISCORD_BOT_TOKEN through the environment for any online mode. Keep credentials out of files and command history.

| Mode | Effect |
| --- | --- |
| `./showcase --demo` | Print the Components V2 example offline. |
| `./showcase --smoke` | Read the bot identity. Does not write to Discord. |
| `./showcase --testinglive` | Use DISCORD_GUILD_ID, verify membership, reuse or create testinglive and discord-blood-sdk-tests beneath it. Post a test message, read the newest five, then edit only the new message after checking its author. Leaves the result visible. |
| `./showcase --register` | Upsert the ten example slash commands in DISCORD_GUILD_ID using DISCORD_APPLICATION_ID. This affects the guild, so use a dedicated development app. |
| `./showcase` | Listen for interactions for up to 24 hours. |
| `./showcase --prefix` | Include Guild Messages and Message Content for !quote. Enable the privileged intent in the portal first. The handler prints the command message ID and channel. |
| `./showcase --shard 0 2` | Start shard zero of two in interaction mode. Run each index in a separate process with the same count. |

The live check requires View Channel, Send Messages and Read Message History. Manage Channels is needed to create missing channels. A new category inherits server defaults and may be public. Pre-create a restricted testinglive category for private testing. No permission overwrites or cleanup are performed. Ambiguous matches fail. Do not run concurrent live checks. A partial failure can leave a category, channel or first message behind.

## New API

- `Event.message_ref()` distinguishes a component's nested message ID from the interaction ID. Message events, reactions and prefixes retain the direct message reference. Without a source, it returns None.
- `SlashBuilder.sub(child)` accepts one level of subcommands with parent permissions. `suggest_text` enables string autocomplete. Use `client.on("autocomplete","guide",topics)` and `suggestions(items)`. See apps/hello/main.blood for /guide find and /guide context. Values are decoded as strings. Type 8 responses take up to 25 nonempty suggestions, limited conservatively to 100 bytes each.
- `Guild.parse`, `Channel.parse`, `Message.parse`, `Member.parse` and roles from `Guild.role` produce snapshots. Inspect names, IDs, nicknames, message content and timestamps. Use `Member.display`, `Member.has_role`, `Role.has`, `Channel.send`, `Message.edit` and `Message.link`. Role.has checks one role, without channel overrides or effective member resolution. The preview models cover selected fields.
- `Rest.checked` returns ApiError with kind, HTTP status, Discord code and retry milliseconds. Transport failures have status zero. Older REST methods retain their string errors.
- `Channel.history(mut api, before, limit)` accepts an empty first cursor and a limit of 1–100. Pass the returned page.before to the next call. Stop on an empty cursor. A completely full final page can require one extra empty request.
- `StreamState.ingest` updates a 256-entry, five-minute local display-name cache. It seeds up to 64 channels per guild creation, applies channel updates and deletions, and clears on READY or guild removal. See Event.guild_name and Event.channel_name. This is independent of the REST cache, which invalidates local writes.
- `Collector` matches one author in one channel, deduplicates IDs and accepts at most 100 messages before an absolute deadline in milliseconds. Add it to Client.collectors before starting. Set until_ms from the same std.sys.Clock.now() / 1_000_000 clock. Matching events expose Event.collected. Use one collector per author and channel. Lifecycle: collectors registered before startup survive the initial READY; a later READY starts a replacement session (`StreamState.session_ready()` is true from the second READY on) and the gateway calls `StreamState.cancel_all()`; RESUMED keeps them; `StreamState.sweep(now)` releases expired ids and text and is also called by the idle gateway loop, so expiry does not need another event; `Collector.cancel()` cancels explicitly; a collector becomes complete at its limit; shutdown cancels all collectors. The prefix parser removes the command name from captured prefix text.
- `Client.shard_id` and `Client.shard_count` are checked before connecting. Manual --shard mode manages one session per process. Consult Discord Get Gateway Bot for the recommended count and session start limits. Coordinate identify timing externally. No automatic supervisor or shared cache is included.

## Integration checklist

Use a private test guild. Confirm a private Verify acknowledgement without roles, select someone else in /who, use My ID, submit Feedback, type ver into /guide find, and check /guide context. Test !quote separately in prefix mode. Confirm one response for each interaction. Disconnect and resume in a controlled test. Do not run destructive moderation checks in a community server.

References: [Gateway](https://docs.discord.com/developers/events/gateway), [interactions](https://docs.discord.com/developers/interactions/receiving-and-responding), [application commands](https://docs.discord.com/developers/interactions/application-commands), [messages](https://docs.discord.com/developers/resources/message).

## Implemented and known limitations

Implemented and covered by offline tests: REST calls with typed errors (`Rest.checked`, `transport_stage`
stage labels), REST rate-limit retry with a 30 s ceiling and a nowait path for the Gateway loop,
interaction acknowledgement and deferred-edit workers with bounded FIFO queues, Gateway
heartbeat/identify/resume payloads with a missing-ACK guard, session-start planning
(`SessionStartLimit`, `session_start_plan`), typed models (guild, channel with overwrites, member,
role, message, permissions and role hierarchy), cursor pagination (`Channel.history`,
`Page.next_before`), collectors with cancel/complete/sweep, display-name stream cache with a
`rest_epoch` bridge to the REST cache (`READY`, new messages, reactions, member joins and the
structural events bump it; the clear is local and happens only when `Rest.sync_epoch` sees a changed
epoch), slash/autocomplete builders and subcommands, and purge
planning.

Known limitations:

- No live Discord credentials are used in the test suite: Gateway sessions, command registration
  and moderation actions are covered by offline fixtures and HTTP stubs only.
- `pkg/http` has no WebSocket test double; the Gateway loop is exercised through its worker
  functions (`enqueue`, `respond`, `work`, `callbacks`, `rest_call_nowait`) rather than a fake socket.
- The automatic launcher coordinates one process. It reports aggregate success after all workers finish. Live multi-shard operation remains unverified.
- `Rest.sync_epoch` requires the caller to pass the stream epoch; collectors release their retained
  data on `StreamState.sweep` but keep their entry.
- `pkg/tls` is unaudited.

## 0.7.0 reliability details

- `GatewaySession` (`apps/bdiscord/session.blood`) holds the Gateway protocol state; the socket
  loop in `gateway.blood` only does I/O. `begin(now)` resets per-connection timers and keeps the
  resumable session; `due(now)` returns `"timeout"`, `"lost"`, `"beat"` or `""`; `beat(now)` and
  `hello(token, now)` return the frame to send; `on_frame(root, now)` returns `"identify"`,
  `"resume"`, `"dispatch"`, `"send"`, `"reconnect"`, `"ok"` or `"ignore"`; `on_close(code)`
  returns `"fatal"` or `"reconnect"`; `clear_session()` drops the resumable state;
  `next_backoff(ms)` doubles 1 s → 2 s → 4 s → 8 s, then holds 10 s. RESUME never needs an
  IDENTIFY permit.
- Zero concurrency is one bucket: `SessionStartLimit.parse` maps `max_concurrency` 0 to 1, the same
  value `StartGate.new` and `session_start_plan` use, and `Discovery.parse` therefore accepts it.
- Safe budget refresh: `StartGate.refresh(shard_count, body)` updates `remaining` only when a
  fresh discovery payload matches the shard count and concurrency width (invalid payloads leave
  the gate untouched; a budget below the shard count is accepted because a retry needs one
  session). `refresh_gate(gate, shard_count, body)` does this on the shared gate channel.
  `StartGate.may_retry(attempts)` is true for fewer than `MAX_SHARD_ATTEMPTS` (2) attempts while
  a session remains; `gate_may_retry` applies it on the channel. `--auto-shards` refreshes the
  budget and retries a failed shard at most once.
- Shared rate-limit coordination is by snapshot merge: `Rest.book(api)` copies a client's
  `RateBook`, `RateBook.absorb(a, b)` keeps the latest route mapping, the later deadline per
  bucket and the later global 429 deadline, and `Rest.adopt(api, book)` installs it.
  `RateBook.global_waiting(book, now)` reports an active global 429 deadline. A linear
  `Shared<Mutex<RateBook>>` inside `Rest` was rejected because it would change `Rest`'s value
  semantics.
- Stability bounds: the GET cache holds at most 128 entries (expired entries are dropped on put),
  the Gateway display-name cache at most 256, the interaction dedupe window at most `cap` ids, and
  `try_send` on the worker queues reports saturation without blocking. `StreamState.sweep(now)`
  releases expired collector data without another event.

## 0.7.0 review fixes

- Disconnect semantics: `GW_DISCONNECT_GRACEFUL`, `GW_DISCONNECT_MISSED_ACK`,
  `GW_DISCONNECT_RECONNECT`, `GW_DISCONNECT_TRANSPORT`, `GW_DISCONNECT_INVALID_SESSION`,
  `GW_DISCONNECT_FATAL`; `GatewaySession.close_reason` records why the connection ended and
  `closes_normally(reason)` is true only for a graceful shutdown. The loop sends a normal (1000)
  Close frame only then; every other exit aborts the socket (`WsConn.abort`, peer sees 1006), so
  Discord keeps the session resumable. A 1000/1001 close from the server drops the resumable state
  like 4007/4009.
- Structured run outcome: `RunReport { ok, fatal, invalid, fatal_code, transcript }` and
  `RunReport.retryable()` (false for ok, fatal or invalid); `Client.run_report` returns it while
  `Client.run_managed` keeps its `Result<str, str>` shape. `should_retry(report, ready, gate,
  attempts)` and `gate_should_retry(...)` are the launcher decision: a fatal close (4004,
  4010-4014), invalid configuration, a cancelled delayed launch or an exhausted budget is never
  retried. Classification uses these flags, never the log text.
- Race-safe budget refresh: `StartGate.generation` is bumped by every reservation and accepted
  refresh; `StartGate.refresh(shard_count, body, expected_generation)` applies a discovery payload
  only when the generation captured before the request (`gate_generation(gate)`) is unchanged, so a
  stale or out-of-order response cannot restore consumed permits. Bucket cooldowns are kept; a
  reset-window renewal is accepted at the current generation.
- Rate book merge: `RateBook.absorb(a, b, now_ms)` keeps the later global and per-bucket
  deadlines, never overwrites a live local route mapping, and fills a missing route mapping only
  when no local direct cooldown sits under that key (so a merge can never shorten a wait).
  `Rest.adopt(api, book)` merges the book into the client's own limits and needs `std.sys.Clock`.
  Coordinated across merged books: global 429 deadline, per-bucket deadlines, missing route-bucket
  mappings. Independent per client until merged: everything else; merging is a snapshot, not a
  lock, and gateway worker REST calls (`rest_call_nowait`) keep no book.

## 0.7.0 second review pass

- Run completion: `RunReport` gains `established` (a usable Gateway session — READY or RESUMED —
  was reached during the run) and `completion` (one of `RUN_COMPLETED`, `RUN_STARTUP_FAILED`,
  `RUN_TRANSPORT_EXHAUSTED`, `RUN_CANCELLED`, `RUN_FATAL`, `RUN_WORKER_FAILED`). `ok` is true
  only for `completed`, so a bot that never established a session can never report success.
  `run_completion(RunSignals { fatal, established, stopping, transport_exhausted })` is the
  classification: fatal wins; never established is a startup failure; an established run that
  stopped early (reconnect backoff past the deadline or the IDENTIFY budget running out) is
  transport exhaustion; otherwise completed. `outcome_report(...)` builds the report with `ok`
  derived; `RunReport.cancelled()` is the report of a cancelled launch (not retryable).
  `GatewaySession.established` is set by a READY or RESUMED dispatch and survives reconnects.
- Worker failure merge: `merge_worker_failure(outcome, WorkerStatus { acks_failed, sends_failed })`
  returns the outcome unchanged when both workers joined; otherwise it keeps `fatal`,
  `fatal_code`, `invalid`, `established` and `completion` (a completed run becomes
  `RUN_WORKER_FAILED`), sets `ok` false and appends the failing workers to the transcript. A
  simultaneous worker failure therefore never makes a fatal Gateway failure retryable.
- `RateBook.absorb(a, b, now_ms)` expiration rules: incoming route mappings whose TTL expired at
  `now_ms` (`now_ms >= expires_ms`) are dropped, never renewed; elapsed deadlines
  (`deadline <= now_ms`) and an elapsed global deadline are skipped; a full local route or
  deadline cache keeps its active entries instead of evicting them for snapshot entries.

## 0.7.0 final stabilization pass

- Disconnect classification: `exit_disconnect(cause)` maps a loop exit cause to a disconnect
  reason. Only the empty cause (the loop reached its time budget with no failure) and `"graceful"`
  are graceful; `heartbeat_send_failed`, `identify_budget`, `transport`, `timeout`,
  `missed_ack`, `server_reconnect`, `invalid_session` and `fatal` map to non-graceful reasons so
  the loop aborts the socket (`WsConn.abort`, peer sees 1006). `listen_loop` records an exit cause
  on every break (including a failed outgoing heartbeat frame and an exhausted IDENTIFY budget)
  and maps it once at the close decision; only intentional completion closes with 1000.
- IDENTIFY cooldown exhaustion: when the 5.1 s IDENTIFY cooldown does not fit before the run
  deadline (`identify_after >= deadline`), the loop sets `transport_exhausted` before breaking:
  an established session is `RUN_TRANSPORT_EXHAUSTED`, a run that never established a session is
  `RUN_STARTUP_FAILED`, and an intentional completion is `RUN_COMPLETED`.
- Local rate-limit deadline expiration: `RateBook.deadlines` uses `ttl_ms: 0`, so a deadline's
  expiry is its value, not `expires_ms`. `RateBook.absorb` prunes elapsed local deadlines
  (`prune_deadlines`) and counts active deadlines by value (`live_deadlines`) before its capacity
  checks: expired local deadlines free capacity, mixed active/expired caches preserve every
  active cooldown, an expired direct-route cooldown no longer blocks a valid incoming route
  mapping, and active cooldowns are never shortened or evicted.

## Live verification (0.7.0)

Verified against Discord with a dedicated test bot and server (Windows x86-64, Blood 0.0.22): bot
authentication (`GET /users/@me`), read-only guild access (`GET /users/@me/guilds`), Gateway
WebSocket connection and HELLO, IDENTIFY with the GUILDS intent only, READY, session
establishment, two heartbeat acknowledgements in 120 seconds, graceful shutdown (normal close at
the time budget) and `RunReport` `completion=completed`. Still unverified live: reconnection and
RESUME, live multi-sharding, uploads, moderation, `--sync`, `--upload-demo`, `--audit-count` and
`--auto-shards`.

## 0.8.0 review fixes

- Interaction callback compatibility (`dispatch_at`, `reply_valid_for`): an interaction reply is
  validated against the interaction that produced it before any cooldown slot is written.
  Slash commands may answer with 4 (message), 5 (deferred message) or 9 (modal). Update callbacks
  6 and 7 edit the source message, so they are valid only for button/select components and for
  modal submissions that carry a source message; a modal submission cannot open another modal (9).
  Autocomplete answers only 8 with a `choices` array of at most 25 entries, each with a non-empty
  name and a string or number value. Callback data must be one JSON object; malformed JSON is
  rejected. Deferred callbacks 5 and 6 may omit `data`. An invalid interaction reply becomes one
  safe ephemeral fallback through the failure hook (`handler`/`empty_reply`), consumes no cooldown
  and is acknowledged at most once per interaction id. Silent non-interaction handlers are
  unchanged.
- `RunReport.close`: how the last Gateway socket was released — `CLOSE_NONE`, `CLOSE_ABORTED` (no
  close frame, so the session stays resumable) or `CLOSE_REQUESTED` (a 1000 close frame was sent
  through `http.WsConn.close`). That call returns no status, so a graceful run records only that
  the close was requested: `completion=completed` never implies a confirmed close handshake.
  `merge_worker_failure` preserves `close`.

## Live verification (0.8.0)

Automated live run on Windows x86-64 (Blood 0.0.22, dedicated test bot and guild, temporary
Blood-only harness outside the repository): 16 PASS, 0 FAIL, 1 UNVERIFIED, exit code 0.

- Production Gateway loop (`Client.run_report`): HELLO, IDENTIFY, READY, 3 heartbeat
  acknowledgements in 110 s and `RunReport` `ok=true` `established=true` `completion=completed`.
- Separate test loop (`GatewaySession` + `http.WsConn`): controlled socket interruption and a
  `RESUMED` dispatch after reconnect. Production-loop reconnection and RESUME were not verified
  live; this loop is not the shipped `listen_loop`.
- REST: bot identity and application id, guild/channel isolation, embed create/read/edit,
  dry-run guild sync with zero writes (`create=1 update=0 unchanged=0 written=0`), scheduled
  reminder delivered and cancelled reminder absent.
- Offline dispatch: private permission denial, channel cooldown wait and expiry.
- UNVERIFIED: the WebSocket close handshake. `http.WsConn.close` returns no status, so a graceful
  run records only `RunReport.close = close_requested`.

Interactive workshop run on the same day (temporary launcher outside the repository, hidden token
input, ids not recorded): 12 PASS, 0 FAIL. Preflight identity and scope, single-command
registration of `/notice` only, live `/notice` publication, embed rendering, the **Got it** button,
the private acknowledgement, the 30 s channel cooldown and its expiry, a listener restart, the
previously created button answering after the restart, mention suppression and cleanup of only the
created command. Interactions outside the authorised guild and channel were dropped before
dispatch.

Still unverified live: production-loop reconnection and RESUME, multi-sharding, the repository
showcase registration path (`--workshop-register`), moderation and upload paths.
