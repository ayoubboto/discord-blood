# Architecture

Discord Blood is a Blood-native Discord SDK and bot CLI. The previous published `v0.16.0-preview` release is integrated on Blood 0.0.26 and adds M4 Gateway event coverage/intents/cache, M5 collector/developer APIs, M5.1 offline `try`/`inspect`/`doctor` simulator, M5.2 opt-in derive-based command declarations, M6 security/reliability/compatibility/performance/platform hardening and M7-A/M7-B consistency/package/live-verification work on top of the 0.16.0 M0-M3.1 work. The current published `v0.17.0-preview` pre-release (released from `feat/voice-audio-0.17.0`; based on `develop/0.17.0` at `8ce1147`, `origin/main` merged at `4f0edd6`; rollback branch `rollback/develop-0.17.0-blood-0.0.28` preserves `8ce1147`) targets Blood 0.0.29 and retains explicit `tls.Tls` capability/provider wiring (pure-Blood `tls.Unaudited` default, optional official `tls.awslc` opt-in), the same core architecture and optional native provider boundaries, with owned `Option<std.os.Fd>` stream descriptor storage in pure voice and semantic numeric command-schema comparison. M6 enforces derived option choices/bounds at decode time, rejects duplicate module slash registration, redacts direct `LogRecord` Show/json and CLI response text, rejects percent-encoded REST traversal and keeps the existing networking defaults after an isolated assessment. M7-A narrows traversal checks to the REST path component so encoded query parameters remain usable, reconciles command-permission/OAuth2 wording, upgrades the separate standalone bot and prepares local release archives plus an internal live-verification harness; M7-B executes focused live verification, fixes derived-command runtime dispatch and public deferred-ephemeral replies, and publishes `v0.16.0-preview`. The 0.13.1 hotfix keeps the 0.13.0 architecture and hardens authorization, input validation, logging and transport boundaries. The 0.13.2-preview toolchain compatibility release keeps the same architecture and updates the workspace lock to Blood 0.0.25 (historical). The 0.14.0-preview release adds the effectful runtime, durable `StateBackend`, effectful logging and background jobs while preserving the existing pure APIs. The 0.15.0 M1 checkpoint adds acknowledgement latency/pool metrics and deadline-aware acknowledgement processing. The 0.15.0 M2 checkpoint adds atomic rate-limit reservations, bounded global pacing and opt-in multiple acknowledgement workers (default remains one). The 0.15.0 M3 checkpoint adds an opt-in append-only journal state backend with checksummed records, periodic snapshots, retained backups, recovery and advisory per-operation locking. The M3 follow-up rejects stale journal writers by revalidating snapshot sequence and journal size under the operation lock and records the latest snapshot sequence in a checksummed manifest. The 0.15.0 M4 checkpoint replaces whole-file log rewrites with bounded appends and adds an opt-in asynchronous file logger with a bounded queue and dedicated worker. The 0.15.0 M5 checkpoint adds single-process shard supervision, bounded restart policies, cooperative shutdown, presence updates with outbound Gateway pacing, shared in-process rate-limit coordination, shard-zero-only scheduled work, scheduler readiness failure handling and bounded async logging queue diagnostics. The 0.15.0-preview release (M6) adds application-permission parsing and checks separate from member permissions, broader credential-key redaction, owner-only POSIX permissions for private state/journal/log files, and the standalone bot's combined pooled transport, journal state, async logging and shared rate-limit composition. The 0.16.0 M1 checkpoint adds bounded structured API errors, reusable cursor pagination and additive model expansion while preserving legacy APIs and literals. The 0.16.0 M2 checkpoint expands REST coverage for users/DMs, guild message search, modern pins, thread options, typed webhooks, invite target users, applications, voice and guild extras, with a documented endpoint coverage matrix. The 0.16.0 M3 checkpoint adds typed application command CRUD and permissions, Bearer-token REST auth, read-only-by-default safe command deployment with explicit write/prune/bulk-replace opt-ins, interaction metadata/resolved-data accessors, autocomplete/deferred/follow-up/modal helpers, and the remaining Components V2 builders (File, Collapsible, Overflow Menu, Menu Action Item) with raw component validation.

Gateway deliveries are routed through `Client.dispatch_at` with a `DispatchState` owned by `StreamState`. Interaction deduplication precedes dispatch. Slash/context routes evaluate permission, route checks, guards, middleware, cooldown and then the handler. Parameterized `ComponentRoute` handlers evaluate permission, route checks, module guards, module middleware, route guards, route middleware, ownership and then the handler. Autocomplete evaluates the parent slash command's permission, guards, checks and middleware before the autocomplete route. The callback and delivery workers remain separate bounded queues. The reminder and task schedulers run after heartbeat processing on an established connection and only attempt non-blocking admission to the message queue. Command list comparison and REST writes run outside the Gateway loop.

| Module | Responsibility |
|---|---|
| `client.blood` | `Client`, `ClientConfig`, `Event`, `Reply`, route registration, dispatch, slash metadata, interaction scope |
| `events.blood` | Voice-state and presence event models |
| `context.blood` | Typed `CommandContext`/`EventContext`, `CommandOptions`, `CommandError`, `Check`, `Middleware`, `ComponentRoute`, `DeferredPlan`, `RestAction` validation |
| `command_decl.blood` | Opt-in `@derive(bdiscord.Command)` declarations, `CommandAttrs`, `CommandOptionRules`, generated schema/decoder and checked option helpers |
| `state.blood` | Fixed-size lock-protected `StateStore` (32 entries, 32-byte keys, 128-byte values); cleared rows are zeroed |
| `state_backend.blood` | Durable `StateBackend` service: in-memory, whole-file JSON and opt-in checksummed append-only journal with snapshots, backups, recovery and private file modes |
| `file_security.blood` | Owner-only POSIX file permission helpers (`PRIVATE_FILE_MODE`, `secure_file_mode`, `secure_existing_file`); no-op on Windows |
| `modules.blood` | `CommandModule`, module guards/middleware/failure handlers, route policy preservation, cooldowns, dispatch locking, component route matching |
| `views.blood` | Owner-bound in-memory pagers held by `DispatchState` |
| `forms.blood` | Modal schema and submission validation |
| `listeners.blood` | Observers, typed event references and subscriptions |
| `stream.blood` | Event ingestion, collectors, display-name cache, REST epoch bridge |
| `gateway.blood` | Gateway WebSocket loop: identify/resume, heartbeat, reconnect decisions, presence pacing, built-in handlers, trusted resume URL validation |
| `session.blood` | Deterministic `GatewaySession` state machine and `RunReport` (including identifier-free `diagnostics_json`) |
| `presence.blood` | Presence payload validation, `GatewayPacer` outbound pacing, runtime presence queue and `GatewayPresence` service |
| `cluster.blood` | `StartGate`, `Discovery`, bounded shard discovery/retry helpers and `ShardSupervisorReport` diagnostics |
| `supervisor.blood` | Single-process shard supervisor, `ShardClientFactory`, per-shard reports and aggregate diagnostics |
| `transport.blood` | Injectable `GatewayTransport` service and `GatewayTransport.Live` (`http.WsConn`); mutex held only around connection slots; closed slots removed; structured redacted errors |
| `gateway_bridge.blood` | Optional linear `GatewayBridge` / `GatewayBridgeService` seam delivering raw voice state/server signals (credentials redacted in `Show`) and bounded outbound Opcode 4 frames through the existing Gateway loop; existing run entry points provide `None`, bridge-aware entry points consume a caller handle |
| `../bdiscord-voice/` (optional package) | `bdiscord_voice`: `VoiceManager`, per-guild lifecycle, injectable `VoiceTransport`/`VoiceUdp` services with live `http.WsConn`/`std.sys.Net` layers, voice handshake/heartbeat/resume/backoff, IP Discovery, bounded outbound queue, `VoiceCommandRuntime` bounded typed command queue for effectful `AppHandlers`, DAVE provider seam, redacted diagnostics and fail-closed media boundary |
| `../bdiscord-voice-dave/` (optional package) | `bdiscord_voice_dave`: official `discord/libdave` v1.3.0 provider (`LibDave.Live`), dynamic library loading and SHA-256/protocol verification, discard-only native log sink, explicit native session ownership, DAVE opcodes 21–31 handling and fail-closed media probe; never linked into core or pure voice packages |
| `workers.blood` | Bounded acknowledgement and delivery workers (channels) |
| `delivery.blood` | Thread-safe delivery counters and unfinished-work accounting |
| `ack_metrics.blood` | Acknowledgement queue-wait/HTTP-duration metrics, optional HTTP pool metrics and credential-free diagnostics |
| `worker_limits.blood` | Shared per-run rate books with atomic reservations and no lock held across network calls |
| `rate_limits.blood` | Shared `RateLimits` service, book isolation and deadline-aware reservation helper |
| `api.blood` | `Rest` facade, cache, rate book, registration, start helpers, multipart requests with optional audit reason |
| `discord.blood` | REST transport, path validation, JSON helpers, payload builders, terminal sanitization, redacted `RestReply` Show |
| `ratelimit.blood` | Rate-limit header parsing, fractional delays, jittered backoff |
| `cache.blood` | Bounded TTL `Cache` |
| `limits.blood` | Per-client `RateBook`, bucket/in-flight reservation accounting, global pacing and snapshot merge |
| `logging.blood` | `LogLevel`, `LogRecord`, `Logger`, expanded credential-key redaction, diagnostics |
| `log_layers.blood` | Effectful `Log.File`, `Log.Stdio` and opt-in `Log.AsyncFile` layers, rotation, drop counters, flush/shutdown barriers, private file modes |
| `background_jobs.blood` | Bounded background scheduler, persistent scheduler layer and dedicated worker loop |
| `tasks.blood` | Bounded declarative `TaskSpec` scheduler |
| `schedule.blood` | Bounded in-memory reminders |
| `lifecycle.blood` | Configuration validation, lifecycle hooks and cooperative `RunControl` |
| `permissions.blood` | Permission bits, `has_permission`, application/default permission parsing, `valid_id`, command permissions |
| `purge.blood` | Snowflake age checks and single-vs-bulk purge planning |
| `interactions.blood` | Bounded duplicate interaction tracking and acknowledgement acceptance |
| `builders.blood` | `EmbedBuilder`, `RowBuilder`, `ModalBuilder`, `PanelBuilder`, `SlashBuilder`, `ContextMenuBuilder`, `MessageBuilder`, `MenuActionItem`, `OverflowMenuBuilder`, `MediaGalleryItem`, `ThumbnailSpec`, `CollapsibleBuilder` |
| `components_validation.blood` | Raw message/component validation for Components V2 and legacy payloads, incompatible combinations and limits |
| `commands.blood` | Typed application command models/CRUD, command permissions, Bearer-only permission edits and safe deployment planning/execution |
| `messages.blood` | Classic `Card` and single-input modal helper |
| `attachments.blood` | `Attachment`, `FileUpload`, multipart uploads and kept-attachment edits |
| `webhooks.blood` | Webhook execution/management with token redaction and token validation |
| `management.blood` | Guild/channel/member/role management, overwrites and hierarchy helpers |
| `moderation.blood` | Bans, bulk bans, timeouts, pruning and bulk deletion |
| `audit.blood` | Typed audit-log parsing |
| `automod.blood` | AutoModeration models, builders and endpoints |
| `guild_settings.blood` | Welcome screen, widgets, vanity URL, templates, onboarding, integrations and incidents |
| `stage_soundboard.blood` | Stage instances, soundboard sounds, application emojis and sticker packs |
| `monetization.blood` | Entitlements, SKUs and subscriptions |
| `channels.blood` | Channel/message reads, pins, typing, crossposting, thread members, computed permissions, voice status, following and Group DM recipients |
| `threads.blood` | Threads and forum posts |
| `polls.blood` | Polls and voters |
| `reactions.blood` | Reaction management |
| `invites.blood` | Invite lookup, creation, deletion and listing |
| `expressions.blood` | Guild emoji and sticker management, including hardened sticker multipart creation |
| `scheduled_events.blood` | Scheduled events and subscribers |
| `sync.blood` | Read-before-write command synchronization (legacy `SyncMode` preserved) |
| `cluster.blood` | Shard start gate, discovery parsing and retry policy |
| `models.blood` | Guild, channel, member, role, message, permission, user/application, resolved-data and `ApiError` models |
| `errors.blood` | Bounded credential-safe `ApiError`/`FieldError` parsing, code names, redaction and typed JSON REST helpers |
| `pagination.blood` | Generic `CursorPage`, concrete page types, bounded page parsers and existing-endpoint page helpers |
| `users.blood` | User lookup/settings, current-user guilds, DMs/group DMs and user connections |
| `search.blood` | Guild message search options, results and 202 indexing handling |
| `guild_extras.blood` | Guild counts, channel positions, role/member permissions, role member counts, current-member edit and add-member |
| `voice.blood` | Voice regions and voice-state endpoints |
| `pins.blood` | Modern `/messages/pins` pagination and pin/unpin helpers |
| `applications.blood` | Current application settings and activity-instance lookup |
| `main.blood` | CLI command implementations and tests (library package) |
| `apps/bdiscord-cli/main.blood` | Process entry point for the `bdiscord` executable |
| `apps/bdiscord-bench/bench.blood` | Native benchmarks for SDK hot paths |

## Dispatch and authorization

- **Slash/context routes:** permission bitfield, route `Check`s, guards, middleware, cooldown, handler, reply validation. A denied route returns a private error before observers run.
- **Parameterized component routes:** permission mask, route `Check`s, module guards, module middleware, route guards, route middleware, `owner_param`, handler, reply validation. `Client.mount` copies module guards, middleware and failure handler onto each component route while preserving route-level guards and middleware after module-level ones. Custom-id parameters are routing data only; handlers must still verify resource ownership and authorization through server-side lookups.
- **Exact component routes:** `Client.on` / `CommandModule.component` routes use the normal route path; module guards and middleware apply when mounted through a module.
- **Autocomplete:** parent slash permission, guards, `Check`s and middleware are evaluated before the autocomplete route; cooldown is not consumed by autocomplete.
- **Pagers:** `db:p:` button clicks are owner/guild/channel/origin/message-bound and handled before module routes, permission checks, cooldowns and observers.

## Following a deferred reply

The callback worker acknowledges the interaction before handing the job to the work queue. A full queue skips the command and triggers a "Busy" edit. Both edit paths use `deliver_edit` in [workers.blood](../apps/bdiscord/workers.blood). [DeliveryMetrics](../apps/bdiscord/delivery.blood) records the acknowledgement and edit separately. A single interaction can therefore have a successful acknowledgement, a saturated queue and a failed edit.

The rate book uses the latest applicable deadline across the direct route, mapped bucket and global limit. `Rest.perform` observes every attempt, including a 429 that is later retried, so shared books do not miss cooldowns. An in-flight response can reveal a bucket after a route has already received a 429; keeping the direct deadline effective prevents an early retry.

## Rate-limit reservations

M2 makes rate-limit admission atomic before HTTP. Each `RateBook` holds bounded bucket state (`RATE_BUCKET_CAP` = 256), bounded in-flight reservations (`RATE_IN_FLIGHT_CAP` = 1024) and a per-book global pacing window (default 50 requests/second). `RateBook.reserve` runs under the book's lock, checks the legacy cooldown, global window and route bucket, decrements known remaining capacity and records an in-flight reservation with an id, bucket epoch and window start. HTTP is always sent outside the lock.

`RateBook.complete` reconciles a confirmed reply with `min` and the bucket epoch, so out-of-order responses from an older window cannot restore consumed capacity. `complete_ambiguous` releases only the in-flight count and never refunds capacity because the request may have reached Discord. `cancel` is the only refund path and is used only when no request was sent. Unknown buckets are probed one at a time per route; a response reveals the bucket mapping and capacity. Bot, interaction-callback and webhook books stay isolated. `Rest.perform_shared`, `worker_http`, `HandlerRuntime.request_once` and `ack_http` use reservations; `rate_limit_acquire` waits outside the lock only while the required wait fits the caller's deadline. Multiple acknowledgement workers are opt-in through `RuntimeConfig.ack_workers` (default 1, range 1..=4).

## Durable state journal

M3 adds `StateBackend.Journal(config)` as an opt-in alternative to the whole-file rewrite backend. The base path holds a CRC32-framed version-2 snapshot (`{"version":2,"seq":N,"entries":[...]}`); mutations append CRC32-framed records (`put`, `remove`, `prune`, `clear`) to `<path>.journal`. Each record carries a monotonically increasing sequence number. When the journal reaches `journal_compact_records` or `journal_max_bytes`, the backend writes a new snapshot, rotates retained backups (`<path>.bak`, `<path>.bak.1`, ... up to `journal_backups`) and truncates the journal. A v0.14.0 version-1 JSON file at the base path is detected on hydrate, backed up and migrated to the version-2 snapshot format.

Hydrate validates checksums, JSON shape, bounds and sequence continuity. A trailing incomplete record is treated as an interrupted unacknowledged append and truncated; stale records at or below the snapshot sequence are ignored and compaction is completed. A missing primary snapshot can be recovered from the newest valid retained backup plus the journal when the sequence is contiguous. Complete corrupt records, checksum mismatches, sequence gaps and incompatible versions fail closed and are never overwritten. `HydrationReport` reports `recovered`, `truncated_bytes`, `migrated`, `journal_records` and `backup_used`.

Each hydrate or mutating operation takes an advisory exclusive lock through `std.sys.Fs.try_lock_path`; contention returns `StateError { kind: "locked" }`. The lock is held only for the operation, not across idle periods, and is advisory: it coordinates cooperating processes using the same backend and does not claim guarantees beyond Blood's filesystem locking. With `journal_sync = true` (default), journal appends and snapshot/backup writes flush with `SyncMode.Stable`; with `journal_sync = false`, writes use atomic rename/append without `fsync` and are not power-loss durable. Snapshot and backup replacement is atomic via rename; journal appends are serialized under the advisory lock and recovered from incomplete tails.

## Non-blocking logging

M4 changes synchronous `Log.File` from whole-file rewrite to bounded append: the layer tracks the active file size, validates an existing file once, rotates at `max_bytes` and appends each redacted JSON Lines record. `Log.File` remains synchronous and must not be used on Gateway or acknowledgement paths.

`Log.AsyncFile(config)` is the opt-in non-blocking path. `emit` only enqueues a redacted line into a bounded queue under a short mutex; the dedicated `Log.async_file_worker` task performs file appends and rotation outside the mutex and publishes counters back under a short lock. Queue saturation, closed state, invalid config, oversized records and filesystem/rotation failures increment `dropped`; filesystem/config failures set `last_error`. `LogControl.queued()` and `LogControl.capacity()` expose the bounded queue length and configured capacity. `LogControl.flush()` waits until records enqueued before the call are processed, and `LogControl.shutdown()` stops accepting records, drains the queue and waits for the worker. Both are explicit barriers and must not be called from Gateway/acknowledgement paths. The background scheduler loop signals readiness after its first tick and the effectful run waits for that signal before entering the Gateway loop; a restore failure signals readiness failure and the run fails closed with `invalid` while joining all workers.

## Sharding, presence and coordination boundaries

M5 requirements were verified against the official Discord Gateway documentation: shard count comes from `GET /gateway/bot`; Discord assigns guilds with `(guild_id >> 22) % num_shards`; each shard supports up to 2500 guilds; `max_concurrency` defines IDENTIFY buckets; IDENTIFY is limited to 1000 calls per 24 hours globally (RESUME excluded); close codes 4004 and 4010-4014 are non-reconnectable while 4007/4008/4009 are reconnectable; Gateway sends are limited to 120 per connection per 60 seconds; presence updates are limited to 5 per 20 seconds; opcode 3 carries `since`, `activities`, `status` and `afk`, and bots may set activity `name`, `state`, `type` and `url`.

M5 adds a single-process shard supervisor. All shards in one process share one `StartGate` (IDENTIFY concurrency buckets and session budget), one ambient `RateLimits` service, one ambient `BackgroundScheduler` and one cooperative `RunControl`. Each shard has independent `GatewaySession` state and its own `RunReport`; `ShardSupervisorReport` aggregates counters and keeps per-shard reports. Discovery validates `GET /gateway/bot` against a bounded shard count (1..=64), rejects explicit counts below Discord's recommendation and requires enough session starts for the resolved count. Retries refresh discovery through the generation-checked gate and are bounded by `max_restarts`; fatal closes and invalid configuration stop all shards cooperatively. RESUME consumes no IDENTIFY permit.

Presence updates are validated opcode 3 payloads. `GatewayPacer` coalesces pending updates and enforces the 5-per-20-seconds presence window and the 120-per-60-seconds Gateway send window per connection. Heartbeats, IDENTIFY and RESUME are always sent immediately and are never delayed by presence pacing; presence sends use a deadline capped before the next heartbeat and failures are counted as dropped. Background scheduling and background workers run only on shard zero; reminders and scheduled tasks were already shard-zero-only, preventing duplicated scheduled jobs and repeated side effects inside one process.

**Cross-process limitation:** none of this coordination crosses process boundaries. Separate processes have independent IDENTIFY gates, rate-limit books, presence pacing and scheduler state. There is no cross-process lock, leader election, shared IDENTIFY budget or exactly-once scheduled-job guarantee; persistent scheduler state may duplicate jobs across processes. Manual shard processes must coordinate IDENTIFY externally.

## Application permissions and private storage

M6 parses interaction `app_permissions` into `Event.app_permissions` separately from `member.permissions`. `Check.app_permission_all`/`Check.app_permission_any` and `Event.app_has_permission` evaluate the application's computed permissions in the interaction context; member permission checks remain independent. Missing, malformed, negative and overflowing bitfields fail closed as 0, and Administrator in `app_permissions` implies every application permission. `default_member_permissions` parses command-object defaults for callers that need them; an explicit `"0"` restriction is distinguished from an absent field by inspecting the JSON field directly.

`LogRecord.redacted()` covers additional credential-like keys (`passphrase`, `certificate`, `private`, `mnemonic`, `recovery`, `verifier`, `assertion`, exact `pin`/`otp`/`totp`/`jwt`/`nonce`/`csrf`/`xsrf`/`seed`/`pkce`). Caller-provided `message` text remains unsanitized.

Private storage files are tightened to POSIX `0600` through `file_security.blood`. `Log.File`/`Log.AsyncFile` apply the mode to the opened log descriptor; `StateBackend.File` and `StateBackend.Journal` apply it to created files and to existing state, journal, manifest and retained backup files on hydrate. A permission failure fails closed (`permission failed`) rather than continuing with a world-readable file. Windows has no POSIX mode bits, so the helpers are no-ops there. The standalone bot composes `http.Client.Reactor` + `HttpPoolMetrics.Reactor`, `StateBackend.Journal`, `Log.AsyncFile` (with a forked worker and shutdown/join) and `RateLimits.Shared` in its live path; the 64-shard bound, shard-zero-only scheduling and single-process coordination limits above still apply.

## Security boundaries

- The bot token is read from the configured environment variable and is sent only in the `Authorization` header and Gateway IDENTIFY/RESUME frames over TLS. It is not written to files or logs by the SDK.
- Interaction tokens stay in worker job paths in memory; `Delivery` is not printable and `RunReport` diagnostics contain counters only. `RestReply` Show redacts the response body and sanitizes the bucket. `AckLatencyMetrics` and `HttpPoolSnapshot` contain counters/buckets only, never interaction ids, tokens, paths or bodies.
- `LogRecord.redacted()` redacts credential-like field keys, and `LogRecord` Show/json redact those fields directly; caller-provided `message` text is not automatically sanitized. CLI response bodies use `redact_sensitive_text`. Raw payload helpers (`Reply.followup_data`, `edit_original_data`, `DeferredPlan.edit_data`, `Rest.request`, etc.) are the caller's responsibility.
- Private state, journal, manifest, backup and log files are tightened to owner-only POSIX permissions where supported; permission failures fail closed. Windows has no POSIX mode bits and the helpers are no-ops there.
- `sanitize_terminal` strips C0/C1 controls, DEL, bidi controls, zero-width/format controls and line/paragraph separators, and normalizes invalid UTF-8 while preserving printable Unicode; CLI output sanitizes API-derived text and successful response bodies.
- REST paths reject raw and percent-encoded traversal/separators, C0/C1 control characters and backslashes; webhook tokens reject path/query characters; `Rest.get_cached` does not cache `/webhooks/` or `/interactions/` paths; `GatewayTransport.Live` rejects non-Discord or non-`wss://` gateway URLs. See [THREAT-MODEL.md](THREAT-MODEL.md).
- `StateStore` is fixed-size in-memory; collectors are capped at `MAX_COLLECTORS` (256); worker queues, caches, rate books, tasks and deferred plans are bounded.
- `pkg/tls` and `pkg/crypto` are unaudited. There is no HTTP interaction signature verification or audio receive/recording. Blood 0.0.27/0.0.28 removed `http.ClientTls`, `tls.UnauditedStore`, `http.ClientTls.Native` and `http.Client.ReactorWithTls`; the SDK's live Gateway/Voice transport and HTTP client layers require an explicit `tls.Tls` provider (`tls.Unaudited` pure-Blood in CLI/tests/examples, or optional official `tls.awslc`/`crypto.awslc` with pinned static archives; `tls.Disabled` fails closed). No custom cryptography or weakened certificate/hostname/encryption checks were introduced. Optional 0.17.0 voice/music packages provide offline-verified RTP/media transport encryption, bounded audio playback, official libdave v1.3.0 DAVE operations and official libopus 1.6.1 encoding; M7-B minimal live verification was recorded at `ac2734b` under Blood 0.0.26 on dedicated test resources (DAVE negotiated/ready, encrypted outbound generated-tone media was audible, clean bounded shutdown/cleanup), the accepted M7-C Phase C short encrypted playback smoke test passed at `3709e5f` under Blood 0.0.28 (DAVE protocol 1, encrypted audible synthetic tone, bounded clean shutdown); no live operation was performed under Blood 0.0.29, M7-C Phase D is paused, and broader M7-C controls/reconnect/second-participant/multi-guild live behavior remain unverified. Command permission edits require a Bearer token (`Rest.new_bearer`); the batch edit permissions endpoint is disabled by Discord.
