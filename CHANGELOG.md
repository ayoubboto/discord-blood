# Changelog

## 0.8.0 preview candidate — Developer experience

- Mount command modules atomically, guard related handlers and detach observers by handle.
- Apply scoped cooldowns and turn command errors into safe private replies.
- Add linked embed titles and authors, a stable button route and a community notice example.
- Preview guild command changes and optionally upsert differences without pruning unrelated commands.
- Schedule bounded, mention-safe reminders on shard zero.
- Validate interaction replies per interaction context (slash, component, modal, autocomplete) before a cooldown is written; invalid replies get one safe ephemeral fallback.
- Report how the Gateway socket was released (`RunReport.close`) separately from run completion.
- Add 21 native tests and [offline examples](docs/WORKSHOP.md).
- Verified on Windows x86-64 (Blood 0.0.22): check passed, 0 lint findings, 206 native tests passed, both development builds, all CLI demos and `--probe` HTTP 200. Automated live run against Discord: 16 PASS, 0 FAIL, 1 UNVERIFIED (WebSocket close handshake), 3 production heartbeat acknowledgements, RESUME/RESUMED through a separate test loop. Interactive workshop run: 12 PASS, 0 FAIL (preflight, single-command `/notice` registration, publication, embed, button, private acknowledgement, cooldown and expiry, listener restart, button after restart, mention suppression, cleanup). Production-loop reconnection was not verified live. See the [release notes](docs/release-notes-0.8.0-preview.md) and [Testing](docs/TESTING.md).

## 0.7.0 — Gateway & SDK Evolution

- Add grouped slash commands, scoped component collectors and startup upserts.
- Add automatic shard discovery to the example and coordinate IDENTIFY permits inside a process.
- Require valid HELLO and dispatch envelopes, track requested heartbeat acknowledgements and restrict resume hosts.
- Remember observed REST cooldowns, support channel-specific invalidation, upload one binary attachment and read audit pages.
- Exercise WebSocket fragmentation, control frames, grouped dispatch and HTTP requests offline. See the [developer guide](docs/index.md).
- Extract `GatewaySession` (session.blood) from the socket loop so the protocol state machine is
  driven deterministically by tests (HELLO timeout, duplicate/invalid HELLO, missing ACK,
  server-requested heartbeat, sequence/duplicate dispatch, invalid session, 4007/4009/fatal,
  backoff, RESUME without a permit).
- Normalize `max_concurrency` 0 to one bucket in `SessionStartLimit.parse` (consistent with
  `StartGate.new`, `session_start_plan`, `Discovery.parse`); add safe budget refresh and bounded
  failed-shard recovery (`StartGate.refresh`, `may_retry`, `MAX_SHARD_ATTEMPTS`).
- Shared rate-limit coordination by snapshot merge (`Rest.book`, `RateBook.absorb`,
  `Rest.adopt`, `RateBook.global_waiting`); `Rest` keeps its value semantics.
- Stability tests for bounded caches, collector sweep, interaction window cap, queue saturation
  and rest epoch under load. 131 native tests on Windows x86-64, 0 lint findings.
- Review fixes: `closes_normally(reason)` and `GatewaySession.close_reason` — only a graceful
  shutdown sends a 1000 Close frame; other disconnects abort the socket to keep the session
  resumable; 1000/1001 invalidation handled. `RunReport`/`Client.run_report`/`should_retry`
  classify fatal Gateway closes (4004, 4010-4014) as non-retryable without parsing logs.
  `StartGate.generation` + `refresh(..., expected_generation)` + `gate_generation` make budget
  refresh race-safe. `RateBook.absorb(a, b, now_ms)` and merging `Rest.adopt` never shorten a
  cooldown or overwrite a live route mapping. 140 native tests on Windows x86-64.
- Second review fixes: explicit run completion semantics (`RUN_COMPLETED`, `RUN_STARTUP_FAILED`,
  `RUN_TRANSPORT_EXHAUSTED`, `RUN_CANCELLED`, `RUN_FATAL`, `RUN_WORKER_FAILED`,
  `RunSignals`, `run_completion`, `outcome_report`, `RunReport.cancelled`); a run that never
  establishes a session (READY/RESUMED) can no longer report success; `GatewaySession.established`
  tracks that. `merge_worker_failure` keeps fatal/invalid classification and diagnostics when a
  delivery worker fails to join. `RateBook.absorb` rejects expired route mappings at the exact TTL
  boundary, skips elapsed deadlines and never evicts active cooldowns from a full cache. 146
  native tests on Windows x86-64.
- Final stabilization fixes: `exit_disconnect(cause)` gives every abnormal socket exit a
  disconnect reason (heartbeat send failure and IDENTIFY budget exhaustion abort the socket
  instead of closing 1000); the IDENTIFY cooldown running past the deadline sets
  `transport_exhausted` so an established session is classified correctly; `RateBook.absorb`
  prunes elapsed local deadlines (value-based expiry, `ttl_ms: 0`) and counts active deadlines by
  value before capacity checks, so expired cooldowns free capacity and stop blocking valid route
  mappings while active ones are preserved. 150 native tests on Windows x86-64.
- Verified on Windows x86-64 (Blood 0.0.22): check passed, 0 lint findings, 150 native tests passed, both builds, `--help`, JSON `--demo`, `--plan 4 2 2` (2 rows), `--plan 4 2 4` (4 rows), `--plan 2 1 1` (1 row) and `--probe` HTTP 200. Authenticated live verification with a dedicated test bot passed: bot authentication, read-only guild access, Gateway HELLO, IDENTIFY, READY, session establishment, two heartbeat acknowledgements in 120 seconds, graceful shutdown and `RunReport` completion=completed. Reconnection, RESUME, live multi-sharding, uploads and moderation remain unverified. See the [release notes](docs/release-notes-0.7.0.md).
- Fix: `StartGate.new` treats `max_concurrency` 0 as one bucket (it previously built zero slots, so no shard could acquire an IDENTIFY permit).

## 0.6.1 preview candidate

- Validate guild context in permission and hierarchy helpers.
- Preserve component types and reject malformed interaction routes before dispatch.
- Keep malformed deliveries out of the deduplication window and clear collectors on shutdown.
- Refresh REST cache epochs on READY, message creation, reactions and member joins. Enforce expiration at the exact TTL boundary.
- Add nine focused tests. The cache expectations for READY and new messages changed.
- Verified on Windows x86-64 (Blood 0.0.22): check passed, 0 lint findings, 98 native tests passed, both builds, `--demo`, `--probe` HTTP 200 and `--plan 4 2 2`.

## 0.6.0 preview

- Native transport: stage-specific redacted failures (`transport_stage`) and read-only `--probe`
  (unauthenticated GET of the public Gateway endpoint, certificate validation on).
- Typed permissions: @everyone + roles + owner, `Guild.outranks`/`highest_position` and
  `Channel.permissions_for` with channel overwrites.
- Session-start coordination: `SessionStartLimit`, `session_start_plan` (max_concurrency buckets,
  5 s per-bucket IDENTIFY cooldown, remaining session budget) and `--plan`.
- Pagination: `Page.full`, `Page.next_before`, duplicate skipping and `stalled_cursor` detection.
- Collectors: `Collector.cancel`, `ended`, `complete`, `StreamState.sweep` and `cancel_all`.
- Cache bridge: `invalidates_rest_cache`, `StreamState.rest_epoch` and `Rest.sync_epoch`.
- Gateway: `heartbeat_lost` guard, `late_deferral`, nowait 429 path and retry-cap tests.
- Docs reorganised under docs/ (API, ARCHITECTURE, MIGRATION, TESTING); 89 native tests, 0 lint.
- Permissions: `Channel.permissions_for` aggregates all matching role overwrites (denies, then
  allows) so the result no longer depends on role order; member overwrites apply last, owner and
  Administrator bypass overwrites, and mismatched guild contexts fail closed.
- Gateway: the initial READY keeps collectors registered before startup; a replacement session
  (second READY) cancels them; RESUMED keeps them; the idle loop sweeps expired collectors so
  retained text is released without another event.

## 0.5.0 preview

- Fix source message IDs for components. Make prefix intent selection explicit.
- Add model snapshots, structured REST errors, cursor pagination, scoped collectors and Gateway name snapshots.
- Add subcommands, string autocomplete, manual Gateway sharding and isolated live checks.


## 0.4.0 preview maintenance pass

- SlashBuilder rejects a required option placed after an optional one (Discord orders required options first); `Client.slash` therefore refuses it too.
- Added typed references: `Event.guild_ref()`, `Event.channel_ref()`, `Event.message_ref()` returning `Option<GuildRef|ChannelRef|MessageRef>` with `valid_id` snowflake checks (invalid ids give `.None`).
- Example: `/verify` reports the guild or channel ref, new prefix command `!quote` uses `MessageRef` + `ChannelRef`.
- Tests: 55 native (was 51) - option ordering, multiple/malformed/empty user selections through wire JSON, typed refs, per-instance cache and TTL expiry.
- See [TESTING.md](docs/TESTING.md) for the verification record.


## 0.4.0 preview (local candidate)

- Added typed slash registration with permission checks, bounded nonnegative integer options, boolean parsing, observers and user references.
- Fixed Verify, member selection, thread permissions, purge count and version metadata.
- REST writes clear the client cache. See MIGRATION.md for mutable receivers.
- Pinned the Linux CI archive to Blood 0.0.22 with SHA-256 verification.

## 0.3.0 (unreleased candidate)

### Added
- `builders.blood`: validated, reusable builders with clear errors —
  `EmbedBuilder` (title, description, colour, footer, image, thumbnail, fields, 6000-char total),
  `RowBuilder` (buttons, link buttons, string/user select menus, 5-per-row and one-select rules),
  `ModalBuilder` (title/id/input limits, paragraph or single line),
  `PanelBuilder` (Components V2: container 17, text display 10, section 9, separator 14,
  media gallery 12, message flag 32768), `SlashBuilder` (name/description rules, text option,
  `default_member_permissions`).
- `*.reply()` helpers returning a `Reply` for each builder (embed, row, modal kind 9, panel).
- `cache.blood`: bounded TTL `Cache` (cap, ttl, oldest-first eviction, disabled at cap 0).
- `Rest.get_cached(path, now_ms)`: GET served from the in-process cache while fresh (60 s, 128 entries).
- `slash_commands_json()` now built through `SlashBuilder` (same 14 commands; `channel`, `role`
  and `purge` carry `default_member_permissions`).
- Example app (`apps/hello`) uses every builder: Components V2 `/panel`, embed `/status`,
  `/verify` row, `/who` user select, `/language` select, `/feedback` modal, plus the v0.2.0
  `Card` (`/classic`) and single-input `modal()` (`/legacy`) kept for compatibility.

### Changed
- `Rest` owns a `Cache`; the CLI `channel`, `channels` and `messages` reads go through
  `Rest.get_cached`.
- 42 native tests (36 from 0.2.0 + 6 builder/cache tests), `blood check` ok, 0 lint findings.

### Not done in this candidate
- Gateway sharding, voice, presence, autocomplete, subcommand groups, per-bucket REST
  scheduler, event-driven cache invalidation, benchmarks, extra example apps and docs site.
  See `ARCHITECTURE.md` for the remaining boundaries.
