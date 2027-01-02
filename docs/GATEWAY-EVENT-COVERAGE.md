# Gateway event coverage (v0.21.0-preview published pre-release)

Coverage rechecked against the official Discord Gateway event list on 2027-01-02; the original matrix was audited for the M4 checkpoint (2026-12-29). The current published baseline is `v0.21.0-preview` on Blood 0.0.30 (published 2027-01-02); the previous published baselines are `v0.20.0-preview`, `v0.19.0-preview` and `v0.18.0-preview` on Blood 0.0.30. The SDK keeps the Gateway loop, heartbeat priority, RESUME, session-start budgets and rate limiting unchanged; v0.20 adds failure classification/accounting, outbound pacing priority, rolling-restart readiness/lifecycle integration, bounded queues/cache policies and unified diagnostics while preserving event coverage and cache semantics. Typed event models/accessors, intent metadata/filtering, bounded cache consistency and safe handling of unknown or optional fields are preserved from M4/M6; the Blood 0.0.30 baseline adds v0.18 gateway/cache fixes, and v0.19.0-preview extends partial cache merges and scoped invalidation (see the cache consistency section). Optional voice/DAVE packages consume `VOICE_STATE_UPDATE`/`VOICE_SERVER_UPDATE` through the explicit Gateway bridge without moving native code into core `bdiscord`. v0.21.0-preview adds no new Gateway events and preserves the Gateway loop and event/cache behavior; its changes are focused on the optional voice/audio/music packages and version alignment. Gateway WebSocket compression remains unsupported because `http.WsConn` exposes no compression negotiation.

## Event matrix

`gateway_event_known(t)` reports whether `t` is a documented receive event. `gateway_event_intents(t)` returns the intent bitmask that can deliver it (`0` means no intent bit is required by the SDK mapping). `gateway_event_allowed(intents, t)` filters events using that mapping. `StreamState.ingest_filtered` applies the same filter before parsing/caching.

| Event(s) | Intent mapping | Parsed event / typed accessor | Cache / notes |
| --- | --- | --- | --- |
| `HELLO`, `READY`, `RESUMED`, `RECONNECT`, `INVALID_SESSION` | none | lifecycle fields; `READY` populates `user_id`/`user` | `READY` clears the Gateway cache and name cache |
| `RATE_LIMITED` | none | `Event.rate_limited()` → `RateLimited` (`opcode`, `retry_after_ms`, `meta` guild/nonce) | no cache; opcode 8 events feed `GuildMembersGuard.observe_rate_limited` |
| `GUILD_CREATE`, `GUILD_UPDATE`, `GUILD_DELETE` | `GUILDS` | `guild`, `guild_data` (`Guild`) | guild snapshot; `GUILD_CREATE` refreshes that guild slice and seeds channels/roles/members; `GUILD_UPDATE` merges partial fields; `GUILD_DELETE` removes that guild's cached slice and messages |
| `GUILD_ROLE_CREATE`, `GUILD_ROLE_UPDATE`, `GUILD_ROLE_DELETE` | `GUILDS` | `id`, `role_data` (`Role`), `text` name | role snapshot keyed by guild/role; updates merge partial fields; delete strips the role id from cached members |
| `CHANNEL_CREATE`, `CHANNEL_UPDATE`, `CHANNEL_DELETE` | `GUILDS` | `channel`, `guild`, `channel_data` (`Channel`) | channel snapshot keyed by guild/channel; updates merge partial fields; delete also clears channel messages, child threads/messages and channel voice states |
| `CHANNEL_PINS_UPDATE` | `GUILDS` | `channel`, `guild`, `text` last pin timestamp | no snapshot |
| `THREAD_CREATE`, `THREAD_UPDATE`, `THREAD_DELETE` | `GUILDS` | `channel`, `guild`, `thread_data` (`Thread`) | thread snapshot keyed by guild/thread |
| `THREAD_LIST_SYNC` | `GUILDS` | `Event.thread_list_sync()` → `ThreadListSync` (`channel_ids`, `threads`, `members`) | seeds thread snapshots |
| `THREAD_MEMBER_UPDATE` | `GUILDS` | `Event.thread_member_update()` → `ThreadMember` | no snapshot |
| `THREAD_MEMBERS_UPDATE` | `GUILDS` | `Event.thread_members_update()` → `ThreadMembersUpdate` (`member_count`, `added_members`, `removed_member_ids`) | no snapshot |
| `STAGE_INSTANCE_CREATE`, `STAGE_INSTANCE_UPDATE`, `STAGE_INSTANCE_DELETE` | `GUILDS` | `guild`, `channel`, `id`, `stage_instance_data` | no snapshot |
| `VOICE_CHANNEL_STATUS_UPDATE` | `GUILDS` | `channel`, `guild`, `text` status | no snapshot |
| `VOICE_CHANNEL_START_TIME_UPDATE` | `GUILDS` | `Event.voice_channel_start_time()` → `VoiceChannelStartTimeUpdate` | no snapshot |
| `CHANNEL_INFO` | none in SDK mapping | `Event.channel_info()` → `ChannelInfo` (`channels` with `status`/`voice_start_time`) | no snapshot |
| `GUILD_MEMBER_ADD`, `GUILD_MEMBER_UPDATE`, `GUILD_MEMBER_REMOVE` | `GUILD_MEMBERS` (privileged) | `user_id`, `user`, `member_data` (`Member`) | member snapshot keyed by guild/user; updates merge partial fields; removal also clears that guild's presence and voice state |
| `GUILD_MEMBERS_CHUNK` | `GUILD_MEMBERS` (privileged) | `Event.guild_members_chunk()` → `GuildMembersChunk` (`members`, `chunk_index`, `chunk_count`, `nonce`, `not_found`, `presences`) | seeds member snapshots; request via `GuildMembersRequest` / `guild_members_request_payload` (opcode 8) after `GuildMembersGuard.admit` |
| `GUILD_AUDIT_LOG_ENTRY_CREATE` | `GUILD_MODERATION` | `Event.audit_entry()` → `AuditEntry` | no snapshot |
| `GUILD_BAN_ADD`, `GUILD_BAN_REMOVE` | `GUILD_MODERATION` | `guild`, `ban_data` (`Ban`), `user_id`, `user` | no snapshot |
| `GUILD_EMOJIS_UPDATE`, `GUILD_STICKERS_UPDATE` | `GUILD_EXPRESSIONS` | `emojis_data` / `stickers_data` typed lists | no snapshot |
| `GUILD_SOUNDBOARD_SOUND_CREATE`, `GUILD_SOUNDBOARD_SOUND_UPDATE`, `GUILD_SOUNDBOARD_SOUND_DELETE`, `GUILD_SOUNDBOARD_SOUNDS_UPDATE`, `SOUNDBOARD_SOUNDS` | `GUILD_EXPRESSIONS` | `soundboard_sound_data` / `soundboard_sounds_data` | no snapshot |
| `GUILD_INTEGRATIONS_UPDATE` | `GUILD_INTEGRATIONS` | `guild` | no snapshot |
| `INTEGRATION_CREATE`, `INTEGRATION_UPDATE`, `INTEGRATION_DELETE` | `GUILD_INTEGRATIONS` | `Event.integration_event()` → `IntegrationEvent` (`id`, optional `integration`, `application_id`) | no snapshot |
| `WEBHOOKS_UPDATE` | `GUILD_WEBHOOKS` | `channel`, `guild` | no snapshot |
| `INVITE_CREATE`, `INVITE_DELETE` | `GUILD_INVITES` | `Event.invite_event()` → `InviteEvent` (`code`, `channel`, `guild`, `role_ids`, ...) | invite snapshot keyed by code |
| `VOICE_STATE_UPDATE` | `GUILD_VOICE_STATES` | `guild`, `channel`, `user_id`, `voice_state_data` (`VoiceState`) | voice-state snapshot keyed by guild/user |
| `VOICE_CHANNEL_EFFECT_SEND` | `GUILD_VOICE_STATES` | `Event.voice_channel_effect()` → `VoiceChannelEffect` (`emoji`, `animation_type`, `animation_id`, `sound_id`, `sound_volume`) | no snapshot |
| `VOICE_SERVER_UPDATE` | none in SDK mapping | `Event.voice_server()` → `VoiceServerUpdate` (`guild`, `endpoint`) | connection token is intentionally not retained |
| `PRESENCE_UPDATE` | `GUILD_PRESENCES` (privileged) | `guild`, `user_id`, `user`, `presence_data` (`Presence`) | presence snapshot keyed by guild/user |
| `MESSAGE_CREATE`, `MESSAGE_UPDATE`, `MESSAGE_DELETE`, `MESSAGE_DELETE_BULK` | `GUILD_MESSAGES` \| `DIRECT_MESSAGES` | `Message` fields (`message_data` on create/update; `id`, `channel`, `guild`, `values` on delete/bulk) | message snapshot keyed by channel/message; partial `MESSAGE_UPDATE` payloads shallow-merge into the existing snapshot so omitted fields are preserved; bulk delete removes listed ids |
| `MESSAGE_REACTION_ADD`, `MESSAGE_REACTION_REMOVE`, `MESSAGE_REACTION_REMOVE_ALL`, `MESSAGE_REACTION_REMOVE_EMOJI` | `GUILD_MESSAGE_REACTIONS` \| `DIRECT_MESSAGE_REACTIONS` | `user_id`, `id` message, `text` emoji | no snapshot |
| `TYPING_START` | `GUILD_MESSAGE_TYPING` \| `DIRECT_MESSAGE_TYPING` | `channel`, `guild`, `user_id` | no snapshot |
| `GUILD_SCHEDULED_EVENT_CREATE`, `GUILD_SCHEDULED_EVENT_UPDATE`, `GUILD_SCHEDULED_EVENT_DELETE` | `GUILD_SCHEDULED_EVENTS` | `guild`, `id`, `scheduled_event_data` (`ScheduledEvent`) | scheduled-event snapshot keyed by guild/event |
| `GUILD_SCHEDULED_EVENT_USER_ADD`, `GUILD_SCHEDULED_EVENT_USER_REMOVE` | `GUILD_SCHEDULED_EVENTS` | `guild`, `id` event, `user_id` | no snapshot |
| `AUTO_MODERATION_RULE_CREATE`, `AUTO_MODERATION_RULE_UPDATE`, `AUTO_MODERATION_RULE_DELETE` | `AUTO_MODERATION_CONFIGURATION` | `guild`, `id`, `automod_rule_data` | AutoMod rule snapshot keyed by guild/rule |
| `AUTO_MODERATION_ACTION_EXECUTION` | `AUTO_MODERATION_EXECUTION` | `guild`, `id` rule, `user_id`, `channel`, `automod_execution_data` | no snapshot |
| `MESSAGE_POLL_VOTE_ADD`, `MESSAGE_POLL_VOTE_REMOVE` | `GUILD_MESSAGE_POLLS` \| `DIRECT_MESSAGE_POLLS` | `Event.poll_vote()` → `MessagePollVote` (`message_id`, `channel`, `guild`, `user_id`, `answer_id`) | no snapshot |
| `INTERACTION_CREATE` | none | existing interaction parsing (`slash`, `user_command`, `message_command`, `button`, `select`, `modal`, `autocomplete`) | no snapshot |
| `APPLICATION_COMMAND_PERMISSIONS_UPDATE` | none | `Event.command_permissions()` → `GuildApplicationCommandPermissions` | command-permission snapshot keyed by guild/command |
| `ENTITLEMENT_CREATE`, `ENTITLEMENT_UPDATE`, `ENTITLEMENT_DELETE` | none | `id`, `user_id`, `guild`, `entitlement_data` | no snapshot |
| `SUBSCRIPTION_CREATE`, `SUBSCRIPTION_UPDATE`, `SUBSCRIPTION_DELETE` | none | `id`, `user_id`, `subscription_data` | no snapshot |
| `USER_UPDATE` | none | `Event.user_snapshot()` → `User` | no snapshot |

## Opcode 8 all-members guard

Discord limits the opcode 8 request for the entire member list (`query` empty, `limit` 0 and no
`user_ids`) to one request per guild per bot every 30 seconds. `GuildMembersGuard` provides
bounded per-bot admission state:

- `GuildMembersGuard.new()` creates the per-bot guard; `GuildMembersGuard.admit(request, now_ms)`
  returns a `GuildMembersAdmission` (`allowed`, `all_members`, `wait_ms`, `reason`).
- `guild_members_request_all_members(request)` identifies the guarded all-members form. Partial
  queries, positive limits and explicit `user_ids` requests are always admitted with reason
  `partial` and never consume or consult the 30-second window; `GuildMembersGuard.wait_ms` also
  returns 0 for them.
- Successful all-members admission records a 30-second per-guild window and tracks an optional
  nonce; a second all-members request for that guild before the boundary is refused with
  `reason = "throttled"` and the remaining `wait_ms`. Invalid requests fail without consuming
  capacity, and the per-guild and pending-nonce tables are bounded to 256 rows.
- `GuildMembersGuard.observe_rate_limited(rate_limited, now_ms)` handles opcode 8
  `RATE_LIMITED` events only. It uses `meta.guild_id` when present, otherwise resolves the guild
  from the pending `meta.nonce`; an unresolved opcode 8 event conservatively applies a bot-wide
  all-members backoff (partial requests remain unthrottled). Existing cooldowns are never
  shortened. Non-opcode-8 events are ignored.
- `GuildMembersGuard.diagnostics_json(now_ms)` exposes identifier-free counters (`admitted`,
  `throttled`, `partial`, `invalid`, `rate_limited`, `backoffs`, `nonce_matched`, `unresolved`,
  `ignored`, `capacity_failures`), active/pending counts and `bot_waiting`/`bot_wait_ms`. Guild
  IDs, nonces, queries and payloads are never emitted.

**Integration evaluation (v0.22 second batch):** the guard remains an explicit opt-in helper
rather than automatic Gateway-loop wiring. The SDK has no automatic outbound opcode-8 send path:
`guild_members_request_payload` encodes the frame and applications own transport/send timing
(the Gateway bridge currently drains only voice opcode 4 frames), while `Event.rate_limited()`
exposes opcode-8 `RATE_LIMITED` events to handlers. Automatic wiring would therefore require a new
bridge/Gateway member-request API plus per-run guard ownership and nonce lifecycle; that is
deferred to avoid changing transport behaviour. Callers should `admit` before sending a payload
and pass opcode-8 `RateLimited` events to `observe_rate_limited`. The v0.22 second-batch tests
verify the guarded admit-then-encode contract and the explicit backoff update without adding any
automatic send path.

## Cache consistency and partial updates (v0.19.0-preview)

- **Partial merges:** `GUILD_UPDATE`, `CHANNEL_UPDATE`, `THREAD_UPDATE`, `GUILD_ROLE_UPDATE`,
  `GUILD_MEMBER_UPDATE`, `MESSAGE_UPDATE`, `PRESENCE_UPDATE`, scheduled-event and AutoMod rule
  updates merge top-level fields into an existing cached snapshot, preserving omitted fields.
  Secret-bearing Gateway payloads are still not stored (voice server tokens remain excluded).
- **Scoped invalidation:** `READY` clears all caches. `GUILD_DELETE` removes only that guild's
  guild/channel/thread/role/member/presence/voice-state/event/AutoMod/command-permission/invite
  entries and its channel/thread messages, leaving other guilds cached. `GUILD_CREATE` refreshes
  that guild's slice before reseeding channels, roles and members.
- **Deletion consistency:** `GUILD_MEMBER_REMOVE` also drops that user's cached presence and
  voice state in the guild; `CHANNEL_DELETE` drops the channel, its messages, child threads and
  their messages, and voice states in that channel; `THREAD_DELETE` drops its messages;
  `GUILD_ROLE_DELETE` removes the role id from cached member role lists. All operations remain
  bounded by the existing cache caps.

## Unknown and optional fields

- Unknown event names are still delivered as `Event` with `unknown = true` and `unknown_payload()` returning the raw JSON value when it fits within `MAX_UNKNOWN_EVENT_BYTES` (65,536 bytes). Oversized unknown payloads are not retained (`unknown_data == ""`, `unknown_truncated == true`, `unknown_was_truncated() == true`, `unknown_payload() == None`) to keep memory bounded. `gateway_event_known` returns false. Known events with missing optional fields parse with defaulted values.
- `StreamState.cached_*` accessors return `Option<T>` and never fabricate entries. Caches are bounded (`GatewayCache` caps: guilds 128, channels/threads/roles/messages 512, members/presences/voice states 1024, scheduled events/AutoMod/invites/command permissions 256) and are cleared on `READY` or scoped to the deleted guild on `GUILD_DELETE`.
- The Gateway cache stores event snapshots for typed accessors; the separate `StreamState.names` cache stores display names only. Message bodies are not retained in the name cache, and `VoiceServerUpdate` omits the voice connection token.

## Intents and filtering

- Intent constants include `INTENT_AUTO_MODERATION_CONFIGURATION` and `INTENT_AUTO_MODERATION_EXECUTION`; `gateway_intent_name` returns the documented name (including `GUILD_EXPRESSIONS` for the emoji/sticker bit) and `gateway_intent_privileged` marks `GUILD_MEMBERS`, `GUILD_PRESENCES` and `MESSAGE_CONTENT`.
- `StreamState.ingest_filtered` drops events the configured intent mask cannot deliver before parsing, caching or bumping `rest_epoch`. `Client` event dispatch still receives only events the Gateway session actually delivers.

## Compression investigation

The transport uses `http.WsConn`. Its documented API does not expose zlib/zstd WebSocket compression negotiation, and the SDK does not send the Gateway `compress` query parameter or claim compressed payload support. Compression remains unsupported and is not advertised; adding it would require a transport/compiler capability that is not present in this milestone. Gateway reliability, heartbeat priority, RESUME, session-start budgets and rate limiting are unchanged.

## Verification

- `apps/bdiscord/m4_v016_tests.blood` covers the M4 typed models/accessors, unknown-event capture, intent metadata/filtering, cache updates/invalidation and opcode 8 member-request validation/encoding.
- `apps/bdiscord/guild_members_guard_v022_tests.blood` adds focused v0.22 regressions for the per-guild 30-second all-members admission window, partial-query exemption, `RATE_LIMITED` `meta.guild_id`/`meta.nonce` handling, opcode filtering, bounded rows and identifier-free diagnostics.
- v0.19.0-preview adds `apps/bdiscord/gateway_cache_tests.blood` for bounded partial merges, scoped `GUILD_DELETE` invalidation, deletion consistency and eviction-before-delete coverage (cached message guild/parent scope metadata removes stale messages even after channel/thread cache eviction while preserving other guilds and bounded caps); the existing cache and event tests remain unchanged. No authenticated live Gateway session was run for v0.18 or v0.19.0-preview.
- `apps/bdiscord-bench/bench.blood` includes the M4 `bench_gateway_ingest_message` and `bench_gateway_event_parse_chunk` benchmarks; the current workspace benchmark inventory is recorded in `PERFORMANCE.md`.
