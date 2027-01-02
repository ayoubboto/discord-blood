# API reference (v0.21.0-preview published pre-release; v0.20.0-preview, v0.19.0-preview and v0.18.0-preview previous published; v0.17.0-preview earlier published; v0.16.0-preview earlier)

> **Packaging note:** the SDK is the `bdiscord` library package in `apps/bdiscord`; the `bdiscord` executable is built from the separate `apps/bdiscord-cli` package. The published `v0.21.0-preview` library is installed with `blood pkg add github:ayoubboto/discord-blood@v0.21.0-preview --path apps/bdiscord` under Blood 0.0.30. The previous published `v0.20.0-preview`, `v0.19.0-preview` and `v0.18.0-preview` libraries remain installable under Blood 0.0.30; the earlier `v0.17.0-preview` library is installed with `v0.17.0-preview` under Blood 0.0.29, and `v0.16.0-preview` remains on Blood 0.0.26. The SDK requires `source:` root grants and explicit `tls.Tls` wiring; install it as documented in [Installation](INSTALL.md) (do not use older tags with Blood 0.0.30). The public `bdiscord` namespace and API are additive from 0.12.1. See [release-notes-0.21.0-preview.md](release-notes-0.21.0-preview.md), [release-notes-0.20.0-preview.md](release-notes-0.20.0-preview.md), [release-notes-0.19.0-preview.md](release-notes-0.19.0-preview.md), [release-notes-0.18.0-preview.md](release-notes-0.18.0-preview.md), [release-notes-0.17.0-preview.md](release-notes-0.17.0-preview.md) and [QUICKSTART.md](QUICKSTART.md) for runnable examples. **Status:** the published `v0.21.0-preview` pre-release (2027-01-02) has passed **1133/1133 unique tests** (**1111/1111 pure/offline** + **22/22 strict native**), **38-package** check/lint (0 findings) and **87/87 benchmark availability** on Windows x86-64 under Blood 0.0.30, adding **33** new pure/offline tests over the 1078-pure/1100-unique v0.20 baseline with **0** removed. The previous published `v0.20.0-preview` pre-release on Blood 0.0.30 remains at **1100/1100 unique tests passing** (**1078/1078 pure/offline** + **22/22 strict native**). No live Discord, OAuth2 or endpoint-delivery operation was performed under Blood 0.0.29 or Blood 0.0.30. `v0.16.0-preview` remains on Blood 0.0.26 (**736** tests, **57** benchmarks). Linux and macOS remain unverified and GitHub Actions remains blocked by the existing billing restriction.

## v0.21.0-preview voice, audio, music and source additions (additive, optional `bdiscord_voice` stack)

- **Audio engine:** `OpusFrame` boundary metadata (`trimmed`, `trim_start`, `trim_end`, `leading_packets`), streaming Ogg partial-boundary volume repacking, seekable Ogg files with bounded/guarded metadata scan, `StreamChunk.start_samples`, bounded pre-roll decoder priming, raw-PCM carry and reprocessing on mid-repack volume/processing changes, `StreamingAudioPlayer.metadata`/`position_samples`/recovering/codec state, sample-accurate `AudioPlayer.seek`/`position_samples` and `MusicPlayer.position_samples`, `MusicPlayerConfig.gapless_transitions` and `next_due_ms`/`set_next_due_ms`. See [V021-AUDIO-ENGINE.md](V021-AUDIO-ENGINE.md).
- **Audio processing and crossfade:** `AudioProcessingConfig`, `AudioEqualizerBand`/`EqBandKind`, `AudioProcessor`, `AudioProcessingStats`, `audio_db_to_linear`, `audio_shelf_alpha`, `audio_processing_apply_pcm`/`audio_processing_apply_track`, `StreamingAudioPlayer.set_processing`/`processing_config`/`processing_active`/`processing_stats`, per-player/per-guild manager/runtime settings, legacy boundary fade and opt-in `overlap_crossfade` with `begin_crossfade`/`CrossfadeState` capacity helpers (`MUSIC_PLAYER_OVERLAP_WORST_CASE_CONTEXTS`, `music_effective_max_players_for_config`/`music_effective_max_players_for_overlap`), and dynamic runtime capacity re-evaluation. See [V021-AUDIO-PROCESSING.md](V021-AUDIO-PROCESSING.md).
- **Music framework:** `Playlist`, `PlaylistLibrary`, `PlaylistPage`, `MusicQueueStore.StateBackend`, versioned encode/decode helpers, `MusicQueuePersistenceConfig`/`allowed_custom_providers`, `restored_pending_authorization`/`authorize_restored_queue`, queue search/history pages, restoreable shuffle/unshuffle with `shuffle_saved`, explicit `next`, `GuildPlayerSettings` overrides, paused/alone inactivity policies, `MusicAction` additions, `MusicPlayerDiagnostics`/manager counters and panel/command search/history/unshuffle updates. See [V021-MUSIC.md](V021-MUSIC.md).
- **Audio sources:** `AudioMetadataConfig`/`AudioMetadata`, `extract_audio_metadata`/`extract_audio_metadata_memory`, OpusTags parsers, additive `AudioStreamInfo` codec/title/artist/album/size fields, `AudioSourceProvider`/`AudioSourceProvider.Local`/`AudioSourceOpenOptions`/`AudioSourceReadSummary`/`audio_source_read_bounded`, `PlaybackError.TimedOut`, and optional `bdiscord_voice_ffmpeg.Ffmpeg.probe_metadata`/`FfmpegMediaMetadata`. See [V021-AUDIO-SOURCES.md](V021-AUDIO-SOURCES.md).
- **Compatibility and limits:** processing and overlapping crossfade are disabled by default; queue persistence is explicit/opt-in and restore never auto-plays; metadata/provider layers are local/in-memory bounded and timeout/cancellation is cooperative; FFmpeg/ffprobe are optional user-installed tools; core v0.20 runtime/shared-coordination APIs below remain preserved.

## v0.20.0-preview runtime, sharding, backpressure and coordination additions (additive)

- **Gateway reliability and diagnostics:** `GatewayFailureClass`, `classify_close_failure`, `classify_transport_failure`, `classify_disconnect_reason`; reliability counters in `RunReport.reliability` (heartbeat ACK/RTT, ready latency, reconnects/backoffs, failure classes, duplicate events); `RuntimeObservability.new`/`from_run`/`from_supervisor`/`attach_stream`/`attach_event_queue`/`attach_cache_stats`/`json` producing bounded secret-free `discord-blood-runtime-diagnostics-v1` JSON. See [GATEWAY-RELIABILITY.md](GATEWAY-RELIABILITY.md) and [RUNTIME-DIAGNOSTICS.md](RUNTIME-DIAGNOSTICS.md).
- **Outbound pacing and presence:** `GatewayPacer`, `PresenceMetrics`, `GatewayPresence.Queue`, coalesced presence updates, critical-control priority and bounded application/bridge frame slices; partial-failure counters (`application_failed`, `ambiguous_outbound`) preserve conservative delivery behavior. See [GATEWAY-OUTBOUND-PACING.md](GATEWAY-OUTBOUND-PACING.md).
- **Sharding and shutdown:** `ShardLifecycleState`, `ShardHealth`, `ShardHealthTracker`, `shard_health_from_report`, `StartGate.snapshot`/`gate_identify_snapshot`, `ShardSupervisorReport.health`/`identify_budget`, cooperative shutdown reports and bounded worker accounting. See [SHARDING-SCALABILITY.md](SHARDING-SCALABILITY.md).
- **Rolling restarts:** `RollingRestartExecutionConfig`, `RollingRestartExecutionReport`, pure controlled rolling entry points in `rolling_supervisor.blood`, and additive effectful rolling entry points in `rolling_effectful.blood` (default/factory and jobs/factory variants) using per-shard `HandlerRuntime.Live` and per-generation worker cleanup. Before issuing a restart batch the coordinator refreshes the shared IDENTIFY gate once for that batch; batch regressions cover `batch_size` 2 and 4 with multiple shards and constrained IDENTIFY concurrency. Shared cross-process coordination for the effectful path is deferred. See [ROLLING-RESTART-EXECUTION.md](ROLLING-RESTART-EXECUTION.md).
- **Backpressure, cache and handlers:** `CachePolicy`, `CacheEviction` (`Oldest`, `ExpiringFirst`, `Lru`), `Cache.new_with_eviction`/`configure`/`lookup`/`get_touch`/`stats`, `CacheStats`; bounded `HandlerQueueState`, `EventQueueConfig`, `OverflowPolicy`, `EventPriority`, handler queue diagnostics, `RuntimeConfig.event_queue_capacity`/`event_workers`/`event_overflow`/`handler_slow_ms` and slow-handler metrics. See [BACKPRESSURE-CACHE.md](BACKPRESSURE-CACHE.md) and [HANDLER-ISOLATION.md](HANDLER-ISOLATION.md).
- **Session recovery (opt-in):** `SessionCheckpoint`, `session_checkpoint_from_session`, `GatewaySession.apply_checkpoint`, `save_session_checkpoint`/`load_session_checkpoint`/`clear_session_checkpoint` over `StateBackend`; default runs do not require a backend. See [SESSION-RECOVERY.md](SESSION-RECOVERY.md).
- **Shared-state provider foundation and runtime (opt-in):** `SharedStateProvider`, `SharedStateStore`, `SharedStateProvider.Memory`, role-specific `lease_acquire_coordinator`/`lease_acquire_shard`, lease-gated `identify_configure`/`identify_refresh`/`identify_reserve`, coordinator-fenced `rolling_restart_issue`, `RunControl` lease-loss bits, `GatewaySession.invalidate_local_session`, `SharedRuntimeConfig`, `SharedShardOwnership`, `SharedRollingCoordinatorState`, `RollingIssuanceGate.{Local,Shared}`, `SharedRuntimeReport`, `Client.run_shards_shared_state_controlled_with_transport` and `Client.run_shards_rolling_restart_shared_state_with_transport`. Reference providers are single-process in-memory simulations; shared runtime covers the pure/non-effectful supervisor/rolling path and still uses local `StartGate` for Gateway IDENTIFY permits. See [SHARED-STATE-FOUNDATION.md](SHARED-STATE-FOUNDATION.md) and [SHARED-STATE-RUNTIME.md](SHARED-STATE-RUNTIME.md).
- **Shared rate-limit foundation (opt-in):** `RateLimitProvider`, `SharedRateLimitStore`, `RateLimitProvider.Memory`, `RateLimits.Provider`, `RateReservation.provider_failed` and `shared_rate_limit_acquire`. Existing `RateLimits.Local`/`RateLimits.Shared` and `RateBook` semantics are unchanged; reference store is single-process only. See [SHARED-RATE-LIMITS.md](SHARED-RATE-LIMITS.md).
- **Compatibility and limits:** default single-process entry points remain source-compatible; `RateReservation.provider_failed` and new report/config fields are additive with defaults. Shared-state/rate-limit providers do not supply cross-process infrastructure; effectful shared runtime coordination is deferred; shutdown is cooperative and bounded. v0.22 core development PRs add full `X-RateLimit-Scope` book behavior and per-webhook-ID route keys, the Gateway opcode-8 all-members guard and OAuth2 local scope/lifecycle/token-store helpers (not part of the published `v0.21.0-preview` tag until separately released). Existing v0.19 HTTP interactions, Webhook Events, OAuth2, role connections, pagination and error APIs below remain preserved.

## HTTP interactions (v0.19.0-preview feature, preserved; additive)

`bdiscord` now includes `InteractionEndpointConfig`, `InteractionHttpRequest`,
`HttpInteractionResponse`, `HttpInteractionError`, `verify_interaction_signature`,
`verify_http_interaction_request`, `Client.handle_http_interaction`,
`interaction_callback_json` and the `pkg/http` `InteractionHttpApp(bot, config)` layer mounting
`POST /interactions`. Verification uses official Blood `std.crypto.ed25519_verify_bytes` over the
timestamp and exact raw body, enforces timestamp skew and bounded bodies, handles PING/PONG and
routes slash commands, context menus, components, autocomplete and modals through the same
`event_from` + `Client.dispatch_at` path as Gateway interactions. Synchronous callback replies are
supported; handlers that queue worker-managed follow-ups/deferred plans fail closed with `500`.
See [HTTP-INTERACTIONS.md](HTTP-INTERACTIONS.md) for configuration, status codes, examples and
security notes. This addition is part of the published v0.19.0-preview release and does not alter existing Gateway-only APIs.

## Inbound Webhook Events (v0.19.0-preview published; additive)

`WebhookEventEndpointConfig`, `WebhookEventRequest`, `WebhookEvent`, `WebhookEventResponse`,
`parse_webhook_event_request`, `handle_webhook_event`, `WebhookApplicationAuthorized`,
`webhook_event_known`, `WebhookEventHandler` and `WebhookEventHttpApp` add Discord's inbound
Webhook Events endpoint (`POST /webhook-events`). Verification reuses the HTTP interactions
Ed25519/timestamp/raw-body validation; PING (`type: 0`) and acknowledged events (`type: 1`)
return `204 No Content`. Typed accessors decode `APPLICATION_AUTHORIZED`,
`APPLICATION_DEAUTHORIZED`, entitlement and lobby/game direct-message data; unknown event types
remain available with raw `data`. See [WEBHOOK-EVENTS.md](WEBHOOK-EVENTS.md).

## Command framework additions (v0.19.0-preview published; additive)

- **Resolved entity option decoding:** derived commands accept `User`, `Member` and `Channel`
  fields that decode snapshots from interaction `resolved` data (`Role` prefers resolved data
  and preserves the id-only fallback). Manual handlers can use `CommandOptions.resolved_user`,
  `resolved_member`, `resolved_channel`, `resolved_role`, `resolved_message`,
  `resolved_attachment` and their `optional_resolved_*` variants, plus matching
  `command_option_resolved_*` helpers.
- **Derived context menus:** `@derive(bdiscord.ContextMenu)` on an empty struct with
  `@bdiscord.ContextMenu(kind: "user"|"message", name: ..., permissions: ..., ...)` generates
  `context_menu_spec()`; register with `Client.context_menu_decl`/`_policy` or
  `CommandModule.context_menu_decl`/`_policy`. New `context_menu_typed_policy`,
  `context_menu_spec_typed` and `CommandModule.context_menu_spec_typed` provide slash-command
  policy parity; `ContextMenuContext.target_user_snapshot()`, `target_member()` and `target_id()`
  expose resolved targets.
- **Subcommand ergonomics:** `CommandContext.subcommand_path()`, `subcommand_group()`,
  `subcommand_leaf()`, `in_subcommand_group(group)` and `subcommand_is(path)` normalize and
  inspect group/leaf paths.

See [M5.2-COMMAND-DECLARATIONS.md](M5.2-COMMAND-DECLARATIONS.md) for examples and type mapping.
These additions are part of the published v0.19.0-preview release and do not alter existing command, context-menu, autocomplete or policy APIs.

## REST coverage additions (v0.19.0-preview published; additive)

- **Binary widget images:** `BinaryReply` (`status`, `content_type`, `bytes`, `is_png()`) and
  `Rest.widget_image(guild, style)` / `fetch_widget_image(guild, style)` fetch
  `GET /guilds/{guild.id}/widget.png` without authentication, preserve exact bytes, bound the
  response to 5 MiB and convert non-2xx responses to structured `ApiError`.
- **Invite creation with `target_users_file`:** `InviteOptions.target_users_file` sends
  `payload_json` plus the CSV file as multipart/form-data with `role_ids` and audit reason
  support. It is mutually exclusive with `target_user_ids`, bounded to 1 MiB and rejected on
  multipart boundary collisions. Existing JSON invite creation and target-users update APIs are
  unchanged.
- **Application role connections:** `RoleConnectionMetadata` with type constants,
  `role_connection_metadata_type_name`, parse/build validation and localization support;
  `Rest.application_role_connection_metadata` / `update_application_role_connection_metadata`;
  `ApplicationRoleConnection`, `ApplicationRoleConnection.metadata_value`,
  `ApplicationRoleConnectionEdit`, `Rest.current_user_role_connection` /
  `update_current_user_role_connection` / `delete_current_user_role_connection` (using a Bearer
  client from `Rest.new_bearer` or `OAuth2Token.rest()`), and `OAUTH_SCOPE_ROLE_CONNECTIONS_WRITE`.
  See [ROLE-CONNECTIONS.md](ROLE-CONNECTIONS.md) for examples and validation rules.
## Gateway cache and event decoding reliability (v0.19.0-preview published; additive)

- Gateway cache update events (`GUILD_UPDATE`, `CHANNEL_UPDATE`, `THREAD_UPDATE`,
  `GUILD_ROLE_UPDATE`, `GUILD_MEMBER_UPDATE`, `MESSAGE_UPDATE`, `PRESENCE_UPDATE`, scheduled
  events and AutoMod rules) merge partial payloads into cached snapshots instead of replacing
  omitted fields.
- Deletions keep scoped state consistent: `GUILD_MEMBER_REMOVE` clears the member plus that
  guild's presence/voice state; `CHANNEL_DELETE` clears the channel, messages, child
  threads/messages and channel voice states; `THREAD_DELETE` clears messages; `GUILD_ROLE_DELETE`
  removes the role id from cached members; `GUILD_DELETE` clears only that guild's slice (or all
  caches when no guild id is present); `GUILD_CREATE` refreshes that guild's slice before
  reseeding. Existing cache caps and bounded memory behavior are unchanged.
- Unknown Gateway events retain at most `MAX_UNKNOWN_EVENT_BYTES` (65,536 bytes). Oversized
  payloads set `Event.unknown_truncated` / `Event.unknown_was_truncated()` and leave
  `unknown_data` empty, so `unknown_payload()` returns `.None`. See
  [GATEWAY-EVENT-COVERAGE.md](GATEWAY-EVENT-COVERAGE.md).

## OAuth2 framework (v0.19.0-preview published; additive)

New `OAuth2Scope` (all documented scopes with typed parse/format helpers), `OAuth2Pkce` using
official Blood SHA-256/base64url and `std.sys.Random`, `OAuth2Client` (authorization URL, PKCE
code exchange, refresh, client credentials, revocation; separate from bot-token `Rest`),
`OAuth2AuthorizeOptions`, `OAuth2Token` (saturating expiry, `is_expired`/`needs_refresh`, redacted
`Show`, bearer `rest()`), and structured redacted `OAuth2Error`. All token requests are
form-encoded and tested offline with deterministic stubs. Additive v0.22 development helpers:
`OAuth2Token.request_scoped` performs one REST call after local expiry/refresh/scope checks and
preserves non-2xx `RestReply` values; `OAuth2Token.request_scoped_checked` returns structured
redacted `OAuth2Error` values for non-2xx replies with HTTP status, Discord code, OAuth error code,
safe message and retry delay (transport failures stay `kind = "transport"` with sanitized stage
text), and `oauth2_error_from_rest_reply(reply)` exposes the same conversion for existing replies.
Credentials and raw response bodies are never retained. See [OAUTH2.md](OAUTH2.md) and
`examples/oauth2-tour`.

## OAuth2 callback and current-authorization additions (v0.19.0-preview published; additive)

- **Authorization URL and callback validation:** public clients must use PKCE and cannot request
  `role_connections.write`; PKCE also rejects `role_connections.write`, and
  `applications.commands.update` remains client-credentials-only. `OAuth2Callback.parse_query`,
  `OAuth2Callback.validate(callback, expected_state)` and `oauth2_validate_callback_query`
  reject duplicate/conflicting/oversized/malformed callback parameters, require exact issuer
  `https://discord.com` and matching non-empty state, map authorization errors to bounded redacted
  `OAuth2Error`s and redact callback `Show` output.
- **Current authorization and application:** `OAuth2Authorization` (`application_id`,
  `application_name`, `application_icon`, `application_description`, `scopes`, `expires`,
  optional `user`, `has_scope`), `Rest.oauth2_authorization()` (`GET /oauth2/@me`, Bearer client
  only), `OAuth2Token.authorization()` and `Rest.oauth2_application()`
  (`GET /oauth2/applications/@me`, bot-token client only). Bot/Bearer mismatches fail locally;
  all tests use deterministic HTTP stubs and no live Discord request was performed.
- **Redaction:** OAuth2 client/token/error/PKCE/callback `Show` and error parsing redact
  credentials before truncation.

## Blood 0.0.30 compiler migration (previous published v0.18.0-preview release)

Blood 0.0.30 (previous published `v0.18.0-preview` pre-release) preserves the public API and optional-provider boundaries. The migration moves the six official `.Blood` lockfile packages from `e81cbcb1b714` (`v0.0.29`) to `c28f09053cb2` (`v0.0.30`) with unchanged content hashes; aligns release-facing `bdiscord`, CLI, showcase, core/voice benchmark packages, optional voice/audio/music packages and applicable release-facing examples (`examples/music-bot*`, `examples/voice-*`) to `0.18.0` (`VERSION_TRIPLE = "0.18.0"`), while independent helper/demo/benchmark manifests retain `0.1.0`; and requires Blood 0.0.30 in production preflight, CI and docs. Stricter ownership/borrowing rules in 0.0.30 required no SDK source changes. The 0.18.0 additions are detailed below; `bdiscord new` defaults to `v0.18.0-preview` and generates a Blood 0.0.30 project. Offline verification on Windows x86-64: full 36-package check ok, `0 lint findings`, **955/955 unique tests passed** = **933/933 pure/offline** + **22/22 strict native** (23 new regression tests over the 932-test baseline, zero baseline tests removed; strict native run in an isolated temporary copy with verified official libdave 1.3.0 and libopus 1.6.1 plus FFmpeg 9.0.1), **87/87** benchmark availability, production **27 pure + 1 strict native**, voice **115/115**, music-bot **7/7**, CLI/showcase versions `0.18.0`, scaffold/consumer/deploy fixtures, Opus/DAVE/FFmpeg consumers, production preflight **11/11 positive**, isolated 76-test bot copy, archive extraction/smoke and documentation/hygiene checks pass. **No live Discord operation was performed under Blood 0.0.30**; historical M7-B (0.0.26) and M7-C Phase C (0.0.28) live evidence remains the only live record, M7-C Phase D is paused and broader live checks remain UNVERIFIED. See [MIGRATION-0.0.30.md](MIGRATION-0.0.30.md), [release-notes-0.18.0-preview.md](release-notes-0.18.0-preview.md) and [TESTING.md](TESTING.md).

## Blood 0.0.29 compiler migration (historical for published `v0.17.0-preview`; `v0.16.0-preview` previous)

Blood 0.0.29 (v0.17.0-preview release based on `develop/0.17.0` at `8ce1147`, `origin/main` merged at `4f0edd6`; rollback branch `rollback/develop-0.17.0-blood-0.0.28` preserves `8ce1147`) preserves the public API and optional-provider boundaries. The migration updates the six official `.Blood` lockfile packages to `e81cbcb1b714` (`v0.0.29`), aligns core SDK/CLI/showcase/core-benchmark package and `VERSION_TRIPLE` versions to `0.17.0`, stores owned stream file descriptors as `Option<std.os.Fd>` in pure `bdiscord_voice` with linear cleanup (no FFI/`std.os.Libc` added), compares numeric command-schema bounds semantically (`0` == `0.0`) in `apps/bdiscord/sync.blood` with a regression test, adds a `std.Log.Sim` redaction capture regression, and updates preflight/CI/docs to 0.0.29 and 0.17.0. Offline verification on Windows x86-64: full 36-package check ok, `0 lint findings`, main pure lane **910/910** + explicit music-bot-core **10/10** (**920** pure/offline) + strict native **22/22** (**942** historical executions; later audit: **932 unique** = 910 pure/offline + 22 strict native because the 10 `music-bot-core` tests were already in the main lane), **87** benchmarks preserved, production **27 pure + 1 native**, voice **115/115**, music-bot **7/7**, workload/poll-budget `ok=true`, fresh isolated consumers and 76-test bot pass. **No live Discord operation was performed under Blood 0.0.29**; historical M7-B (0.0.26) and M7-C Phase C (0.0.28) live evidence remains the only live record, M7-C Phase D is paused and broader live checks remain UNVERIFIED. See [MIGRATION-0.0.29.md](MIGRATION-0.0.29.md), [release-notes-0.17.0-preview.md](release-notes-0.17.0-preview.md) and [TESTING.md](TESTING.md).

## Blood 0.0.28 compiler migration (historical checkpoint, locally integrated into `develop/0.17.0`; unpublished)

Blood 0.0.28 (with 0.0.27) requires explicit `tls.Tls` capabilities/providers and removes `http.ClientTls`, `tls.UnauditedStore`/`tls.UnauditedFromStore`, `http.ClientTls.Native`, and `http.Client.ReactorWithTls`. The SDK has no direct references to the removed services; the required source changes are capability/provider wiring and manifest updates:

- `apps/bdiscord` and `apps/bdiscord-voice` now directly depend on `tls` (`Dep { name: "tls", source: .Blood, caps: [.Fs] }`) and their live layers/entry points add `needs { tls.Tls }`:
  - `GatewayTransport.Live`, `VoiceTransport.Live`, `VoiceTransport.LiveLoopback` layers;
  - `bdiscord.Client.start`, `Client.start_controlled`, `exec_words`, live `Client.run*`/`run_controlled*`/`run_report*`/`run_effectful*`/`gateway_run` entry points, and `run_production_live_until`/`run_production_live_main`;
  - existing fake-transport/stub entry points continue without requiring TLS.
- Callers must provide a `tls.Tls` layer at root (`tls.Unaudited` pure-Blood for development/tests, or optional official `tls.awslc` with `tls.awslc.Sys`; `tls.Disabled` fails closed) in the same `provide { ... }` as `http.ClientFetch`/`http.Client.Reactor`/`http.Client.Live` or live Gateway/Voice transports. Consumer packages that name a `tls` layer need a direct `tls` dependency and must remove the old transitive `Grant { via: ["bdiscord", "http", "tls"], ... }`.
- Root `Grant` entries in `package.blood`/`workspace.blood` require `source:` (`.Blood` or matching `.Git { url, path? }`).
- `package.lock` moves official `.Blood` packages (`http`, `html`, `schedule`, `tls`, `tls.io`, `verify`) from `v0.0.26` (`5e39bf1d`) to `v0.0.28` (`c3b7430d145e`).
- Existing REST, Gateway, voice, DAVE, audio and music public APIs are otherwise preserved. `examples/music-bot-production/preflight` now requires Blood 0.0.28; historical M7-B live evidence and earlier M7-C offline records were produced under Blood 0.0.26. The accepted M7-C Phase C short encrypted playback smoke test passed under Blood 0.0.28 at `3709e5f`; broader M7-C controls remain not executed/authorized.
- **Verification (final integrated offline checkpoint after Phase C corrections):** main pure/offline lane **908/908**, explicit music-bot-core pure **10/10** (**918** pure/offline), strict native **22/22** (**940** distinct executions), **87** benchmarks preserved, production **27 pure + 1 native**, voice **115/115**, music-bot **7/7**, workload/poll-budget `ok=true`, fresh consumers and 76-test bot pass, 0 lint findings, corrected 1800 s production-config offline soak recorded (`ok=true`, 0 underruns; synthetic in-process, see [TESTING.md](TESTING.md)). Migration/Phase C corrections include standalone example/CI/doc fixes, five TLS-provider/HTTPS regressions, M7-C production player config propagation, 30% default/50% test ceiling, deferred component panel preservation, corrected soak timing metrics, M7-D polling plan, strict full-record JSON diagnostics (fixed `timing` closing brace), current-track `timing` vs persistent `lifetime` counters with `MusicRuntime.lifetime_metrics`, and updated checklist. See [MIGRATION-0.0.28.md](MIGRATION-0.0.28.md) and [TESTING.md](TESTING.md). Broader live controls were not performed under Blood 0.0.28; the accepted short smoke test is the only live record.

## 0.17.0 M7-B minimal live verification and M7-C offline preparation (unreleased)

M7-B minimal live verification passed at `ac2734b` on existing dedicated test resources under
Blood 0.0.26: official libdave reached `dave_required=true`/`dave_ready=true`/protocol 1,
encrypted outbound generated-tone media was transmitted (`frames_played=250`,
`frames_encrypted=250`, `frames_sent=250`, `bytes_sent=71613`), the owner confirmed the tone was
audible, shutdown was bounded/clean with zero active resources, and two CreateOnly manifests
were cleaned with guarded cleanup restoring the 14 pre-existing commands.

The accepted M7-C Phase C short encrypted playback smoke test passed under Blood 0.0.28 at
`3709e5f`: DAVE protocol 1, transport mode `aead_aes256_gcm_rtpsize`, owner-confirmed audible
synthetic Demo Tone, equal 938 frames played/encrypted/sent, `/stop`, `/nowplaying`, bounded clean
shutdown with zero active resources. The 17 temporary guild commands remain deployed with the
private manifest and 14 pre-existing commands preserved. Broader live controls remain unverified.

M7-C offline preparation adds/fixes without unrelated rewrites:

- **IPv6/UDP family:** bracketed IPv6 voice endpoint URL validation (`is_valid_ipv6_literal`),
  bracketed Ready address handling and `VoiceUdp.open_for(address)` destination-family socket
  opening (all repository `VoiceUdp` layers updated). Hostname/IPv4 behavior preserved.
- **DAVE version validation:** Session Description validates the full `u64` before narrowing;
  values >65535 return `transport_protocol` and valid values above supported/configured maximum
  return `dave_unavailable`.
- **Bounded multi-guild pump:** `VoiceManager.pump_at_with_dave` polls at most
  `MAX_WS_POLL_SESSIONS_PER_PUMP = 4` WebSocket sessions per pump using round-robin rotation;
  per-session event processing remains bounded at 64, timers/outbound/UDP still run for all
  sessions. Production pump anchors to absolute `next_pump_ms` and defaults to
  `max_frames_per_pump=4` (bounded catch-up burst).
- **Recognized participant persistence (additive):**
  `VoiceManager.replace_recognized_users`/`clear_recognized_users`/`recognized_user_count`,
  `MusicRuntime.replace_recognized_users`/`clear_recognized_users`, and production
  `ProductionSafety.channel_participants`. Recognized protocol users are remembered/re-seeded
  across DAVE create/recreate/reconnect and cleared on leave/move/terminal failure/shutdown or
  authoritative snapshot replacement; production authorization policy is unchanged and
  independently fail-closed. General self identification prefers `gateway_user_id` when present.
- **Default catalog fixtures:** `music_bot.default_music_catalog()` now has three quiet distinct
  longer synthetic fixtures: `demo`/Demo Tone 440 Hz 30 s, `ambient`/Ambient Pad 330 Hz 40 s,
  `pulse`/Pulse Loop 550 Hz 25 s.
- **Verification:** **918** tests (**896** pure/offline + **22** strict `@tag("native")`), **87**
  benchmarks preserved (57 core + 30 voice/DAVE/audio/music), production **26/26**, voice
  **113/113**, music-bot **7/7**, workload/poll-budget `ok=true` (1/3/5/10/16/31 guilds: 0 missed
  deadlines, 0 ms fairness spread, 21 ms max delivery gap, 1 ms max drift), 0 lint findings.
  Historical Blood 0.0.26 offline-preparation counts are preserved above. The accepted Phase C
  short smoke test under Blood 0.0.28 passed at `3709e5f`; M7-C broader single-owner live controls
  remain prepared in [M7C-OWNER-TESTING-CHECKLIST.md](M7C-OWNER-TESTING-CHECKLIST.md) and are
  **not executed or authorized**. `v0.17.0-preview` remains a published pre-release;
  the earlier `v0.16.0-preview` release remains on Blood 0.0.26.

## 0.17.0 M7-A offline live-verification preparation (historical checkpoint, unreleased)

M7-A is additive and source-compatible; it preserves all 887 M6.1 tests, 87 benchmarks, public
APIs, optional dependency boundaries, consumers and the 76-test standalone bot, and includes the
final live-readiness corrections (total **908** tests at the correction commit `b46b3b1`). At the
M7-A checkpoint no live Discord operation, authenticated REST request, command deployment or user
audio occurred; M7-B later passed minimally as recorded above.

- **SDK event snapshot (additive):** `bdiscord.Guild.voice_states: Vec<VoiceState>` (default `[]`)
  is parsed from `GUILD_CREATE` `voice_states` payloads so production safety can know the initial
  participant state from the initial guild snapshot.
- **Lifetime playback metrics (additive):** `bdiscord_voice.PlaybackLifetimeMetrics` plus
  `PlaybackLifetimeMetrics.from_metrics`/`.merge`/`.json`, `StreamingAudioPlayer.lifetime_metrics`,
  `PlaybackSnapshot.lifetime`, `PlayerManager.lifetime_metrics`, and
  `MusicRuntime.lifetime_metrics(guild_id)` (default empty). Lifetime delivery/timing counters
  accumulate across track resets and are retained when players are destroyed/leave/shutdown for
  final session diagnostics; per-track `PlaybackMetrics` reset semantics are unchanged. Soak
  `frames_played` uses lifetime counters and asserts guild lifetime frames + cancellation probe
  pushes equal total sink pushes. Production diagnostics expose current-track `timing` separately
  from persistent session `lifetime` counters.
- **Reusable music-bot composition (additive):** `music_bot.MusicBotState`,
  `music_bot_state_new`/`music_bot_state_shutdown`, `music_bot_dispatch_slash`/
  `music_bot_dispatch_component`/`music_bot_dispatch_event` allow production-specific wrappers to
  guard the reusable handlers without changing `MusicBotApp`.
- **Production deployment (`music_bot_production`):** `plan`/`deploy --preview` (read-only) and
  `deploy --apply --mode create-only|update-only --manifest <path>` over existing SDK
  `plan_guild_commands`/`deploy_guild_commands`; guild-scoped only, rejects global/empty guild,
  never exposes replace/bulk-replace/prune, requires explicit apply + mode + manifest path.
  `production_validate_manifest_destination` requires an absolute private path outside the
  repository (no `..`/`.git`), existing writable parent directory and regular file if present.
  Manifest JSON v2 (`ProductionDeploymentManifest`, v1 accepted) records baseline entries with
  captured schemas, created/updated entries, `status`, per-operation `operations`
  (`ProductionDeploymentOperation`) and `cleanup_status`/`cleanup_deleted`/`cleanup_error`; apply
  persists an initial journal before mutation, writes durable/atomic updates via the
  `ProductionManifestWriter` service (`ProductionManifestWriter.File` production, faulty test
  layer), and reconciles interrupted/ambiguous operations without assuming success or deleting
  unowned resources. `cleanup-plan --manifest <path> [--json]` is read-only and reports
  run-owned deletions and baseline comparison; `cleanup-apply --apply --manifest <path>
  --confirm-deletions <n> [--json]` performs guarded deletion only for confirmed run-created
  commands absent from the baseline, persisting each confirmed deletion and never deleting
  ambiguous/unowned/pre-existing commands. Preview table/JSON rows use
  `ProductionDeploymentPreviewRow` (`NAME/TYPE/ACTION/EXISTING_ID/COLLISION/PRESERVATION/CLEANUP/
  STATUS/RECOVERY`) and private operational JSON flags separate from sanitized diagnostics.
  `UpdateOnly` never creates/deletes and cleanup never reverts updated pre-existing commands
  (baseline schemas are captured for separate explicit restoration). Additive types/functions:
  `ProductionDeployRequest`, `ProductionDeploymentManifest(Entry)`,
  `ProductionDeploymentOperation`, `ProductionOperationUpdate`,
  `ProductionDeploymentPreviewRow`, `ProductionCleanupItem`, `ProductionCleanupPlan`,
  `ProductionCleanupPreview`, `ProductionCleanupApplyReport`, `ProductionManifestWriter`,
  `ProductionManifestWriter.File`, `production_parse_deploy_request`,
  `production_deployment_config`, `production_validate_manifest_destination`,
  `production_write_manifest_file`, `production_command_deploy`,
  `production_deployment_manifest(_parse)`, `production_deployment_preview_rows`,
  `production_preview_table`, `production_deployment_preview_json`, `production_cleanup_plan`,
  `production_baseline_matches`, `production_cleanup_preview`,
  `production_cleanup_preview_rows`, `production_cleanup_preview_json`,
  `production_cleanup_apply`, `production_cleanup_apply_json`.
- **Production live safety (`music_bot_production`, kept outside general SDK):**
  `ProductionSafetyConfig` (`MUSIC_BOT_VOICE_CHANNEL_ID`, `MUSIC_BOT_INTERACTION_CHANNEL_ID`,
  `MUSIC_BOT_AUTHORIZED_USER_IDS`, `MUSIC_BOT_INITIAL_VOLUME_PERCENT` 1..50 default 25,
  `MUSIC_BOT_MAX_SESSION_SECONDS` 1..3600 default 1800, synthetic-only), `ProductionSafety`
  service/layer, `ProductionSafetyStatus`, `ProductionAppHandlers`, `production_is_authorized`,
  `production_parse_authorized_ids`, `production_catalog_is_synthetic`, and
  `ProductionConfig.validate_live`. Live requires explicit distinct dedicated channels, an
  authorized human tester allowlist, synthetic-only catalog, exact least-privilege intents
  `GUILDS|GUILD_VOICE_STATES` and bounded session duration; `GUILD_CREATE` initializes both
  `ProductionSafety` and reusable `MusicPresence` from the initial voice-state snapshot;
  pre-snapshot voice-state updates are ignored; playback is blocked when initial participant
  state is unknown/unauthorized; unauthorized entry/wrong channel/authorized tester leaving trips
  a sticky stop reason, stops playback, leaves voice safely and ends the run. The live pump also
  calls `ProductionSafety.mark_participants_stale()` on voice `Reconnecting`/`Resuming`/
  `AwaitingResumed`, clearing known presence and setting sticky
  `stop_reason=participant_state_stale` so the run fails closed (stop/leave/end).
- **Production preflight (`music_bot_production`):** `preflight` CLI and additive
  `ProductionPreflightCheck`/`Report`, `production_preflight_*` checks (historical M7-A checked Blood 0.0.26; the Blood 0.0.28 checkpoint required `blood 0.0.28`; the published 0.17.0-preview required `blood 0.0.29`; the published 0.18.0-preview release requires `blood 0.0.30`),
  SDK package versions/expected commit (`M7_EXPECTED_SDK_COMMIT`), production check, synthetic
  config schema, generated audio, diagnostic redaction, emergency shutdown support, manifest
  format, and official libopus/libdave availability + integrity. Never reads Discord credentials
  or makes network requests.
- **Diagnostics (additive):** stable DAVE provider/manager error categories are retained in
  `production_safe_failure` while unknown values still map to `other`; snapshot adds sanitized
  `safety` fields/`stop_reason` allowlist (`production_safe_stop_reason`, including
  `participant_state_stale`) and actual live-readiness fields: `transport_encryption_ready`,
  `dave_provider_available`, `dave_provider_integrity_verified`, `dave_provider_library_loaded`,
  `dave_provider_max_protocol_version`, allowlisted `dave_provider_error`, and `media`
  (`frames_encrypted`, `frames_decrypted`, `encrypt_failures`, `frames_sent`, `frames_blocked`,
  `send_failures`, `bytes_sent`). `native_logs_discarded` uses the libdave diagnostics counter
  only (no double count); no counters are fabricated and unknown values redact.
- **Verification:** **908** tests (**886** pure/offline + **22** strict native; 10 new production
  deployment/cleanup tests and extended existing assertions at commit `b46b3b1`), **87** benchmarks preserved (57 core + 30 voice;
  raw `performance-baseline-0.17.0-m7a-core.json` / `-voice.json`; no timing/benchmark path
  changed in the correction pass), 0 lint findings, production tests **26/26**, targeted 12 s
  wall-clock soak across track resets (`soak-0.17.0-m7a-short.json`, `ok=true`, frames_played 1803
  = sink_pushes 1806 - cancel_ops 3, 6 tracks started/3 ended; not rerun because timing/playback
  unchanged), fresh consumers/bot pass against snapshot `b46b3b1`, preflight 11/11 positive and
  negative checks fail closed with actionable errors. See [TESTING.md](TESTING.md) and
  [M7-LIVE-VERIFICATION-PLAN.md](M7-LIVE-VERIFICATION-PLAN.md). No live Discord operation,
  authenticated REST/Gateway/voice, command deployment, publication, push, merge or tag.

## 0.17.0 M6.1 review reconciliation and reliability corrections (unreleased)

M6.1 is additive and preserves all M6 public APIs and literals. Changes:

- **Audio timing metrics (`bdiscord_voice.PlaybackMetrics`, additive defaulted fields):**
  `deadline_lateness_ms`, `max_deadline_lateness_ms`, `late_frames`, `missed_deadlines`,
  `max_consecutive_late_frames`, `catch_up_bursts`, `max_catch_up_frames`,
  `max_delivery_gap_ms`, `delayed_frames`. Existing `drift_ms`/`max_drift_ms` remain
  post-recovery scheduling drift; original deadline lateness is tracked separately before any
  overrun re-anchor. `AudioSink.push` receives the original expected deadline. `PlaybackMetrics.json`
  includes the additive fields.
- **Soak diagnostics:** `apps/bdiscord-voice-soak` now emits separate original-deadline and
  post-recovery drift, per-guild timing, catch-up bursts, max catch-up frames, max delivery gap,
  dropped/skipped/delayed frames, and bounded (16-entry) sanitized outlier diagnostics containing
  guild slot, relative monotonic timestamp, expected deadline, actual execution time, lateness,
  tick duration ms/us, sleep overshoot, recovery action and queue depths. Optional controlled
  delay injection uses `BDISCORD_SOAK_INJECT_DELAY_MS` and `BDISCORD_SOAK_INJECT_EVERY_MS`.
- **Native concurrency workload:** `bdiscord_voice_workload` adds `ConcurrencyReport`,
  `ConcurrencyReport.json`, `run_concurrency_case`; `BDISCORD_WORKLOAD_ONLY=concurrency` runs
  only that case. `wl_dave_config` now respects `BDISCORD_LIBDAVE_PATH`/`BDISCORD_LIBDAVE_SHA256`
  alongside the existing libopus overrides. Scale report adds `fairness_window_ms` and measures
  comparable active-interval progress deltas rather than paused-guild absolute positions.
- **Production diagnostics (`music_bot_production`):** opt-in, disabled-by-default
  `ProductionDiagnosticsConfig`, `production_diagnostics_config_from_env`,
  `ProductionDiagnosticsSnapshot`/`.json`, `production_diagnostics_snapshot`,
  `production_emit_diagnostics`, `production_safe_mode`, `production_safe_failure`,
  `production_safe_label`. Environment: `MUSIC_BOT_DIAGNOSTICS=off|0|false|on|1|true|json`
  (default off), `MUSIC_BOT_DIAGNOSTICS_INTERVAL_MS` 1000..600000 (default 10000). JSON lines are
  prefixed `MUSIC_BOT_DIAGNOSTICS `. Only fixed status labels and numeric counters are emitted.
  Every emitted record is strict JSON (current-track timing under `timing`, persistent session
  counters under `lifetime`; `ProductionSafetyStatus.json` uses JSON string encoding). The
  `production_diagnostics` tests parse complete records with `bdiscord.decode_json` across
  periodic/final/startup-failure/shutdown-timeout and redaction paths.
- **Production cooperative shutdown:** `production_signal_watch` watches SIGINT/SIGTERM and
  requests cooperative `RunControl.stop()`; final diagnostics include `shutdown_duration_ms` and
  `shutdown_bounded`. Emergency fallback requires verifying PID + executable path + recorded
  process identity before any termination and is documented in the production README.
- **Native provider synchronization (internal C shim):** libopus/libdave process-wide locks use
  blocking `SRWLOCK` (Windows) / `pthread_mutex_t` (POSIX) instead of spin/sleep loops; libdave
  native log counters use atomic increments/reads. No Blood provider API signature changed.
- **Verification:** M6.1 checkpoint **887** tests (**865** pure/offline + **22** strict native;
  all 881 M6 tests preserved + 6 M6.1), **87** benchmarks preserved (57 core + 30 voice;
  M6.1 raw baseline files added), fresh consumers/bot re-verified against the M6.1 snapshot, and
  corrected 30-minute wall-clock soak recorded in `soak-0.17.0-m6.1.json` while preserving the
  original M6 soak as historical evidence. See [TESTING.md](TESTING.md),
  [PERFORMANCE.md](PERFORMANCE.md) and [M7-LIVE-VERIFICATION-PLAN.md](M7-LIVE-VERIFICATION-PLAN.md).

## 0.17.0 M6 reliability/performance/resource-management additions (unreleased)

M6 is additive and preserves all existing public APIs, literals, consumers and 873 prior tests.
No core `bdiscord` public API changed. Optional-package additions:

- **`bdiscord_voice_workload` (new optional app package):** offline real-provider workload and
  measurement runner (`apps/bdiscord-voice-workload`) with public report types/functions
  `WorkloadNativeReport.json`, `ScaleCaseReport.json`, `CapacityReport.json`,
  `ResourceStressReport.json`, `run_native_workload`, `run_scale_case`,
  `run_capacity_case`, `run_resource_stress_case`; uses official libopus/libdave, synthetic
  audio and controlled fake transports only (no Discord connection).
- **Native shims (internal synchronization):** `apps/bdiscord-voice-opus/shim.c` and
  `apps/bdiscord-voice-dave/shim.c` serialize process-global native tables with a process-wide
  lock while exported Blood provider layers keep their `Shared` mutex; no Blood API signature
  changed.
- **Soak instrumentation:** `apps/bdiscord-voice-soak` output adds drift histogram fields
  (`drift_samples`, `drift_median_ms`, `drift_p95_ms`, `drift_p99_ms`, `drift_max_ms`),
  `late_frames`, `missed_deadlines`, `max_consecutive_late_frames`, `cadence_samples`,
  `cadence_avg_ms`, `cadence_max_gap_ms`; `scripts/run-soak.ps1` also samples private memory,
  handles and threads. `scripts/run-workload.ps1` builds/runs the workload and records process
  working set/private memory/handles/threads/CPU alongside workload JSON.
- **Tests/benchmarks:** added 3 deterministic M6.4 voice resilience regressions, 1 M6.6 music-bot
  permission/concurrency/graceful-shutdown regression, 4 native workload/scale/capacity/stress
  tests (**881** total: **860** pure/offline + **21** strict native) and 4 additive reliability
  benchmarks in `apps/bdiscord-voice-bench` (**87** total: 57 core + 30 voice/DAVE/audio/music;
  all 83 existing preserved). Raw evidence:
  [workload-0.17.0-m6.json](workload-0.17.0-m6.json),
  [drift-0.17.0-m6.json](drift-0.17.0-m6.json),
  [soak-0.17.0-m6.json](soak-0.17.0-m6.json),
  [performance-baseline-0.17.0-m6-core.json](performance-baseline-0.17.0-m6-core.json),
  [performance-baseline-0.17.0-m6-voice.json](performance-baseline-0.17.0-m6-voice.json).
- **Streaming Ogg partial-boundary conversion:** preserved fail-closed `UnsupportedFormat`/
  `TrackFailed`; exact limitation documented in MUSIC/VOICE/COMPATIBILITY/TESTING.
- **Setup documentation:** simplest supported normal-bot, voice-bot and local-source music-bot
  setups are documented in [INSTALL.md](INSTALL.md#supported-0170-setups-normal-bot-voice-bot-music-bot-with-local-sources).
- **M7 plan:** proposed live Discord verification plan is documented in
  [M7-LIVE-VERIFICATION-PLAN.md](M7-LIVE-VERIFICATION-PLAN.md) and was not executed.

## 0.17.0 M4.1 + M5 optional music/audio additions (unreleased)

These APIs are additive to the published `bdiscord` API and live in optional packages:

- **`bdiscord_voice`:** `VoiceManager`, `AudioSource`, `AudioTrack`, `AudioPlayer`, `PlaybackState`, `PlaybackError`, `PlaybackMetrics`, `MediaTransport`, `AudioEncoder`/`AudioCodecContexts`/`AudioSink` seams; M4.1 bounded streaming `AudioStreamProvider.Builtin` and `StreamingAudioPlayer` (local WAV/Ogg/synthetic/Opus sources, variable durations, seek, cancellation, wall-clock loop); M5 `MusicTrack`, `MusicQueue`, `QueuePage`, `MusicPlayer`, `MusicPlayerConfig`, `PlaybackSnapshot`, `RepeatMode`, `PlayerEvent`, `PlayerError`, `PlayerManager`, `MusicPolicy`/`MusicActor`/`MusicAction`, `MusicRuntime`/`MusicRuntimeConfig`/`MusicRuntimeDiagnostics`. M5.6 adds explicit `AudioCodecContexts`, `decode_ogg_opus_pcm`/`decode_ogg_opus_file_pcm`, `AudioTrack.apply_volume_with_context`, `AudioTrack.metadata_only_trim`/`frame_trim_starts`/`frame_trim_ends`/`leading_frames`, `OpusFrame.trimmed`, `AudioPlayer.pause_voice`/`stop_voice`/`cancel_voice`/`destroy_voice`/`destroy`, `move_track_checked`/`upcoming_at` through queue/player/manager/runtime, and `examples/music-bot` explicit `live`/`plan` subcommands with `MusicBotConfig.validate`/handler config. M5.7 adds `AudioCodecContexts.contexts_capacity()`, `AudioPlayerConfig.recovery_timeout_ms`, `MAX_STREAM_PROVIDER_SLOTS` (63), `StreamingAudioPlayer.pause_voice`/`stop_voice`/`cancel_voice`/`destroy_voice`, `MusicRuntimeConfig.validate`, `music_effective_max_players`, `MusicPlayer.restore_voice_readiness`/`PlayerManager.restore_voice_readiness`, automatic reconnect/session-replacement readiness restoration, bounded `pump_voice` transient/permanent recovery, generation-safe `MusicPlayer.tick_voice` ordering and provider-aware capacity (libopus 63 explicit contexts -> effective max 31 players; `BufferFull`/`Capacity` predictable errors).
- **`bdiscord_voice_dave`:** `DaveProvider`/`LibDave.Live`, media prepare/encrypt/decrypt; offline two-session MLS/frame interoperability with the official v1.3.0 provider.
- **`bdiscord_voice_opus`:** `LibOpus.Live` implementing `AudioEncoder`/`AudioCodecContexts` (official libopus 1.6.1, bounded isolated explicit contexts with stale-token rejection).
- **`bdiscord_voice_ffmpeg`:** optional local-file CLI bridge with protocol whitelist, safe arguments, bounded output/timeout and cancellation cleanup.
- **`examples/music-bot-core` / `examples/music-bot` / `examples/music-bot-production`:** `music-bot-core` (package `music_bot`) holds the reusable config/commands/panel/effectful `MusicBotApp`; `examples/music-bot` is the offline simulator/integration example with read-only `plan` (demo `live` fails closed); `examples/music-bot-production` is the optional official `LibOpus.Live`/`LibDave.Live` composition with config/env validation, `/users/@me` self-user resolution, periodic pumping, cooperative cancellation, graceful shutdown and an offline native composition test.
- **Core additive change:** interaction `Event.member_data` is now populated from the interaction `member` payload so examples/policies can evaluate role-based checks such as DJ roles; existing event fields and behavior are unchanged.

See [MUSIC.md](MUSIC.md) for the full music API, commands, queue semantics, panel, native dependency and platform guide; [VOICE.md](VOICE.md) for M4.1/M5 details, provider installation/licensing and offline verification limits. Core `bdiscord` consumers remain unchanged and need no native library or FFI.


## 0.16.0 M7-A/M7-B additions (in v0.16.0-preview)

All additions are additive and source-compatible. `CommandPolicy.defer_ephemeral` and `ComponentRoute.defer_ephemeral` request private deferred acknowledgements without changing the `AckStrategy` enum. See [release-notes-0.16.0-preview.md](release-notes-0.16.0-preview.md), [LIVE-VERIFICATION-0.16.0.md](LIVE-VERIFICATION-0.16.0.md) and [PLATFORM-SUPPORT.md](PLATFORM-SUPPORT.md).

- **REST path consistency:** `valid_rest_path` applies `..`/`//` and percent-encoded traversal/separator checks only to the path component; legitimate encoded query parameters (`...`, `%2F`, `%2E`, `%25`) remain accepted. `%00` remains rejected everywhere.
- **Command-permission scope clarity:** `Rest.guild_command_permissions`/`command_permissions` read guild command permissions; `Rest.edit_command_permissions` PUT requires a caller-supplied Bearer token and documents `applications.commands.permissions.update`. At the v0.16.0 checkpoint OAuth2 authorization flows, token acquisition/refresh and local scope verification were not implemented; the published v0.19.0-preview release adds the OAuth2 framework (authorization URL/PKCE, code exchange, refresh, client credentials, revocation, callback validation and `/oauth2/@me` / `/oauth2/applications/@me` helpers), and v0.22 core development adds local per-request scope/refresh guards, refresh scope-sufficiency checks and bounded `StateBackend` token-store/lifecycle helpers (see [OAUTH2.md](OAUTH2.md)). The batch edit endpoint is disabled by Discord and not implemented.
- **M7-A/M7-B tests/benchmarks:** 729 M7-A tests preserved + 7 M7-B privacy/reply regressions (**736** total) and all 57 benchmarks preserved. Final baseline remains `docs/performance-baseline-0.16.0-m6.json` (no performance change claimed).

## 0.16.0 M6 additions (in v0.16.0-preview)

All additions are additive; existing APIs and literals remain source-compatible. See [THREAT-MODEL.md](THREAT-MODEL.md), [PLATFORM-SUPPORT.md](PLATFORM-SUPPORT.md) and [SECURITY.md](../SECURITY.md).

- **Derived runtime validation:** generated `Command.command_spec()` remains the canonical spec; generated `from_context(ctx)` now enforces declared choices, string `min_length`/`max_length`, and numeric `min`/`max` for string, integer and number options, returning `CommandError.validation` on failure. `CommandOptionRules` and `command_option_rules(choices, min, max)` carry constraint metadata; `command_option_*_checked` helpers are additive. Module duplicate slash registration now fails immediately and invalidates the module.
- **Security:** `LogRecord` Show and `LogRecord.json` redact credential-like fields even when called directly; `redact_sensitive_text` sanitizes terminal controls and redacts common credential forms for CLI output; REST path validation rejects percent-encoded traversal/separators. No independent audit or audited TLS/crypto is claimed.
- **Version:** SDK/CLI/showcase/benchmark package versions and `VERSION_TRIPLE` are `0.16.0` in the published `v0.16.0-preview`.
- **M6 tests/benchmarks:** 9 additional tests (727 total) and the existing 57 benchmarks preserved. Final baseline: `docs/performance-baseline-0.16.0-m6.json`.

## 0.19.0 additions (v0.19.0-preview published; additive)

- **Bounded pagination collectors:** `PaginationLimits` (`max_items`, `max_pages`; defaults 1,000/10, caps 10,000/1,000), `PageCollector<T>` and `CollectedPage<T>` add bounded multi-page collection on top of the existing `*_page` helpers. `CollectedPage` exposes `items`, `pages`, `next_cursor`, `has_more`, `truncated`, `stop_reason`, `is_empty()` and `has_continuation()`. Collectors reject duplicate items across pages (`duplicate_item`) and non-progressing cursors (`stalled_cursor`), enforce item/page limits on direct `PageCollector.new`/`add_page` paths as well as wrappers (zero/over-cap limits return `validation`), and support optional item stop predicates for early termination. Archived-thread member merging deduplicates by `(thread id, user id)` and preserves the same user across different threads. ISO8601 timestamp cursors cannot order exact timestamp ties; identical/repeated timestamp cursors fail closed as `stalled_cursor` (documented limitation).
- **Endpoint collectors:** `Rest.collect_messages`, `Guild.collect_members`, `Guild.collect_bans`, `Rest.collect_reaction_users`, `Rest.collect_poll_voters`, `ScheduledEvent.collect_users`, `Thread.collect_members`, `Rest.collect_current_user_guilds`, `Rest.collect_entitlements`, `Rest.collect_sku_subscriptions`, `Rest.collect_audit_log` (`CollectedAuditLog` merges/deduplicates related objects), `Channel.collect_archived_threads`, `Channel.collect_joined_private_archived_threads` (`CollectedThreadsPage` merges/deduplicates members) and `Rest.collect_channel_pins`. Existing single-page helpers and legacy `Channel.history`/`Page.next_before` remain unchanged. See [PAGINATION.md](PAGINATION.md).
- **Structured error diagnostics:** `FieldError.json()` and `ApiError.json()` emit bounded, sanitized and credential-redacted JSON diagnostics with `kind`, `status`, `code`, `code_name`, `retry_ms`, `message`, `truncated` and flattened `errors`; `ApiError.user_message()` returns a short safe user-facing message by structured category, retry delay, validation field error and status. Field paths, field codes, error kinds and messages all use the same credential redaction; truncation flags are measured after redaction for messages, paths and codes (so redaction that shortens text does not mark an otherwise intact error `truncated`, while redaction that expands text past a limit does). Manually constructed `ApiError` values are serialized and shown through the same field-count (64) and character bounds as parsed errors, with `ApiError.json()` reporting `truncated: true` when the serialized view had to drop or cut fields; the public `errors` vector is left unchanged. `Rest.create_sticker` failures now use the shared structured error parser so validation bodies, field errors, messages and redaction are preserved consistently.

## 0.18.0 additions (v0.18.0-preview published)

- **Offline project scaffolding:** `bdiscord new <NAME> [--tag TAG] [--dry-run]` creates a minimal Blood 0.0.30 project pinned to the published `v0.18.0-preview` tag by default, with `package.blood`, an offline-testable derived `/ping` command in `main.blood`, and `README.md`. The generated README records Blood 0.0.30 or newer for the default release, uses documented compiler requirements for known historical tags (`v0.17.0-preview`/0.0.29, `v0.16.0-preview`/0.0.26, `v0.15`/`v0.14`/`v0.13.2`/0.0.25, `v0.13.1`/0.0.24), and defers arbitrary custom tags to their release notes without inventing a compiler requirement. Use `--dry-run` to preview files, `--tag` to select another valid Git tag (generated package/README text uses the requested tag, never a hardcoded default), and note existing directories are never overwritten. Project names that normalize to reserved Blood keywords are rejected; tag validation rejects surrounding whitespace, invalid Git ref forms (`..`, `@{`, `//`, leading/trailing `/`, leading `-`, `refs/`, `.`/`.lock` components, trailing `.`) and unsupported characters. Files are written to a sibling staging directory and renamed into place only after all writes succeed; failures remove the staging directory and leave no partial project, while existing directories/files (including sibling staging-like paths) are preserved. Public helper functions: `scaffold_files`, `scaffold_write_files`, `scaffold_validate_project_name`, `scaffold_validate_tag`, `scaffold_exec_words`, `ScaffoldFile` and `SCAFFOLD_DEFAULT_TAG`. No token, network request or Discord connection is used.
- **Safe CLI command deployment/diff:** `bdiscord deploy [--guild ID] [--app ID] [--dry-run] [--apply] [--mode MODE] [--prune NAMES] [--bulk-replace] [--json] [--remote JSON|--remote-file PATH] [--commands JSON|--commands-file PATH] [--allow-built-in]` previews by default through the read-only `plan_commands` planner and only writes with explicit `--apply`; `--prune` and `--bulk-replace` are explicit opt-ins (`--bulk-replace` requires `--mode replace` and cannot be combined with `--prune`). Modes are `plan`, `create-only`, `update-only` and `replace`; `--remote`/`--remote-file` fixtures are read-only and require no token. The built-in `slash_commands_json()` demonstration set is the preview default; consumer-defined schemas are supplied with `--commands`/`--commands-file` (the `Client.commands()` JSON array) and live `--apply` requires consumer schemas unless `--allow-built-in` is explicitly passed, preventing accidental demonstration deployment. Consumer JSON is bounded to `DEPLOY_COMMANDS_MAX_BYTES` (1 MiB) and `DEPLOY_COMMANDS_MAX_ITEMS` (130), and malformed, duplicate, invalid or oversized schemas are rejected before any HTTP write without falling back to demonstration commands. `deploy_export_commands_json(bot)` / `deploy_export_commands_file(bot, path)` let consumer applications export validated registered schemas directly; the CLI still does not dynamically introspect a compiled Blood project. Ids fall back to `DISCORD_APPLICATION_ID`/`DISCORD_GUILD_ID`, reports include `commands_source` and are available as human text or JSON, and exit statuses are `0` success/help, `1` deployment/API failure and `2` usage/input/validation error. Public helpers: `DeployCliOptions`, `deploy_parse_args`, `deploy_config`, `deploy_mode_name`, `deploy_effective_mode`, `deploy_client_from_commands_json`, `deploy_local_client`, `deploy_export_commands_json`, `deploy_export_commands_file`, `deploy_commands_source`, `deploy_run_commands`, `deploy_report_json`, `deploy_report_text`, `deploy_exec_words` and `deploy_usage`. Detailed guide: [DEPLOY-CLI.md](DEPLOY-CLI.md).

## 0.16.0 M5.2 additions (0.16.0 checkpoint)

All additions are additive; existing command APIs remain unchanged. See [M5.2-COMMAND-DECLARATIONS.md](M5.2-COMMAND-DECLARATIONS.md) for the full guide and examples.

- **Derive API:** `@derive(bdiscord.Command)` on a struct generates `Command.command_spec()` and `Command.from_context(ctx)`; on an enum it generates subcommands, with a nested enum variant declaring a subcommand group. `CommandAttrs` documents type/field/variant attributes (`name`, `description`, `permission`, `permissions`, `nsfw`, `dm_permission`, `contexts`, `integration_types`, `name_localizations`, `description_localizations`, `choices`, `min`, `max`, `min_length`, `max_length`, `channel_types`, `autocomplete`). `permissions` accepts comma-separated Discord permission names (case-insensitive, optional `perm_` prefix) as an alternative to the integer `permission` bitfield; the two are mutually exclusive even for an explicit `permission: 0`, all names resolve to the shared `PERM_*` constants (including bits 48Ã¢â‚¬â€œ52), and `command_permission_mask(permission: Option<i64>, permissions: str) -> Result<u64, str>` exposes the same validation/mapping at runtime.
- **Type mapping:** `str` Ã¢â€ â€™ STRING, `bool` Ã¢â€ â€™ BOOLEAN, signed/unsigned integers Ã¢â€ â€™ INTEGER, `f32`/`f64` Ã¢â€ â€™ NUMBER, `UserRef` Ã¢â€ â€™ USER, `ChannelRef` Ã¢â€ â€™ CHANNEL, `Role` Ã¢â€ â€™ ROLE, `Attachment` Ã¢â€ â€™ ATTACHMENT, `Mentionable` Ã¢â€ â€™ MENTIONABLE; `Option<T>` marks an option optional. Descriptions come from doc comments. `Mentionable` carries `id`, optional `user`/`role` snapshots from `resolved` data, and `is_user()`/`is_role()` helpers; `CommandOptions` and generated decoders expose typed mentionable access.
- **Policy helpers:** `CommandPolicy.new()`, `.cooldown(ms, scope)`, `.check(Check)`, `.middleware(Middleware)`, `.ack(AckStrategy)` and `.defer_ephemeral()` compose route policies as immutable values; existing `CommandPolicy` struct literals remain supported.
- **Typed autocomplete:** `Client.command_decl_autocomplete<T>` / `command_decl_autocomplete_policy<T>` and `CommandModule.command_decl_autocomplete<T>` / `command_decl_autocomplete_policy<T>` register a derived command with a typed `fn(CommandContext, StateStore) -> Result<Reply, CommandError>` autocomplete callback after verifying the command declares an autocomplete option. The public `Command` trait keeps its original v0.18.0 contract (`command_spec()` and `from_context(ctx)` only); autocomplete metadata is computed from `T.command_spec()` with `command_autocomplete_option_names(spec)` (flat compatibility list) and `command_autocomplete_scopes(spec)` (path-scoped `AutocompleteScope` metadata; `autocomplete_scoped_options` resolves a subcommand/group path, and `route_autocomplete_focus_valid`/`route_autocomplete_options_for_event` expose route-level validation). Registration stores both flat and scoped metadata without adding any required trait method, preserving legacy manual implementations. `CommandContext.autocomplete_option_names()` returns only scoped names for the actual subcommand/group path and `focused_option_declared()` reflects that scope; focused options from another path or undeclared options return empty choices before middleware/cooldown in pure and effectful paths. `Client.autocomplete_typed_scopes`/`CommandModule.autocomplete_typed_scopes` accept explicit scopes; existing `autocomplete_typed`/`autocomplete_typed_options` remain compatible for flat/unrestricted manual routes. `CommandContext.focused_option()`, `focused_value()` and `focused_is(name)` plus `CommandOptions.focused_key()` inspect the focused option. They reject duplicate typed autocomplete routes before mutation (duplicate module autocomplete routes invalidate the module). Existing manual `Client.on("autocomplete", ...)` and effectful `AppHandlers.autocomplete` remain unchanged; if a manual and typed route match, the first registered route handles the event. Offline simulation adds `simulate_autocomplete_sub`, script kind `"autocomplete"` with `subcommand`/`options`/`focused`/`value`, and `bdiscord try --autocomplete --subcommand PATH --option key=value --focused OPTION [--value TEXT]`; duplicate `--value` for autocomplete is a CLI usage error.
- **Registration:** `Client.command_decl<T>(handler)`, `Client.command_decl_policy<T>(policy, handler)`, `CommandModule.command_decl<T>(handler)` and `CommandModule.command_decl_policy<T>(policy, handler)` register the generated `ApplicationCommandSpec` through the existing `command_spec_typed` path. No automatic deployment or destructive synchronization is performed.
- **Simulator:** `simulate_slash_sub(bot, name, subcommand, options, opts)` and `bdiscord try --subcommand "role add"` simulate subcommand paths; script steps accept `"subcommand"`.
- **Examples:** `examples/m52-ping`, `m52-user-info`, `m52-options`, `m52-moderation`, `m52-panel`, `m52-workflow`, `m52-groups` and `m52-help`.
- **Component policy helpers:** `ComponentPolicy.new()`, `.owner_param(name)`, `.require_permission(mask)`, `.check(Check)`, `.guard(Guard)`, `.middleware(Middleware)`, `.cooldown(ms, scope)`, `.ack(AckStrategy)` and `.defer_ephemeral()` compose component-route policies; `ComponentPolicy.from_command(policy)` copies command policy defaults. Apply with `ComponentRoute.with_policy(policy) -> Result<ComponentRoute, str>` (validates cooldown and the 16-middleware bound); existing `ComponentRoute` builders and direct field assignments remain supported, and privacy/authorization checks still run server-side before handlers. Module mounting preserves the route policy fields and prepends module guards/middleware ahead of route guards/middleware.

## 0.16.0 M4-M5.1 additions (0.16.0 checkpoint)

All additions are additive; existing public APIs, literals and the 696 M3.1 baseline tests are preserved. M4 adds 4 tests, M5 adds 4 tests and M5.1 adds 3 tests (707 total). Gateway coverage is in [GATEWAY-EVENT-COVERAGE.md](GATEWAY-EVENT-COVERAGE.md); the derive experiment is retained in internal project records.

### Gateway events, intents and cache (M4)

- **Typed events/accessors:** `GuildMembersChunk`, `ThreadListSync`, `ThreadMembersUpdate`, `IntegrationEvent`, `InviteEvent`, `VoiceServerUpdate`, `VoiceChannelEffect`, `MessagePollVote`, `RateLimited`, `ChannelInfo`, `ChannelInfoEntry`, `VoiceChannelStartTimeUpdate`; `Event.guild_members_chunk()`, `thread_list_sync()`, `thread_members_update()`, `thread_member_update()`, `audit_entry()`, `integration_event()`, `invite_event()`, `voice_server()`, `voice_channel_effect()`, `poll_vote()`, `command_permissions()`, `rate_limited()`, `channel_info()`, `user_snapshot()`, `voice_channel_start_time()`, `unknown_payload()`. Unknown events set `Event.unknown = true` and retain the raw payload. `VoiceServerUpdate` intentionally omits the voice connection token.
- **Intents:** `INTENT_AUTO_MODERATION_CONFIGURATION`, `INTENT_AUTO_MODERATION_EXECUTION`; `gateway_event_known(t)`, `gateway_event_intents(t)`, `gateway_event_allowed(intents, t)`, `gateway_intent_name(bit)`, `gateway_intent_privileged(bit)`; `StreamState.ingest_filtered(t, d, prefix, now, intents)`.
- **Member requests:** `GuildMembersRequest.new(guild)`, `query(query, limit)`, `users(ids)`, `presences(on)`, `nonce(nonce)`, `guild_members_request_payload(request)` (opcode 8; query/user_ids exclusivity, limits, duplicate ids and nonce validation).
- **Cache:** `GatewayCache` with bounded `guilds`/`channels`/`threads`/`roles`/`members`/`messages`/`presences`/`voice_states`/`scheduled_events`/`automod_rules`/`invites`/`command_permissions`; `StreamState.cached_guild/channel/thread/role/member/message/presence/voice_state/scheduled_event/automod_rule/invite/command_permissions`; `Cache.remove`/`clear`. `READY`/`GUILD_DELETE` clear caches; `invalidates_rest_cache` covers the new events. Compression remains unsupported because `http.WsConn` has no documented zlib/zstd WebSocket compression support.

### Collectors and developer APIs (M5)

- **Collectors:** `Collector` fields `guild`, `idle_ms`, `last_ms`; `Collector.idle(ms)`, `guild(guild)`, `message(message_id)`; `StreamState.cancel_collector(index)`, `cancel_collectors(kind, custom_id)`, `cancel_all()`; `Event.collector_matches`. Collectors remain event-driven and never block the Gateway or occupy handler workers.
- **Helpers:** `Confirmation.new(title, prompt)`, `ids`, `labels`, `ephemeral`, `reply`, `confirmed`, `cancelled`; `InteractionSession.new(id, user, scope, ttl_ms, now_ms)`, `expired`, `matches`.
- **Developer metadata:** `Client.command_metadata_json()`, `Client.help_text()`, `Client.component_metadata_json()`; `Client.command_spec_typed(spec, policy, handler)` and `CommandModule.command_spec_typed(spec, policy, handler)` with `CommandPolicy` (cooldown/checks/middleware/ack).

### Offline simulator, inspect and doctor (M5.1)

- **CLI:** `bdiscord try <command> [--option key=value]... [--button|--select|--modal] [--value ...] [--field key=value]... [--source-message ID] [--origin-id ID] [--user ID] [--guild ID] [--channel ID] [--permissions N] [--now MS] [--rest-status N] [--script JSON|--script-file PATH] [--json]`; `bdiscord inspect [--json] [--app ID] [--guild ID] [--remote JSON|--remote-file PATH]`; `bdiscord doctor [--json]`.
- **Library:** `SimulatorOptions`, `SimulatorResult`, `SimulatorRestAction`, `SimulatorScriptReport`, `simulate_event`, `simulate_slash`, `simulate_button`, `simulate_select`, `simulate_modal`, `simulate_script`, `simulate_plan`, `inspect_json`, `inspect_text`, `DoctorEnvironment`, `doctor_json`, `doctor_text`, `simulator_demo_client`, `simulator_exec_words`, `simulator_main(app: fn() -> Client)`. `simulator_main` lets independently compiled consumers expose their own routes without dynamic loading; the CLI uses `simulator_demo_client` because dynamic route loading is unavailable. Doctor output reports env-var names and presence booleans only and never prints credential values.

## 0.16.0 M3 / M3.1 additions (0.16.0 checkpoint)

All additions are additive; existing public APIs, literals and the 681 M2 baseline tests are preserved. M3 adds 8 regression/integration tests and M3.1 adds 7 focused correctness/reliability regressions (696 total). The full endpoint status matrix, permissions, intents and limitations are in [ENDPOINT-COVERAGE.md](ENDPOINT-COVERAGE.md). A general-purpose offline example is in `examples/commands-tour` (a workspace member using a workspace-relative path, checked and run offline in CI).

### Application commands and safe deployment

- **Models and typed helpers:** `ApplicationCommand`, `ApplicationCommandOption`, `ApplicationCommandChoice`, `ApplicationCommandSpec`, `ApplicationCommandEdit`, `CommandWriteResult`, `ApplicationCommandPermission`, `GuildApplicationCommandPermissions`; constants `COMMAND_TYPE_*`, `COMMAND_OPTION_*`, `COMMAND_CONTEXT_*`, `COMMAND_INTEGRATION_*`, `COMMAND_PERMISSION_*`, `COMMAND_LIMIT_*` and `OAUTH_SCOPE_*`. `ApplicationCommandSpec.new`, `from_slash`, `from_context_menu`, `parse`, `build`, `option`, `permission`, `localize_name`, `localize_description`, `edit`; `ApplicationCommandOption.new`, `required`, `autocomplete`, `choice`, `localize_name`, `localize_description`; `ApplicationCommandChoice.new`; `ApplicationCommand.to_spec`; `ApplicationCommandEdit.new`/`build`. `Client.command_spec`/`context_menu_spec` and `CommandModule.command_spec`/`context_menu_spec` register typed specs directly; `Client.plan_command_specs`/`deploy_command_specs` plan and deploy explicit typed lists.
- **Validation:** command names, descriptions, context-menu names, option types, nested subcommand/subcommand-group rules, required-before-optional ordering, choices/autocomplete exclusivity, numeric/length bounds, channel types, attachment `file_types`, localizations, contexts, integration types, `default_member_permissions`, `nsfw`, `handler` (entry-point only) and `default_permission`/`dm_permission` are validated before HTTP.
- **CRUD endpoints:** `Rest.global_commands`, `guild_commands`, `global_command`, `guild_command`, `create_global_command`, `create_guild_command`, `edit_global_command`, `edit_guild_command`, `delete_global_command`, `delete_guild_command`, `bulk_overwrite_global_commands`, `bulk_overwrite_guild_commands`. `with_localizations=true` is supported on list endpoints. Discord POST is an upsert: `CommandWriteResult.created` is true only for HTTP 201 and `updated` only for HTTP 200. Bulk overwrite requires `confirm = true`, rejects empty lists, and enforces Discord's documented per-type limits (100 chat input, 15 user, 15 message, 1 global entry point; guild commands reject entry points) rather than an undocumented aggregate 100-command limit.
- **Permissions:** `Rest.guild_command_permissions`, `Rest.command_permissions`, `Rest.edit_command_permissions`. Editing permissions requires a Bearer token (`Rest.new_bearer(token)` / `Rest.is_bearer(api)`); bot-token clients are rejected locally before HTTP. Up to 100 unique permission overwrites are validated. The batch edit endpoint is disabled by Discord and is not implemented.
- **Safe deployment:** `CommandDeploymentMode` (`Plan`, `CreateOnly`, `UpdateOnly`, `Replace`), `CommandDeploymentConfig` (default `Plan`, `apply = false`, `prune = false`, `bulk_replace = false`), `CommandDeploymentItem`, `CommandDeploymentReport`, `Client.plan_commands`, `Client.deploy_commands`, `Client.plan_guild_commands`, `Client.deploy_guild_commands`, `Client.plan_global_commands`, `Client.deploy_global_commands`. `plan_commands` is always read-only. `deploy_commands` requires `apply = true` and a non-plan mode; pruning requires `prune = true` plus explicit `prune_names`; bulk replacement requires `bulk_replace = true` with `Replace` mode and `apply = true`, and cannot be combined with pruning. Empty bulk replacement is rejected. Updates PATCH by remote id, creates POST, explicit prunes DELETE by remote id, and bulk replace PUTs the local list. Reports distinguish `planned_operations`, `attempted`, `confirmed`, `failed`, `ambiguous`, `unattempted` and a safe `error` summary; each item has a `status`. HTTP failures and malformed success responses return a partial report instead of discarding earlier confirmed writes; malformed 201/200/update/bulk responses are ambiguous and never claim complete success. Remote IDs are populated from create/update/bulk responses. Schema comparison normalizes Discord defaults (`contexts` `[0,1,2]`, `integration_types` `[0]`) and canonicalizes choices/localizations to prevent repeated update churn. A planned create that returns HTTP 200 is reported as a `concurrent_upsert` collision and stops further writes. `CommandCollision` reasons are `schema_diff`, `type_mismatch`, `missing_remote` and `concurrent_upsert`. Legacy `SyncMode`/`sync_*`/`plan_*` APIs remain unchanged.
- **Bearer auth:** `Rest.new_bearer(token)` sends `Authorization: Bearer <token>`; `Rest.new(token)` continues to send `Bot <token>`. Empty tokens report `missing bearer token` or `missing bot token` distinctly. `RestRequest.bearer` and `bearer_header(token)` are additive. Scope constants `OAUTH_SCOPE_APPLICATIONS_COMMANDS_UPDATE` (`applications.commands.update`) and `OAUTH_SCOPE_APPLICATIONS_COMMANDS_PERMISSIONS_UPDATE` (`applications.commands.permissions.update`) document the required scopes; scopes are not verified locally. Credential redaction remains in `RestReply`/`ApiError` Show and diagnostics.

### Interactions and replies

- **Interaction metadata:** `Event` gained defaulted fields `application_id`, `interaction_type`, `locale`, `guild_locale`, `context`, `authorizing_integration_owners`, `entitlements_data`, `attachment_size_limit`, `command_id`, `command_guild_id` and `resolved_data`. Accessors: `Event.resolved()`, `resolved_user(id)`, `resolved_member(id)`, `resolved_channel(id)`, `resolved_role(id)`, `resolved_message(id)`, `resolved_attachment(id)`, `authorizing_owner(integration_type)` and `entitlements()`. Malformed metadata/resolved data fails closed without rejecting the interaction.
- **Component interactions:** Menu Action Item (`component_type` 26) interactions parse as `kind = "button"` with `component_type = "26"`; Overflow Menu (`25`) itself is not an interaction component. `ComponentContext.param_matches_actor(name)` reports whether a named route parameter is present and equals the invoking actor id.
- **Autocomplete:** `suggestions_pairs(items: Vec<(str, str)>)` emits distinct display names and values, skips invalid entries and caps at 25 choices. Additive v0.22 development ergonomics: `suggestions_matching(items, query)` and `suggestions_pairs_matching(items, query)` filter case-insensitively by trimmed substring (plain items by item text; pairs by display name or value; empty query keeps all valid entries), preserve order, skip invalid entries and cap at 25; `CommandContext.suggestions_matching(items)` and `CommandContext.suggestions_pairs_matching(items)` apply the current `focused_value()`.
- **Replies and modals:** `Reply.defer_ephemeral()`, `Reply.defer_ephemeral_plan(plan)`, `Reply.modal(modal)`, `Reply.followup_builder(message, ephemeral)`, `Reply.edit_original_builder(message)`, `Reply.followup_panel(panel, ephemeral)`, `Reply.edit_original_panel(panel)`, `Reply.followup_embed(embed, ephemeral)`, `Reply.edit_original_embed(embed)`, `Reply.followup_row(row, ephemeral)`, `Reply.edit_original_row(row)`. Builder helpers return `Result<(), str>` and do not mutate the reply on error. Ephemeral flags propagate from `PanelBuilder.ephemeral` through `MessageBuilder.panel`, `PanelBuilder.reply`/`update` and panel follow-ups; follow-up metadata reflects the effective ephemeral state even when only the builder was marked ephemeral. `ModalBuilder.text_display(text)` and `ModalBuilder.input_with_description(id, label, description, style, required, max_length)` add top-level Text Display and Label descriptions; modal text displays count toward the 5-component and 4000-character limits.
- **Validation:** `message_data_valid(data)`, `message_value_valid(value)` and `components_valid(components, v2)` validate raw message/component payloads. Callback data for kinds 4/7/6 validates message data; kind 5 deferred data allows only the `EPHEMERAL` flag (64); kind 9 validates modal components, rejects `disabled` controls and duplicate control `custom_id`s, and enforces aggregate text; kind 8 validates autocomplete choices. Raw message validation checks allowed flag bits, duplicate `allowed_mentions.parse` entries, embed shapes/total characters, legacy poll/attachments/message_reference shapes, duplicate component `id`/`custom_id` values, and `attachment://` references against the message's `attachments` filenames.

### Components V2 builders and validation

- **New builders/models:** `MenuActionItem` (`new`, `danger`, `link`, `description`, `emoji`, `disabled`, `build`), `OverflowMenuBuilder` (`new`, `group`, `item`, `link`, `add`, `build`), `MediaGalleryItem` (`new`, `description`, `spoiler`), `ThumbnailSpec` (`new`, `description`, `spoiler`, `size`), `CollapsibleBuilder` (`new`, `item`, `text`, `separator`, `action_row`, `section`, `section_thumbnail`, `section_link`, `section_thumbnail_spec`, `section_overflow`, `gallery`, `gallery_items`, `file`, `build`), `V2Builder` (top-level Components V2 without a Container). Constants `COMPONENT_*`, `COMPONENTS_V2_MAX` (40), `COLLAPSIBLE_ITEMS_MAX` (10), `OVERFLOW_GROUPS_MAX`/`OVERFLOW_ITEMS_MAX` (8), `GALLERY_ITEMS_MAX` (10), `THUMBNAIL_DESCRIPTION_MAX` (1024).
- **PanelBuilder additions:** `new_top_level()`, `section_texts(texts, button_id, button_label)` (1Ã¢â‚¬â€œ3 Text Displays), `file(url, spoiler)` (type 13, `attachment://` only), `collapsible(builder)` (type 24), `section_overflow(text, menu)` (section accessory type 25), `section_thumbnail_spec(text, spec)` (thumbnail description/spoiler/size), `gallery_items(items)` (per-item descriptions/spoilers), `ephemeral(on)`. Discord counts the Container itself toward the 40-component message limit; `PanelBuilder.components_count` starts at 1 for a Container panel and 0 for a top-level V2 panel. Component counts include collapsible children and overflow menu items; aggregate text includes collapsible text. `RowBuilder.overflow(menu)` adds an Overflow Menu to an action row (buttons + overflow up to 5, not with selects); `RowBuilder.premium(sku_id)` adds a style-6 premium button; `RowBuilder.button_emoji_only(...)` adds an emoji-only button; `SelectMenuConfig` plus `select_options_config`/`user_select_config`/`role_select_config`/`mentionable_select_config`/`channel_select_config` add min/max/disabled controls. `MessageBuilder.row` rejects overflow rows because legacy messages cannot use Components V2.
- **Raw validation:** Components V2 requires the `IS_COMPONENTS_V2` flag (32768), rejects content/embeds/poll/stickers, enforces 40 components (including the Container) and 4000 aggregate text characters, and validates allowed component types/contexts (top-level, container, collapsible, section, action row, accessory, overflow). Legacy messages allow up to 5 action rows of buttons or one select and reject V2-only components. File requires `attachment://`; media/thumbnail accept http(s) or `attachment://`; `attachment://` references must match an attachment filename in the same message payload. Section children are Text Displays and accessories are Button/Thumbnail/Overflow Menu; collapsibles cannot nest; overflow menus have 1Ã¢â‚¬â€œ8 groups and 1Ã¢â‚¬â€œ8 items total.
- **M3.1 limitations:** the batch edit command permissions endpoint is disabled by Discord; Bearer scopes (`applications.commands.update`, `applications.commands.permissions.update`) are documented by constants but not verified locally; concurrent command registration is not prevented (Discord POST is an upsert); component validation is structural and does not replace server-side authorization or content validation; no authenticated Discord operations or publication were performed.

## 0.16.0 M2 additions (0.16.0 checkpoint)

All additions are additive; existing public APIs, literals and the 664 M1 baseline tests are preserved. M2 adds 13 regression tests and 4 follow-up negative/authorization/pagination tests (681 total). The full endpoint status matrix, permissions, intents and limitations are in [ENDPOINT-COVERAGE.md](ENDPOINT-COVERAGE.md).

- **Users and DMs:** `Rest.current_user`, `Rest.user`, `Rest.modify_current_user` (`CurrentUserEdit`), `Rest.current_user_guilds` (`CurrentUserGuildsOptions`, `PartialGuild`, bounded `CursorPage`), `Rest.current_user_guild_member`, `Rest.leave_guild`, `Rest.create_dm`, `Rest.create_group_dm`, `Rest.current_user_connections` (`Connection`). `current_user_guild_member` and `current_user_connections` are OAuth2-only user-token endpoints; bot tokens normally receive 401/403. Group-DM access tokens are credentials and are never shown; `User` Show redacts email.
- **Guild and member search:** `Rest.search_guild_messages` (`GuildSearchOptions`, `GuildSearchResult`) with official filters, nested message results, 202 indexing handling (`ApiError { kind: "indexing" }` with `retry_ms`) and validation. Existing `Guild.search_members` remains supported.
- **Guild extras:** `Rest.guild_with_counts`, `Guild.set_channel_positions` (`ChannelPosition`), `Rest.guild_role`, `Rest.guild_role_permissions`, `Rest.guild_member_permissions`, `Guild.role_member_counts` (`RoleMemberCount`), `Rest.modify_current_member` (`CurrentMemberEdit`), `Rest.add_guild_member` (`AddGuildMember`, Show redacts `access_token`).
- **Voice:** `Rest.voice_regions`, `Rest.guild_voice_regions` (`VoiceRegion`), `Rest.current_user_voice_state`, `Rest.user_voice_state`, `Rest.modify_current_user_voice_state` (`CurrentVoiceStateEdit`), `Rest.modify_user_voice_state` (`UserVoiceStateEdit`).
- **Modern pins and messages:** `Rest.channel_pins_page` (new `/channels/{id}/messages/pins` endpoint, ISO8601 cursor, `PinPage`/`MessagePin`), `Rest.pin_message_modern`, `Rest.unpin_message_modern`, `Message.pin_modern`/`unpin_modern`; legacy `/pins` methods remain. `Rest.reaction_users_page_type` adds `type` (`REACTION_NORMAL`/`REACTION_BURST`). `Rest.send_message_typed`/`Rest.edit_message_typed` return `Message`; `MessageBuilder` adds `nonce`, `tts` and `enforce_nonce`.
- **Threads:** `Channel.start_thread_options` (`ThreadStartOptions`), `Channel.start_thread_from_message_options` (`ThreadFromMessageOptions`), `Channel.start_forum_thread_options` (`ForumThreadCreate`), `ThreadEdit.reason`, `Channel.active_threads_full` (`ActiveThreads`), `Thread.member_with_member`, `Thread.members_page_with_member`. Archived public/private timestamp cursors and joined-private snowflake cursors remain as in M1.
- **Webhooks:** typed `Rest.create_webhook_info` (`WebhookCreate`), `channel_webhooks_info`, `guild_webhooks_info`, `webhook_info`, `webhook_with_token`, `modify_webhook_info`, `modify_webhook_with_token`, `delete_webhook_reason`, `delete_webhook_with_token`; `Webhook.execute_message` (`Option<Message>`), `edit_message_typed`, `get_message_typed`, `delete_message_typed`, `execute_slack`, `execute_github`; `WebhookMessageOptions`. Token paths omit Authorization; `WebhookInfo`/`Webhook` Show redact tokens.
- **Invites:** `Rest.delete_invite_typed`, `invite_target_users`, `add_invite_target_user`, `remove_invite_target_user`, `update_invite_target_users` (multipart CSV), `bulk_add_invite_target_users`, `bulk_remove_invite_target_users`, `invite_target_users_job_status` (`InviteTargetUsersJobStatus`); `InviteOptions` adds `target_user_ids`/`role_ids`; `Invite` parses `roles` and partial guild fields.
- **Applications:** `Rest.current_application`, `Rest.modify_current_application` (`ApplicationEdit`, `InstallParams`), `Rest.application_activity_instance` (`ActivityInstance`, `ActivityLocation`); `Application` parses additional documented fields.
- **Shared typed REST helpers:** `Rest.checked_shared`, `checked_reason_shared`, `checked_multipart`, `checked_multipart_reason`, `checked_multipart_shared`, `checked_multipart_reason_shared`, `checked_json_shared`, `checked_json_reason_shared`. The REST layer retries only confirmed 429 responses; transport/5xx failures are never retried automatically, so destructive operations are not replayed on ambiguous outcomes.
- **M2 limitations:** no command deployment APIs (future APIs must default to read-only planning; destructive pruning/replacement require explicit opt-in); OAuth2 role connections, guild widget PNG, outgoing webhook events, Create Channel Invite `target_users_file` multipart and full application-command CRUD remain deferred; no authenticated Discord operations or publication. (Historical M2 limitations; the published v0.19.0-preview release subsequently adds OAuth2 role connections, a guild widget PNG `BinaryReply`, the verified inbound Webhook Events endpoint, invite `target_users_file` multipart, typed read-only-by-default command deployment, the OAuth2 framework and bounded pagination collectors.)

## 0.16.0 M1 additions (0.16.0 checkpoint)

All additions are additive; existing public APIs, literals and the 642 v0.15.0-preview baseline tests are preserved. M0 commit `e3450d2` adds 6 compatibility tests; M1 adds 16 tests (664 total).

- **Structured errors:** `FieldError` (`path`, `code`, `message`) and additive defaulted `ApiError` fields `message`, `errors: Vec<FieldError>` and `truncated`. `parse_api_error_body(status, body, retry_ms)` and `api_error_from_reply(reply)` parse Discord's nested `errors` tree, flatten field paths, map stable code names and never store the raw response body. Limits: `ERROR_BODY_MAX_BYTES` (65536), `ERROR_JSON_MAX_DEPTH` (16), `ERROR_MAX_DEPTH` (8), `ERROR_MAX_FIELDS` (64), `ERROR_MESSAGE_MAX_CHARS` (512), `ERROR_PATH_MAX_CHARS` (256), `ERROR_CODE_MAX_CHARS` (64). Messages, field errors and Show output sanitize terminal controls and redact bot/Bearer/token/authorization/webhook credentials. Helpers: `ApiError.is_auth()`, `is_permission()`, `is_conflict()`, `is_validation()`, `has_field_errors()`, `field_error(path)`, `code_name()`, `error_code_name(code)`. `Rest.checked`/`checked_reason` populate the structured fields; `Rest.checked_json`/`checked_json_reason` return `Result<std.json.Value, ApiError>` and turn malformed success bodies into a bounded `parse` error.
- **Reusable pagination:** `CursorPage<T: Discard>` with `CursorPage.next(requested)`/`is_empty()`; concrete `MessagePage`, `ArchivedThreadsPage`, `JoinedPrivateArchivedThreadsPage`, `PinPage` and `AuditLogPage`. Page helpers for existing endpoints only: `Rest.messages_page`, `Guild.members_page`, `Guild.bans_page`, `Rest.reaction_users_page`, `Rest.poll_voters_page`, `ScheduledEvent.users_page`, `Thread.members_page`, `Rest.entitlements_page`, `Rest.sku_subscriptions_page`, `Rest.audit_log_page`, `Channel.archived_threads_page` and `Channel.joined_private_archived_threads_page`. Helpers reject malformed/oversized pages, duplicate ids (`duplicate_item`), repeated or non-progressing cursors (`stalled_cursor`) and wrong-channel messages. Archived public/private threads use ISO8601 timestamp cursors; joined private archived threads use snowflake thread-id cursors. Legacy `Channel.archived_threads` keeps its existing behaviour. `PinPage`/`parse_pin_page` and `MessagePin` model the paginated pins response; the new pins endpoint is not added in M1.
- **Model expansion:** new `User`, `Application`, `MessagePin`, `WebhookInfo`, `ResolvedData`, `Activity`, `ClientStatus`, `RoleColors`, `RecurrenceRule` and `ThreadMetadata`; additive defaulted fields on `Guild`, `Channel`, `Member`, `Role`, `Message`, `Thread`, `ThreadMember`, `Presence`, `Reaction`, `Poll`, `Invite`, `AuditLog`, `ScheduledEvent`, `GuildPreview` and `Attachment`; `AuditLog.parse_strict`. `WebhookInfo` Show redacts its token; `ResolvedData` Show reports counts only.
- **Recorded correction:** future command deployment APIs must default to read-only planning; destructive pruning/replacement require explicit opt-in. `SyncMode` is unchanged and no command deployment API was added in M1; the new `CommandSyncMode`/`CommandSyncConfig` design is deferred to a later milestone.
- **M1 limitations:** no M2 endpoints (users/DM/search/new pins/webhooks/invites); no authenticated Discord operations or publication; model expansion covers selected fields only; `Channel.archived_threads` remains the legacy method while `archived_threads_page` enforces timestamp cursors.

## 0.15.0 M6 additions

All additions are additive; existing public APIs and the 635 M5 baseline tests are preserved.

- **Application permissions:** `parse_permission_bits(text)`, `app_permissions(d)`, `default_member_permissions(d)` and `has_app_permission(permissions, bit)` in `permissions.blood`; `Event.app_permissions` parsed from interaction `app_permissions` and `Event.app_has_permission(bit)`; `Check.app_permission_all(mask)` and `Check.app_permission_any(mask)`; `SlashCall.app_permissions`. Application permissions are evaluated separately from the invoking member's `permissions`. Missing, malformed, negative and overflowing bitfields fail closed as 0; Administrator in `app_permissions` implies every application permission. `default_member_permissions` returns 0 for null/missing/malformed command fields; inspect the JSON field directly when an explicit `"0"` restriction must be distinguished from an absent field.
- **Credential redaction:** `LogRecord.redacted()` now also redacts field keys containing `passphrase`, `certificate`, `private`, `mnemonic`, `recovery`, `verifier`, `assertion`, and exact keys `pin`, `otp`, `totp`, `jwt`, `nonce`, `csrf`, `xsrf`, `seed` and `pkce`. Caller-provided `message` text remains unsanitized.
- **Private storage file permissions:** `file_security.blood` exposes `PRIVATE_FILE_MODE` (`0o600`), `private_file_mode_supported()`, `secure_file_mode(fd)` and `secure_existing_file(path)`. On POSIX, `Log.File`/`Log.AsyncFile` and `StateBackend.File`/`StateBackend.Journal` tighten created and existing state, journal, manifest, backup and log files to owner-only permissions; permission failures fail closed with `permission failed` instead of continuing with a world-readable file. Windows has no POSIX mode bits, so the helpers are no-ops there.
- **Async logging accounting:** `LogControl` gained default `attempted()`, `filtered()`, `enqueued()`, `in_flight()`, `rejected()` and `failed()` counters. `Log.AsyncFile` implements all of them; `Log.File`/`Log.Stdio` implement `attempted()`, `filtered()` and `failed()` (async-only counters return 0). General identity: `attempted == filtered + written + rejected + failed + queued + in_flight`; `dropped == rejected + failed`; `enqueued == written + failed + queued + in_flight`. `rejected` counts pre-enqueue drops (invalid config, oversized record, closed logger or full queue); `failed` counts post-enqueue write/rotation failures. Queue-overload behavior: when the bounded queue is full, `emit` increments `rejected` and `dropped`, does not block and does not set `last_error`; the record is not enqueued. The async worker now merges per-record deltas into shared counters instead of publishing a stale local snapshot, so concurrent `emit` drops and errors are preserved.
- **Standalone bot M6 composition:** the separate standalone bot project composes `http.Client.Reactor` + `HttpPoolMetrics.Reactor`, `StateBackend.Journal`, `Log.AsyncFile` with a forked worker and shutdown/join, and `RateLimits.Shared` together in its live path. Its configuration adds `BOT_LOG_ASYNC_QUEUE_CAPACITY` (1..=65536, default 1024) and `log_file_config`/`state_backend_config` helpers. The SDK remains general-purpose; no bot-specific APIs were added.
- **Sharding and coordination boundaries:** the supervisor accepts at most 64 shards (`ShardSupervisorConfig.max_shards` 1..=64); discovery rejects counts outside that bound and explicit counts below Discord's recommendation. Background scheduling and background workers run only on shard zero; reminders and scheduled tasks remain shard-zero-only. All coordination is single-process only: separate processes have independent IDENTIFY gates, rate-limit books, presence pacing and scheduler state, with no cross-process lock, leader election, shared IDENTIFY budget or exactly-once scheduled-job guarantee. Persistent scheduler state may duplicate jobs across processes; manual shard processes must coordinate IDENTIFY externally.
- **M6 limitations:** POSIX mode tightening is a no-op on Windows; no cross-process state/log lock is provided; no audited TLS/crypto, HTTP interaction signature verification or voice/DAVE support is claimed at the v0.16.0 checkpoint. Per-command guild application-command permission REST endpoints (`Rest.guild_command_permissions`, `Rest.command_permissions`, `Rest.edit_command_permissions`) are implemented and offline-tested; the PUT requires a caller-supplied Bearer token with documented `applications.commands.permissions.update` scope. At that checkpoint OAuth2 authorization flows, token acquisition/refresh and local scope verification were not implemented; the published v0.19.0-preview release adds the OAuth2 framework (including callback validation and `/oauth2/@me` helpers) and verified inbound HTTP interactions/Webhook Events, and v0.22 core development adds local per-request scope/refresh guards and bounded token-store/lifecycle helpers (see [OAUTH2.md](OAUTH2.md)); the batch edit-permissions endpoint is disabled by Discord and not implemented. No authenticated live verification or publication was performed for v0.15.0-preview.

## 0.15.0 M5 additions

All additions are additive; existing public APIs and the 617 M4 baseline tests are preserved.

- **Shard discovery and supervision:** `ShardSupervisorConfig` (`max_shards` default 64, `shard_count` default 0 = discover, `max_restarts` default 1, `restart_backoff_ms` default 0, `stop_on_fatal` default true, optional `presence`), `ShardSupervisorConfig.default()`/`validate()`, `ShardPlan`, `Discovery.plan(config)`/`Discovery.resolve(body, config)`, `ShardReport`, `ShardSupervisorReport` and `ShardSupervisorReport.diagnostics_json()`. Discovery validates `GET /gateway/bot` against the configured bound (1..=64 shards), rejects explicit counts below Discord's recommendation and requires enough session starts for the resolved count. `StartGate.may_retry_bounded`, `should_retry_bounded` and `gate_should_retry_bounded` provide bounded retry decisions.
- **Single-process supervisor entry points:** `ShardClientFactory` with `ShardClientFactory.Config(config)` and `Client.to_config(bot)`; `Client.run_shards_controlled_with_transport`, `Client.run_shards_controlled_shared_with_transport`, `Client.run_shards_controlled_with_transport_factory`, `Client.run_shards_controlled_shared_with_transport_factory`, `Client.run_shards_controlled_effectful_with_transport`, `Client.run_shards_controlled_effectful_jobs_with_transport`, `Client.run_shards_controlled_effectful_with_transport_factory` and `Client.run_shards_controlled_effectful_jobs_with_transport_factory`. Shards share one `StartGate`, one ambient `RateLimits` service, one ambient `BackgroundScheduler` (only shard zero ticks it) and one `RunControl`; each shard has independent `GatewaySession` state and its own `RunReport`. `ShardSupervisorReport` aggregates counters and keeps per-shard reports. Fatal closes and invalid configuration stop all shards cooperatively; retries refresh discovery through the generation-checked gate and are bounded by `max_restarts`.
- **Presence and outbound pacing:** `PresenceActivity` (`playing`, `streaming`, `listening`, `watching`, `competing`, `state`), `PresenceUpdate` (`online`, `idle`, `dnd`, `invisible`, `activity`, `afk`, `since`), `presence_payload(update)`, `PresenceMetrics`, `GatewayPacer`, `GatewayPresence` (`Noop`, `Queue`), `presence_queue_new`/`presence_queue_set`/`presence_queue_pending`/`presence_queue_metrics`/`presence_queue_release`, and `presence_send_deadline`. `ClientConfig.presence` accepts an initial `PresenceUpdate`; `Client.presence` stores the validated opcode 3 payload sent after READY. Runtime updates use `GatewayPresence.Queue` with `Client.run_report_controlled_effectful_with_transport_presence` or `Client.run_report_controlled_shared_with_transport_presence`. Presence is coalesced and paced at 5 per 20 seconds per connection and shares the 120/60s Gateway send window; heartbeats, IDENTIFY and RESUME are always sent immediately and presence send deadlines are capped before the next heartbeat. `RunReport.presence` and `RunReport.diagnostics_json()` expose sent/dropped/coalesced/critical counters.
- **Shared rate limits and scheduler deduplication:** supervisor entry points use the ambient `RateLimits` service; provide `RateLimits.Shared` to share one rate-limit state across all shards. Background scheduling and background workers run only on shard zero; reminders and scheduled tasks remain shard-zero-only. This prevents duplicated scheduled jobs and repeated side effects inside one process.
- **Scheduler readiness and shutdown:** `background_scheduler_loop` signals readiness failure when `BackgroundScheduler.restore` fails; effectful runs fail closed with `invalid` and `"background scheduler failed to start"` and join all workers. Cooperative shutdown stops and joins the scheduler and workers.
- **Bounded async logging:** `LogControl.queued()` and `LogControl.capacity()` (default 0 for synchronous layers) report the bounded `Log.AsyncFile` queue length and capacity. Queue saturation drops records without blocking Gateway heartbeat processing.
- **M5 limitations and cross-process boundaries:** all shard coordination is single-process only. Separate processes have independent IDENTIFY gates, rate-limit books, presence pacing and scheduler state; there is no cross-process lock, leader election, shared IDENTIFY budget or exactly-once scheduled-job guarantee. Persistent scheduler state may duplicate jobs across processes. Manual shard processes must coordinate IDENTIFY externally. `Client.to_config` does not copy routes, observers, collectors or scheduled tasks; use a custom `ShardClientFactory` layer when shards need them. Presence updates may be coalesced or dropped under saturation or reconnect. No authenticated live verification or publication was performed.

## 0.15.0 M4 additions

All additions are additive; existing public APIs and the 610 M3 follow-up baseline tests are preserved.

- **Bounded append logging:** `Log.File(config)` keeps its existing API and `LogControl` surface but now appends to the active file instead of rewriting the whole file. It tracks the active size, validates an existing file once, rotates at `max_bytes`, and preserves credential-field redaction and JSON Lines output.
- **Asynchronous file logger:** `Log.AsyncFile(config)` implements `std.Log`, `LogControl` and `LogAsyncRuntime`. `LogFileConfig` gained defaulted `async_queue_capacity` (default 1024, 1..=65536; `LOG_ASYNC_QUEUE_LIMIT`). `LogAsyncRuntime.worker_state()` returns the worker handle; fork `Log.async_file_worker(state)` in the same scope as the provided layer, and call `LogControl.shutdown()` before joining the worker. `Log.async_file_drain(state)` is a synchronous drain helper for tests/benchmarks.
- **Non-blocking emit and barriers:** `Log.AsyncFile.emit` only enqueues into the bounded queue under a short mutex and never performs disk I/O; the dedicated worker performs bounded appends and rotation outside the mutex. `LogControl.flush()` is a synchronous barrier for records enqueued before the call; `LogControl.shutdown()` stops accepting records, drains the queue and waits for the worker. `LogControl.shutdown()` has a default `true` implementation for synchronous layers.
- **Drop and failure reporting:** queue saturation, closed state, invalid config, oversized records and filesystem/rotation failures increment `LogControl.dropped()`; filesystem/config failures set `LogControl.last_error()` to a short static code. `flush()`/`shutdown()` return false when a recorded error remains.
- **M4 limitations:** `Log.File` remains synchronous and must not be used on Gateway/acknowledgement paths; use `Log.AsyncFile` there. `flush()` and `shutdown()` are explicit barriers and must not be called from Gateway/acknowledgement paths. The async worker must be forked and shut down by the caller; no compression or cross-process log locking is implemented. No authenticated live verification or publication was performed.

## 0.15.0 M3 additions

All additions are additive; existing public APIs and the 598 M2 baseline tests are preserved.

- **Opt-in journal backend:** `StateBackend.Journal(config)` (needs `std.sys.Fs`) stores a checksummed snapshot at `config.path`, appends checksummed records to `<path>.journal`, compacts periodically into a new snapshot, rotates backups at `<path>.bak`, `<path>.bak.1`, ... and migrates a v0.14.0 version-1 JSON file at `config.path` on hydrate after retaining a backup. `state_journal_path(base)`, `state_backup_path(base, index)` and `state_manifest_path(base)` expose the derived paths. Compaction writes a checksummed manifest (`<path>.meta`) with the latest snapshot sequence; mutations and flushes revalidate snapshot sequence and journal size under the operation lock and reject stale writers with `StateError { kind: "stale" }`. Backup recovery fails closed with `kind: "incomplete"` when the backup plus journal cannot cover the manifest sequence.
- **Configuration:** `StateBackendConfig` gained defaulted `journal_compact_records` (default 64, 1..=100000), `journal_max_bytes` (default 1 MiB, 256..=64 MiB), `journal_backups` (default 2, 1..=8) and `journal_sync` (default true). Constants: `STATE_JOURNAL_VERSION` (2), `STATE_JOURNAL_DEFAULT_COMPACT_RECORDS`, `STATE_JOURNAL_DEFAULT_MAX_BYTES`, `STATE_JOURNAL_DEFAULT_BACKUPS`, `STATE_JOURNAL_MAX_COMPACT_RECORDS`, `STATE_JOURNAL_MAX_BACKUPS`.
- **Hydration diagnostics:** `HydrationReport` gained defaulted `recovered`, `truncated_bytes`, `migrated`, `journal_records` and `backup_used`.
- **Recovery:** interrupted compaction (stale journal records after a snapshot), truncated trailing records, missing primary snapshots with retained backups and v1 migration are recovered; complete corrupt records, checksum mismatches, sequence gaps and incompatible versions fail closed. A trailing incomplete record is treated as an interrupted unacknowledged append and truncated.
- **Locking and durability:** each hydrate/mutating operation takes an advisory exclusive lock via `std.sys.Fs.try_lock_path`; contention returns `StateError { kind: "locked" }`. The lock is per-operation and advisory; it does not claim lifetime ownership or guarantees beyond Blood's filesystem locking. With `journal_sync = true`, appends and snapshot/backup writes flush with `SyncMode.Stable`; with `journal_sync = false`, writes use atomic rename/append without `fsync` and are not power-loss durable. Snapshot/backup replacement is atomic via rename; journal appends are serialized under the advisory lock.
- **M3 limitations:** no SQL backend, no cross-process lock beyond Blood's advisory lock, no lifetime lock, no authenticated live verification and no publication.

## 0.15.0 M2 additions

All additions are additive; existing public APIs and the 588 M1 baseline tests are preserved.

- **Reservation state:** `RateBucket` (`key`, `known`, `limit`, `remaining`, `reset_at_ms`, `in_flight`, `epoch`), `RateInFlight` (`id`, `route_key`, `bucket_key`, `epoch`, `window_start_ms`, `deadline_ms`), `RateReservation` (`granted`, `wait_ms`, `global`, `expired`, `id`, `category`, `route_key`, `bucket_key`, `bucket_prefix`, `epoch`, `window_start_ms`, `deadline_ms`), and constants `RATE_BUCKET_CAP` (256), `RATE_IN_FLIGHT_CAP` (1024), `RATE_GLOBAL_WINDOW_MS` (1000) and `RATE_PROBE_WAIT_MS` (1).
- **Atomic reservation operations:** `RateBook.reserve`, `RateBook.complete`, `RateBook.complete_ambiguous`, `RateBook.cancel`; `RateLimits` service ops `reserve(method, path, now, deadline_ms)`, `complete(reservation, reply, now)`, `complete_ambiguous(reservation, now)` and `cancel(reservation, now)`; and the deadline-aware helper `rate_limit_acquire(method, path, deadline_ms)`. `reserve` atomically checks the legacy cooldown, the per-book global pacing window (default 50 requests/second) and the route bucket, decrements known remaining capacity and records an in-flight reservation before HTTP. `complete` reconciles response headers with `min` and bucket epochs so out-of-order replies cannot restore consumed capacity; `complete_ambiguous` never refunds capacity; `cancel` refunds only when no request was sent. Bot, interaction-callback and webhook books remain separate.
- **REST and worker integration:** `Rest.perform_shared`, `worker_http`, `HandlerRuntime.request_once` and `ack_http` reserve before sending and complete or cancel according to the outcome. `RestReply` and `RateLimit` gained additive `limit` (`X-RateLimit-Limit`, default `-1`) and `scope` (`X-RateLimit-Scope`, default `""`) fields; `RestReply` Show sanitizes `scope`.
- **Opt-in acknowledgement workers:** `RuntimeConfig.ack_workers` (default `1`, validated `1..=4`) controls how many acknowledgement workers consume the urgent queue. The default remains one worker; higher values are opt-in and rely on the reservations above.
- **Diagnostics:** `RateLimitState.diagnostics_json` reports bucket and in-flight counts per book; reservation state never stores or prints tokens, paths or bodies.
- **M2 limitations:** no M3 work, authenticated live verification or publication; the reservation state is per-process and coordinated across independent clients only through `RateLimits.snapshot`/`adopt`.

## 0.15.0 M1 additions

All additions are additive; existing public APIs and the 578 v0.14.0 baseline tests are preserved.

- **Acknowledgement latency metrics:** `AckLatencyMetrics` (`ack_attempts`, queue-wait and HTTP-duration sample counts, totals, maxima and fixed buckets, plus optional HTTP pool counters), `AckLatencyMetrics.json()`, and `RunReport.ack_latency`. `RunReport.diagnostics_json()` adds an `ack_latency` object; existing keys are unchanged.
- **Optional HTTP pool metrics:** `HttpPoolSnapshot`, `HttpPoolMetrics` service with `HttpPoolMetrics.Noop` (default for existing entry points and `ClientFetch` consumers) and `HttpPoolMetrics.Reactor` (reads `http.ClientReactorCtrl.dials()`, `reuses()`, `idle_count()` and `active_count()`). Provide `HttpPoolMetrics.Reactor` alongside `http.Client.Reactor` to record connection reuse.
- **Pooled-metrics run entry point:** `Client.run_report_controlled_effectful_with_pool_metrics` accepts caller-provided `RateLimits`, `GatewayTransport`, `BackgroundScheduler` and `HttpPoolMetrics`. Existing effectful entry points keep the no-op pool metrics and remain source-compatible.
- **Deadline-aware acknowledgement processing:** acknowledgement callbacks wait for a known rate-limit cooldown only when it fits the remaining interaction deadline, cap the single HTTP attempt timeout to the remaining budget, never retry an ambiguous transport failure or a rejected callback, and use an acknowledgement claim gate to suppress duplicate deferred acknowledgements. One acknowledgement worker remains the default; higher concurrency is not enabled pending M2 atomic rate-limit reservations.
- **Delivery timing field:** `Delivery.enqueued_ns` (default `0`) records the monotonic enqueue time used for queue-wait metrics.
- **Instrumentation scope:** queue wait is measured from enqueue to acknowledgement-worker start; HTTP duration is the total single callback attempt; connection reuse is reported only when the HTTP transport exposes it. Connect/TLS/header phase timings are not exposed by the current `http.Client` service and are not reported.
- **M1 limitations:** no authenticated live verification; the 500 ms p95 target is a measurement objective, not a guaranteed result; `ClientFetch` consumers keep the no-op pool metrics; no M2 work.

## 0.14.0 additions

All additions are additive; existing public APIs and the 507 v0.13.2 baseline tests are preserved.

### M1

- **Safe command synchronization:** `SyncMode` (`Replace`, `CreateOnly`, `PlanOnly`), `CommandCollision`, `SyncReport`, `Client.sync_guild_mode`, `Client.sync_global_mode`, `Client.plan_guild`, `Client.plan_global`. `Replace` preserves existing sync behaviour. `CreateOnly` POSTs only commands absent from the remote snapshot, reports `schema_diff` and `type_mismatch` collisions without writing them, distinguishes HTTP 201 (`created`) from HTTP 200 (`upserted`), and stops further writes after a `concurrent_upsert` collision. `PlanOnly` performs one GET and never writes. Discord command POST is an upsert; concurrent registrars are not prevented, so run one registrar per application/guild or coordinate externally.
- **Interaction-scope diagnostics:** `RunReport.scope_filtered`, `DispatchState.scope_filtered`, and `DeliveryCount` scope counters; included in `RunReport.diagnostics_json()` and preserved by `merge_worker_failure`.
- **Typed context menus:** `ContextMenuContext` (`target_user`, `target_message`, `options`), `Client.context_menu_typed`, `CommandModule.context_menu_typed`, `CommandModule.context_menu_policy`. Route-level checks, middleware and cooldowns run before typed context-menu handlers exactly like typed slash commands.

### M2

- **Shared rate limits:** `RateLimits` (`wait`, `observe`, `global_waiting`, `snapshot`, `adopt`), `RateLimitState` (`bot`, `interactions`, `webhooks`), `RateLimitState.new`, `RateLimitState.shared`, `rate_limit_category`, `RateLimitState.diagnostics_json`, layers `RateLimits.Local` and `RateLimits.Shared`. Bot, interaction-callback and webhook books stay separate; locks are held only for in-memory book operations, never across HTTP. Interaction callbacks use the sanitized shared `METHOD/interactions/:id/:token/<suffix>` route shape (tokens omitted) and remain isolated from bot and webhook books even under `global` or `shared` 429 scopes; future per-interaction isolation would require bounded per-interaction keys and is not added here. Existing `WorkerLimits`/`RunLimits` remain and share the same state; existing `Rest` APIs and `Rest.book`/`Rest.adopt` are unchanged.
- **Shared REST/preflight/run entry points:** `Rest.request_shared`, `Rest.request_reason_shared`, `Rest.request_multipart_shared`, `Rest.request_multipart_reason_shared`, `Client.sync_guild_mode_shared`, `Client.sync_global_mode_shared`, `Client.plan_guild_shared`, `Client.plan_global_shared`, `Client.run_report_controlled_shared`, `Client.run_controlled_shared`. Use `provide { RateLimits.Shared(state) }` to coordinate preflight REST calls and runtime workers.

### M3

- **Effectful logging layers:** `Log.File(config: LogFileConfig)` and `Log.Stdio(min_level: LogLevel)` implement Blood's `std.Log` service plus `LogControl` (`flush`, `written`, `dropped`, `rotated`, `last_error`). `LogFileConfig` (`path`, `max_bytes`, `max_files`, `min_level`), `LogFileConfig.new`, `LogFileConfig.validate`, `LOG_FILE_MIN_BYTES`, `LOG_FILE_MAX_BYTES_LIMIT`, `LOG_FILE_MAX_FILES_LIMIT`.
- **Bounded JSON Lines file logging:** synchronous writes serialized by a short mutex; active file rotates at `max_bytes`; at most `max_files` files (active + `path.1` ... `path.(max_files-1)`) are retained; invalid configuration, oversized records, malformed existing files and filesystem failures drop the record and report a short error code without crashing or truncating.
- **Stdio logging:** `Log.Stdio` writes redacted JSON Lines to stderr and reports write failures through `LogControl`.
- **Effectful helpers:** `LogRecord.emit()` and `Client.log_effectful(...)` emit redacted records through `std.Log`; without a provided layer the standard `std.Log.Null` default keeps existing silent behaviour. Existing pure `Logger`, `LogRecord`, `Client.log`, `Client.on_log` and `Client.diagnostics` APIs are unchanged. Caller-provided message text is not auto-sanitized (same contract as `LogRecord.redacted`); credential-like field keys are redacted. With Blood 0.0.29, tests can provide `std.Log.Sim` and inspect `std.sim.Log.events()` to verify redacted capture without file I/O; see the `std.Log.Sim` regression in `apps/bdiscord/m3_v014_tests.blood`.
- **M5 integration note:** `Log.File` writes synchronously and holds its layer mutex during file I/O. Do not call it from Gateway heartbeat or acknowledgement paths; use the bounded `Log.AsyncFile` layer (with `LogControl.queued()`/`capacity()` diagnostics) or another non-blocking sink so filesystem latency cannot delay heartbeats or acknowledgements.

### M4

- **Durable state service:** `StateBackend` (`hydrate`, `get`, `put`, `put_if_absent`, `take`, `increment`, `remove`, `prune`, `clear`, `len`, `bytes`, `flush`), `StateBackendConfig` (`path`, `max_entries`, `max_key_bytes`, `max_value_bytes`, `max_total_bytes`, `default_ttl_ms`), `StateBackendConfig.default`, `StateBackendConfig.validate`, `StateError`, `HydrationReport`, `STATE_BACKEND_VERSION`, `STATE_BACKEND_DEFAULT_BYTES` (4 MiB target), and bound constants.
- **Reference backends:** `StateBackend.Memory(config)` and `StateBackend.File(config)`. Both enforce configurable entry, key, value and total serialized-size bounds; `File` stores a versioned JSON document written with `std.sys.Fs.write_atomic`.
- **Startup hydration and fail-closed behaviour:** call `StateBackend.hydrate(now_ms)` explicitly before other operations. Missing files start empty; corrupt files, incompatible versions, oversized files and invalid configuration fail closed and are never overwritten or silently discarded. Failed writes leave in-memory state unchanged. TTLs are absolute `expires_ms` values and survive restarts; `increment` saturates at `u64.MAX`; `put_if_absent` is atomic under the backend lock.
- **Ownership limits:** the file backend is single-file, single-owner. There is no cross-process lock; concurrent processes can overwrite each other's updates even though each write is atomic. Use one writer or external coordination. No SQL backend is implemented or claimed.
- Existing `StateStore` and all its public APIs are unchanged.

### M5

- **Effectful router:** `AppHandlers` service with default ops `slash`, `context_menu`, `component`, `modal`, `autocomplete`, `event`; consumers implement one layer with the ambient services they need. Existing pure `fn` handler APIs remain unchanged; effectful execution is opt-in through the new run entry points.
- **Runtime services:** `HandlerRuntime` (`config`, `config_valid`, `request`, `request_reason`, `now_ms`, `log`, `is_cancelled`, `metrics`), reference layer `HandlerRuntime.Live(token, config)`, `RuntimeConfig` (`application_id`, `guild_id`, `shard_id`, `shard_count`, `intents`, `prefix`, `log_level`, `effect_queue_capacity`, `effect_workers`, `effect_timeout_ms`, `autocomplete_timeout_ms`), `RuntimeConfig.default`, `RuntimeConfig.validate`, `HandlerMetrics`. Credentials are never part of `RuntimeConfig`; the token is captured privately by the layer.
- **Confirmed REST results:** `RestOutcome` (`ConfirmedSuccess`, `ConfirmedFailure`, `Ambiguous`, `NotSent`), `RestResult` (`outcome`, `status`, `body`, `retry_after_ms`, `global`, `error`). `Show` redacts `body`; diagnostics/logging never include raw bodies. Effectful REST calls are single-attempt: rate-limited requests return `NotSent`, transport failures return `Ambiguous`, and unsafe mutations are never retried automatically. `HandlerRuntime.Live` uses the shared M2 `RateLimits` service.
- **Policy before effects:** `prepare_effectful` runs permission, checks, guards, middleware, ownership and cooldown before any protected operation; a cooldown slot is reserved only when allowed and released on handler failure, timeout, cancellation or queue saturation. `ComponentRoute` gained an additive `cooldown` field and `ComponentRoute.cooldown` builder; pure dispatch ignores it.
- **Acknowledgement strategies:** `AckStrategy` (`Defer`, `DeferUpdate`, `Autocomplete`, `Immediate`) and `effect_ack_strategy(e)`. Slash/context-menu interactions defer with type 5; button/select/modal interactions use type 6 deferred update only when a source message exists, otherwise type 5; autocomplete is never deferred and replies with type 8 (empty choices on timeout/failure). `AckStrategy.Immediate` is an opt-in fast-response path via `CommandPolicy { ack: AckStrategy.Immediate }`: the handler runs before any callback and its reply (including a modal-opening type 9) is sent as the immediate callback. **Limitation:** a modal cannot be opened after a deferred acknowledgement; use `Immediate` only for fast handlers that do not perform slow filesystem/database/REST work.
- **Acknowledgement gate and cooldown safety:** deferred callbacks carry an effect id; the effect worker waits for the ack worker to confirm the callback before invoking the handler. A failed/expired acknowledgement sets `ack_failed`, releases the cooldown and never runs protected handler operations. On handler failure/timeout/cancel, the cooldown is released only when no `HandlerRuntime` REST attempt occurred during the job; ambiguous or partially successful REST outcomes keep the cooldown so repeated destructive work is not permitted.
- **Immediate acknowledgement mutation guard:** `HandlerRuntime` gained additive default ops `begin_immediate`, `end_immediate` and `immediate_active`. While an `AckStrategy.Immediate` handler is executing before its callback is confirmed, `HandlerRuntime.Live` refuses mutating REST methods (`POST`, `PATCH`, `PUT`, `DELETE`) with `RestOutcome.NotSent` and `error: "ack_pending"`; read-only `GET`/`HEAD`/`OPTIONS` remain allowed. This prevents an immediate handler from silently performing a protected REST mutation before acknowledgement confirmation. **Limitations:** durable `StateBackend` writes and direct `http.Client` calls made outside `HandlerRuntime` are not gated by this guard; immediate handlers must be fast and should only return static replies or open modals. Use deferred acknowledgement for mutations.
- **Bounded effectful workers:** configurable queue capacity (1Ã¢â‚¬â€œ1024) and worker count (1Ã¢â‚¬â€œ4); autocomplete uses a dedicated bounded queue/worker so it stays responsive while interaction workers are saturated. Duplicate interactions are rejected by the existing seen-id guard; queue saturation returns safe busy/empty responses and releases cooldowns. Active handlers receive a cooperative `cancel` token and `deadline_ms` in their context; timeout/stop cancels the token and reports `jobs_timed_out`/`jobs_cancelled`. Handlers must cooperate via `HandlerRuntime.is_cancelled(ctx.cancel)` or cancellation-aware waits; forced termination is not possible.
- **Run entry points:** `Client.run_report_controlled_effectful`, `Client.run_report_controlled_effectful_shared`, `Client.run_report_controlled_effectful_with_transport`, `Client.run_controlled_effectful`, `Client.run_controlled_effectful_shared`, `Client.run_controlled_effectful_with_transport`, `Client.run_effectful`, `Client.run_report_effectful`. The `*_with_transport` variants accept caller-provided `RateLimits` and `GatewayTransport` for deterministic stub transports and shared preflight/runtime rate limits.
- **Effect diagnostics:** `EffectMetrics` on `RunReport.effect` (`jobs_enqueued`, `jobs_completed`, `jobs_failed`, `jobs_timed_out`, `jobs_cancelled`, `queue_saturated`, `ack_deferred`, `ack_immediate`, `authorization_denied`, `cooldown_denied`, `ownership_denied`, `middleware_denied`, `rest_confirmed_success`, `rest_confirmed_failure`, `rest_ambiguous`, `rest_not_sent`) and `RunReport.unfinished_effect_jobs`; included in `diagnostics_json()` and preserved by `merge_worker_failure`. Pure runs report zero effect counters.
- **M5 integration note:** effectful handlers run on bounded workers, not on the Gateway heartbeat/acknowledgement path. `Log.File` remains synchronous; use `Log.AsyncFile` with a bounded queue for Gateway-adjacent logging, and never call `flush()`/`shutdown()` from Gateway heartbeat or acknowledgement paths.

### M6

- **Background job model:** `BackgroundJobSpec` (`name`, `interval_ms`, `initial_delay_ms`, `max_runs`, `deadline_ms`) with builders `new`, `initial_delay`, `max_runs`, `deadline`; `background_job_spec_valid`; `BackgroundJobInvocation` (`name`, `run`, `scheduled_ms`, `started_ms`, `deadline_ms`); `BackgroundJobOutcome` (`Completed`, `Skipped`, `Failed`, `Ambiguous`, `Cancelled`); `BackgroundJobResult`; `BackgroundJobInfo`; `BackgroundJobMetrics`.
- **Scheduler service:** `BackgroundScheduler` (`add`, `cancel`, `is_cancelled`, `restore`, `tick`, `started`, `record`, `saturated`, `infos`, `results`, `metrics`) with layers `BackgroundScheduler.Local` (in-memory), `BackgroundScheduler.Persistent` (needs `StateBackend`, persists job specs/schedule state under `__bg_scheduler`), and `BackgroundScheduler.Noop` (used by M5 entry points that do not opt into jobs). Capacity is bounded to 32 jobs and 32 recent results.
- **Named routing:** `AppHandlers.job(job: BackgroundJobInvocation, cancel: Option<CancelToken>) -> BackgroundJobOutcome`; handlers route by `job.name` and can use `HandlerRuntime`, `StateBackend`, confirmed REST results and shared `RateLimits` for conditional automation.
- **Scheduling semantics:** `tick(now_ms)` returns at most one invocation per due job, enforces `max_runs`, and coalesces missed intervals (`next_due = now + interval`; no catch-up bursts). `deadline_ms == 0` uses `BACKGROUND_DEFAULT_DEADLINE_MS` (15 s). No automatic retries: ambiguous, failed, timed-out and destructive outcomes are recorded and the next occurrence (if any) follows the normal schedule.
- **Concurrency and isolation:** background jobs use a dedicated bounded queue (`RuntimeConfig.background_queue_capacity`, 1Ã¢â‚¬â€œ256) and dedicated workers (`RuntimeConfig.background_workers`, 1Ã¢â‚¬â€œ4), separate from Gateway heartbeats, acknowledgements and interaction workers. Queue saturation skips the occurrence and increments `saturated`; no burst is generated.
- **Cancellation and shutdown:** `BackgroundScheduler.cancel(name)` cancels scheduled and running jobs cooperatively; workers also observe `RunControl` stop and cancel active handlers via `CancelToken`. `RunReport.background` and `RunReport.unfinished_background_jobs` report structured counters and remaining queued jobs; included in `diagnostics_json()` and preserved by `merge_worker_failure`.
- **Run entry points:** `Client.run_report_controlled_effectful_jobs`, `..._jobs_shared`, `..._jobs_with_transport`, `Client.run_controlled_effectful_jobs`, `..._jobs_shared`, `..._jobs_with_transport`, `Client.run_effectful_jobs`. M5 entry points remain unchanged and use `BackgroundScheduler.Noop`.
- **Persistence limitation:** optional persistence is bounded by `StateBackend` limits and stores job specs/schedule state only (results/metrics are in-memory). Crash recovery may skip or repeat an occurrence; **exactly-once execution is not claimed**. Storage failures are reported through `persist_failed` and do not crash the scheduler.

### M7

- **Effectful event routing (opt-in):** `ClientConfig.effectful_events` and `Client.effectful_events` (default `false`) route non-interaction Gateway events to `AppHandlers.event` in effectful runs. `READY` and `RESUMED` are ingested for session state but are not dispatched to `AppHandlers.event`. Pure runs and effectful runs with the flag false keep the existing pure event dispatch path. Event handlers run on the bounded effect workers with a cooperative `CancelToken` and deadline; a returned `Reply` with a valid channel and message data is delivered to `/channels/<channel>/messages`. Event jobs are counted in `RunReport.effect.jobs_enqueued`/`jobs_completed`/`jobs_failed`/`jobs_timed_out`/`jobs_cancelled` and do not increment acknowledgement counters. Handlers that need confirmed REST results should call `HandlerRuntime.request` directly and return an empty `Reply`.
- **Immediate acknowledgement guard:** see M5 above. `HandlerRuntime.Live` blocks mutating REST requests during `AckStrategy.Immediate` handler execution with `NotSent`/`ack_pending`; the guard is cleared after the handler returns, times out or is cancelled. The standalone bot uses `AckStrategy.Immediate` only for the modal-opening feedback button, which performs no protected mutation.
- **Standalone bot migration:** the separate standalone bot project uses the 0.14.0 SDK for durable guild configuration and runtime welcome messages, durable warnings/audit history, permission- and hierarchy-checked moderation with confirmed REST results, dynamic tickets with duplicate prevention/ownership/close/restart recovery, conditional background jobs with cooperative cancellation, and persistent redacted file logging with shared rate limits. The SDK remains general-purpose; no bot-specific APIs were added.
- **M7 limitations:** effectful event routing is opt-in and routes all non-interaction events to `AppHandlers.event` when enabled; pure event routes are bypassed in that mode. Immediate acknowledgement cannot open a modal after a deferred acknowledgement and cannot perform `HandlerRuntime` REST mutations before callback confirmation; `StateBackend` writes and direct HTTP are not gated. Background persistence is not exactly-once. No SQL backend, no cross-process state lock, no live Discord verification and no publication.

## Toolchain compatibility in 0.13.2

- The workspace dependency lock is updated to Blood 0.0.25 (`package.lock` commit/ref pins only; official package content hashes are unchanged).
- No public API changes; all 507 native tests pass under Blood 0.0.25.
- Known function-pointer limitations remain: stored handlers cannot carry `needs`/`fails`, and function pointers are not `Portable`/`Shareable`.

## Security hardening in 0.13.1

- Module guards, module middleware and module failure handlers apply to parameterized `ComponentRoute` handlers; route-level guards and middleware are preserved and run after module-level ones. `ComponentRoute` gained additive `guards`, `middleware` and `failure_handler` fields with defaults.
- Autocomplete evaluates the parent slash command's `Check`s and middleware before the autocomplete route.
- `Rest.create_sticker` rejects CR/LF and multipart-boundary injection in name, description and tags; `StickerCreate.reason` is sent through `Rest.request_multipart_reason`.
- `LogRecord.redacted()` redacts additional credential-like keys (`key`, `session`, `bearer`, `signature`, `webhook`, `oauth`, `passwd`, `pwd`, `auth` exact/underscore forms, `authentication`); caller-provided `message` text remains unsanitized.
- `RestReply` Show redacts `body` and sanitizes `bucket`; read `reply.body` explicitly when needed.
- `sanitize_terminal` strips C0/C1 controls, DEL, bidi controls, zero-width/format controls and line/paragraph separators, and normalizes invalid UTF-8 while preserving printable Unicode; CLI output sanitizes API-derived text and successful response bodies.
- `GatewayTransport.Live` removes closed connection slots and rejects non-Discord or non-`wss://` gateway URLs.
- `Rest.perform` observes every rate-limit attempt; REST path validation rejects traversal, C0/C1 control characters and backslashes; webhook tokens reject path/query characters; `Rest.get_cached` does not cache `/webhooks/` or `/interactions/` paths; cleared `StateStore` rows are zeroed; `Client.collect` is capped at `MAX_COLLECTORS` (256).

## Framework additions in 0.13

All additions are additive; existing 0.12.1 calls keep working. New public struct fields have defaults.

### Configuration, lifecycle and graceful stop

| API | Usage |
| --- | --- |
| `ConfigIssue`, `ConfigReport` (`ok`, `first`, `json`) | Structured configuration validation; `ClientConfig.check` and `Client.check` report all issues at once. |
| `ClientConfig.check`, `Client.check`, `Client.try_new` | Validate before connecting; `Client.new` remains infallible. |
| `ClientConfig.token_env`, `application_id_env`, `guild_id_env`, `shutdown_grace_ms`, `log_level` | Additive configuration fields with defaults. |
| `RunControl` (`new`, `stop`, `is_stopping`) | Cooperative stop handle; `Client.run_controlled`, `Client.run_report_controlled`, `Client.start_controlled`. |
| `LifecyclePhase`, `LifecycleEvent`, `Client.on_lifecycle`, `emit_lifecycle` | Synchronous lifecycle notifications (`Starting`, `Ready`, `Resumed`, `Stopping`, `Stopped`, `Failed`). |
| `RUN_STOPPED`, `RunReport.stopped`, `RunSignals.stopped` | Cooperative stop classification; stopped runs are not retryable. |
| `RunReport.unfinished_jobs`, `RunReport.unfinished_acks`, `UnfinishedWork` | Remaining queued work after cooperative stop or worker failure; preserved by `merge_worker_failure`. |

### Typed contexts, options, errors and bounded state

| API | Usage |
| --- | --- |
| `StateStore` (`new`, `get`, `put`, `put_if_absent`, `take`, `increment`, `remove`, `prune`, `clear`, `len`, `cap`, `ttl_ms`) | Bounded, lock-protected in-memory state: 32 entries, 32-byte keys, 128-byte values. Atomic read-modify-write helpers. Not durable. |
| `CommandErrorKind`, `CommandError` (`user`, `validation`, `permission`, `guard`, `cooldown`, `capacity`, `internal`, `cancelled`, `with_detail`, `to_failure`) | Structured command errors; `detail` is logs-only and never copied into a reply. |
| `CommandFailure.error` | Structured error available to failure handlers; `.None` for legacy string handlers. |
| `CommandOptions` (`text`, `optional_text`, `integer`, `number`, `boolean`, `user`, `channel`, `role`, `attachment`, `focused`, `has`, `raw`) | Typed option accessors with field-specific validation errors. |
| `CommandContext`, `EventContext`, `Event.context`, `Event.event_context` | Typed handler contexts; state is passed explicitly as `StateStore`. |
| `Client.on_event`, `Client.command_typed`, `Client.slash_typed`, `CommandModule.command_typed` | Typed raw-event and slash-command registration. |
| `RestAction`, `MAX_REST_ACTIONS`, `Reply.action`, `Reply.actions` | Bounded REST action plans (max 8) executed by the worker with the shared rate book. |

### Middleware, checks, module lifecycle and cooldowns

| API | Usage |
| --- | --- |
| `Check` (`permission_all`, `permission_any`, `guild_only`, `dm_only`, `custom`, `evaluate`) | Composable checks evaluated before guards/middleware/cooldown. |
| `Middleware` (`name`, `run`) | Pure middleware receiving `CommandContext` and `StateStore`. |
| `CommandPolicy` (`cooldown`, `checks`, `middleware`) | Route-level policy applied with `CommandModule.policy`. |
| `CommandModule.middleware`, `CommandModule.policy` | Module-wide middleware and per-command policy. |
| `ModulePhase`, `ModuleEvent`, `ModuleHooks`, `CommandModule.on_load`, `CommandModule.on_unload` | Synchronous module lifecycle hooks; load failure aborts mount/replace; unload failure keeps the module mounted. |
| `CooldownKey`, `DispatchState.cooldown_remaining`, `reset_cooldown`, `clear_cooldowns` | Cooldown introspection and reset. |

### Component routing and deferred plans

| API | Usage |
| --- | --- |
| `ComponentRoute` (`new`, `owner_param`, `require_permission`, `check`) | Parameterized persistent component route. Patterns use `:` segments, `{name}` captures and a final `*` remainder. |
| `ComponentContext` (`param`, `required_param`, `owner_matches`) | Typed component context; parameters are routing data only. |
| `CommandModule.component_route`, `Client.component_route`, `Client.component_routes` | Register parameterized routes; exact routes still use `Client.on`/`CommandModule.component`. |
| `DeferredPlan` (`new`, `edit`, `edit_data`, `followup`, `followup_ephemeral`, `action`, `delete`) | Bounded acknowledgement-first plan: edit/delete original, follow-ups and REST actions. |
| `Reply.defer_plan`, `Reply.defer_update_plan` | Acknowledge first; worker applies the plan only after successful acknowledgement. No duplicate acknowledgement. |

### Scheduled tasks

| API | Usage |
| --- | --- |
| `TaskSpec` (`new`, `action`, `initial_delay`, `max_runs`, `catch_up`, `timeout`) | Bounded declarative scheduled task: max 32 tasks/client, max 8 REST actions/task. |
| `TaskScheduler` (`new`, `add`, `cancel`, `infos`, `tick`), `TaskState`, `TaskInfo` | Non-blocking scheduler; `tick` only uses `try_send` into the bounded delivery queue. |
| `TaskTick`, `TaskMetrics` | Due/enqueued/skipped/saturated/cancelled/finished/timed_out counters. |
| `Client.task`, `Client.cancel_task`, `Client.tasks` | Register, cancel and inspect tasks. Cancellation is cooperative; `RunControl` stops scheduling at shutdown. |
| `RunReport.tasks` | Task metrics included in `diagnostics_json`. |

### Structured logging and diagnostics

| API | Usage |
| --- | --- |
| `LogLevel` (`Off`, `Error`, `Warn`, `Info`, `Debug`, `Trace`; `rank`, `name`, `allows`) | Level filtering; default client level is `Off`. |
| `LogRecord` (`redacted`, `json`) | Structured record; `redacted` replaces values for credential-like field keys. Caller-provided `message` text is not automatically sanitized. |
| `Logger` (`new`, `sink`, `log`) | Filtering logger with optional sink; `log` returns whether the record was emitted. |
| `Client.on_log`, `Client.log` | Client sink and level-filtered logging. |
| `Client.describe`, `Diagnostics`, `Diagnostics.json`, `Client.diagnostics` | Identifier-free static summaries; live run counters remain in `RunReport.diagnostics_json`. |

### Known limitations

- Function pointers are not `Shareable`/`Portable` in Blood 0.0.25: no arbitrary background callbacks and no function-pointer deferred callbacks. Use `TaskSpec` and `DeferredPlan`.
- Cancellation is cooperative; forced termination is not supported.
- `StateStore` is fixed-size and in-memory; durable persistence is application-owned.
- `DispatchState` uses a bounded try-lock; contended dispatch returns a busy reply. Slow handlers should use `Reply.defer_plan`.
- Structured logs cover Gateway lifecycle and command rejections; worker delivery diagnostics remain bounded counters/stderr.
- Caller-provided log messages are not auto-sanitized; keep secrets out of `message`.
- Live soak verification is separate and requires explicit authorization; see [LIVE-VERIFICATION.md](LIVE-VERIFICATION.md).

## Framework additions in 0.12

All additions are additive; existing 0.11 calls keep working.

### Gateway transport, diagnostics and reliability

| API | Usage |
| --- | --- |
| `GatewayTransport`, `GatewayEvent`, `GatewayTransportError`, `GatewayTransportErrorKind`, `GatewayTransport.Live` | Injectable Gateway socket service used by the production loop; `Live` wraps `http.WsConn` and holds its mutex only around the connection slot. `GatewayTransportError.kind` classifies `Timeout`, `Closed`, `Transport`, `Protocol` and `Fatal`; `is_timeout`/`is_closed`/`is_transport`/`is_protocol`/`is_fatal` helpers are available. Ordinary read timeouts never trigger reconnects; details remain redacted. |
| `RunReport.diagnostics_json()` | Structured, identifier-free counters and classifications for logs and metrics pipelines. |
| `verify` test dependency | Property-style tests for backoff, session-start planning, strict decimal parsing, percent encoding and character truncation. |

### AutoModeration

| API | Usage |
| --- | --- |
| `AutoModerationRule`, `AutoModerationAction`, `AutoModerationTriggerMetadata`, `AutoModerationActionExecution` | Parsed rule, action, trigger metadata and execution models. |
| `AutoModerationRuleBuilder`, `AutoModerationRuleEdit` | Validated create/edit payload builders with audit-log reason. |
| `AUTOMOD_TRIGGER_*`, `AUTOMOD_EVENT_*`, `AUTOMOD_ACTION_*`, `AUTOMOD_PRESET_*` | Discord trigger, event, action and keyword-preset constants. |
| `Rest.automod_rules`, `Rest.automod_rule`, `Rest.create_automod_rule`, `Rest.modify_automod_rule`, `Rest.delete_automod_rule` | Rule CRUD endpoints. |
| `Event.automod_rule()`, `Event.automod_execution()` | Typed accessors for AutoModeration gateway events. |

### Advanced guild management

| API | Usage |
| --- | --- |
| `WelcomeScreen`, `WelcomeScreenChannel`, `WelcomeScreenEdit`, `Rest.welcome_screen`, `Rest.modify_welcome_screen` | Welcome screen read/edit. |
| `WidgetSettings`, `WidgetEdit`, `Widget`, `WidgetChannel`, `WidgetMember`, `Rest.widget_settings`, `Rest.modify_widget`, `Rest.widget`, `widget_image_url` | Widget settings, widget JSON and widget image URL. |
| `VanityURL`, `Rest.vanity_url` | Vanity URL lookup. |
| `GuildTemplate`, `GuildTemplateEdit`, `Rest.guild_templates`, `Rest.guild_template`, `Rest.create_guild_template`, `Rest.sync_guild_template`, `Rest.modify_guild_template`, `Rest.delete_guild_template` | Guild template CRUD and sync. |
| `GuildOnboarding`, `OnboardingPrompt`, `OnboardingPromptOption`, `OnboardingEdit`, `Rest.onboarding`, `Rest.modify_onboarding` | Onboarding read/edit. |
| `Integration`, `Rest.integrations`, `Rest.delete_integration` | Guild integrations. |
| `IncidentsData`, `IncidentActionsEdit`, `Rest.modify_incident_actions` | Incident actions. |

### Stage instances, soundboard and application expressions

| API | Usage |
| --- | --- |
| `StageInstance`, `StageInstanceCreate`, `StageInstanceEdit`, `Rest.create_stage_instance`, `Rest.stage_instance`, `Rest.modify_stage_instance`, `Rest.delete_stage_instance` | Stage instance lifecycle. |
| `SoundboardSound`, `SoundboardSoundCreate`, `SoundboardSoundEdit`, `Rest.send_soundboard_sound`, `Rest.default_soundboard_sounds`, `Rest.guild_soundboard_sounds`, `Rest.guild_soundboard_sound`, `Rest.create_soundboard_sound`, `Rest.modify_soundboard_sound`, `Rest.delete_soundboard_sound` | Soundboard playback and guild sound CRUD. |
| `Rest.application_emojis`, `Rest.application_emoji`, `Rest.create_application_emoji`, `Rest.modify_application_emoji`, `Rest.delete_application_emoji` | Application emoji CRUD. |
| `StickerPack`, `Rest.sticker_packs`, `Rest.sticker_pack` | Sticker pack listing and lookup. |
| `ChannelEdit.available_tags` | Forum/media channel tag editing (up to 20 tags, 20-character names). |
| `Event.stage_instance()`, `Event.soundboard_sound()`, `Event.soundboard_sounds()`, `Event.emojis()`, `Event.stickers()` | Typed accessors for stage, soundboard, emoji and sticker gateway events. |

### Entitlements, SKUs and subscriptions

| API | Usage |
| --- | --- |
| `Entitlement`, `EntitlementListOptions`, `EntitlementTestCreate` | Entitlement models, list filters and test-entitlement payloads. |
| `SKU`, `Subscription`, `SubscriptionListOptions` | SKU and subscription models and filters. |
| `ENTITLEMENT_*`, `SKU_*`, `SUBSCRIPTION_*` | Discord type, flag and status constants. |
| `Rest.entitlements`, `Rest.entitlement`, `Rest.consume_entitlement`, `Rest.create_test_entitlement`, `Rest.delete_test_entitlement`, `Rest.skus`, `Rest.sku_subscriptions`, `Rest.sku_subscription` | Monetization endpoints. |
| `Event.entitlement()`, `Event.subscription()` | Typed accessors for monetization gateway events. |

### Messages, modals and channel extras

| API | Usage |
| --- | --- |
| `MessageBuilder.forward`, `MessageBuilder.forward_in_guild` | Forward a message with a type 1 `message_reference` (cannot be combined with replies or panels). |
| `MessageBuilder.sticker` | Add up to 3 unique sticker ids (rejects duplicates and panel mixing). |
| `SharedClientTheme`, `MessageBuilder.shared_client_theme` | Validated shared client theme (up to 5 hex colors, angle Ã¢â€°Â¤ 360, mix Ã¢â€°Â¤ 100, base theme Ã¢â€°Â¤ 4). |
| `FileUpload.spoiler`, `MessageBuilder.keep_attachment_spoiler` | Spoiler metadata for new and kept attachments. |
| `MessageReference`, `MessageSnapshot`, `StickerItem`, expanded `Message` | Parsed references, snapshots, sticker items, shared client theme, flags, type, webhook id, edited timestamp, pinned flag and raw referenced message. |
| `ModalBuilder.file_upload` | File Upload component (type 19) inside a Label (type 18) with `min_values`/`max_values` 0Ã¢â‚¬â€œ10, `required` rules and up to 10 `file_types` (`image`, `video`, `audio` or dot-prefixed extensions). `file_types` filters by file extension only and does **not** establish file-content safety; validate uploaded content server-side. |
| `Rest.channel_member_permissions`, `Rest.channel_role_permissions` | Computed member/role permissions with `implicit` query flag. |
| `Rest.set_voice_status` | Set or clear a voice channel status (Ã¢â€°Â¤ 500 characters, audit-log reason). |
| `Rest.follow_channel`, `FollowedChannel` | Follow an announcement channel into a target channel. |
| `Rest.add_group_recipient`, `Rest.remove_group_recipient`, `GroupDmRecipient` | Group DM recipient management (`GroupDmRecipient { user, access_token, nick }`); Show output redacts `access_token`. |
| `VOICE_CHANNEL_STATUS_UPDATE` | Populates `Event.channel`/`guild`/`text` and invalidates the REST cache. |

```blood
let m = bdiscord.MessageBuilder.new()
m.forward("60", "70")
let modal = bdiscord.ModalBuilder.new("bug_submit_modal", "Bug Submission")
modal.file_upload("file_upload", "File Upload", 1u64, 10u64, true, ["image", ".pdf"])
```

## Framework additions in 0.11

All additions are additive; existing 0.10 calls keep working.

### Permissions, hierarchy and overwrites

| API | Usage |
| --- | --- |
| Complete `PERM_*` constants | Every Discord permission bit, including `PERM_SEND_POLLS`, `PERM_MODERATE_MEMBERS`, `PERM_PIN_MESSAGES` and `PERM_BYPASS_SLOWMODE`. Unknown bits are preserved by calculations. |
| `permission_name(bit)`, `permission_bit_label(bit)` | Name and human-readable label for a single permission bit; unknown bits return `"unknown"` / `"Unknown Permission"`. |
| `Channel.effective_permissions(c, g, m, now)` | Applies implicit `VIEW_CHANNEL`, `SEND_MESSAGES`, voice `CONNECT`, timeout and thread rules on top of `Channel.permissions_for`. |
| `Channel.effective_permissions_in_thread(c, parent, g, m, now)` | Thread-aware effective permissions using the parent channel and `SEND_MESSAGES_IN_THREADS`. |
| `Member.timed_out(m, now)` | Whether `communication_disabled_until` is still in the future. `Member.timeout`/`Member.edit` validate a future timeout up to 28 days; Discord also rejects timeouts for owners and administrators. |
| `Guild.highest_role(g, m)`, `Guild.can_manage_role(g, actor, role)`, `Guild.can_manage_member(g, actor, target)` | Hierarchy helpers; equal positions are ordered by snowflake id (lower id higher), managed roles cannot be edited, deleted or reordered, and the owner outranks members. |
| `Overwrite.role`, `Overwrite.member`, `Overwrite.valid`, `Channel.overwrite_for`, `Channel.set_overwrite`, `Channel.delete_overwrite` | Typed overwrite construction, lookup and channel overwrite endpoints. |
| `Rest.request_reason`, `Rest.checked_reason` | Optional audit-log reason sent as `X-Audit-Log-Reason` (URL-encoded, Ã¢â€°Â¤512 characters). |

```blood
let raw = channel.permissions_for(guild, member)
let effective = channel.effective_permissions(guild, member, now)
let can_manage = guild.can_manage_role(actor, role)
```

### Guild, channel, member and role management

| API | Usage |
| --- | --- |
| `GuildEdit`, `ChannelEdit`, `MemberEdit`, `RoleEdit`, `RolePosition`, `GuildPreview` | Additive edit structs; `Option` fields mean "leave unchanged". |
| `Rest.guild`, `Rest.modify_guild`, `Rest.guild_preview` | Get, modify and preview a guild. |
| `Guild.channels`, `Guild.create_channel`, `Channel.edit`, `Channel.delete` | Channel listing, creation, editing and deletion. |
| `Guild.member`, `Guild.members`, `Guild.search_members`, `Member.edit`, `Member.add_role`, `Member.remove_role`, `Member.kick` | Member lookup, pagination, search, edit, role changes and kick. |
| `Guild.roles`, `Guild.create_role`, `Role.edit`, `Role.delete`, `Guild.set_role_positions` | Role CRUD and position updates. |
| Extended `Guild`, `Channel`, `Member`, `Role` fields | Icon/banner/description/features, channel position/nsfw/rate limits, member joined/premium/timeout/avatar/flags, role color/hoist/managed/mentionable/flags/tags. |

```blood
let .Ok(guild) = api.guild("1") else { ... }
let .Ok(member) = guild.member(mut api, "2") else { ... }
let .Ok(role) = guild.create_role(mut api, RoleEdit { name:.Some("Verified"), permissions:.Some(bdiscord.PERM_MANAGE_MESSAGES), color:.Some(0x2ECC71), reason:"Verification role" }) else { ... }
```

### Moderation and audit logs

| API | Usage |
| --- | --- |
| `Ban`, `BanOptions`, `BulkBanResult`, `PruneOptions`, `PruneResult` | Typed moderation models. |
| `Guild.ban`, `Guild.unban`, `Guild.bans`, `Guild.ban_info`, `Guild.bulk_ban`, `Guild.prune_members`, `Guild.prune_count` | Ban, unban, list, bulk ban (Ã¢â€°Â¤200 users) and prune operations. |
| `Member.timeout`, `Member.remove_timeout`, `Message.delete`, `Rest.bulk_delete_messages` | Timeout and message deletion helpers; bulk delete preserves the 2Ã¢â‚¬â€œ100 and 14-day rules. |
| `AuditLog`, `AuditEntry`, `AuditChange`, `AuditOptions`, `Rest.audit_log` | Typed audit-log page with `limit`, `before`, `after`, `action_type` and `user_id` filters. Raw `Rest.audit` remains available. |

```blood
let .Ok(bans) = guild.bans(mut api, 50u64, "") else { ... }
let .Ok(log) = api.audit_log("1", AuditOptions { limit:25u64, action_type:.Some(20u64) }) else { ... }
```

### Scheduled events and expanded event models

| API | Usage |
| --- | --- |
| `ScheduledEvent`, `ScheduledEventBuilder`, `ScheduledEventEdit`, `ScheduledEventUser` | Scheduled event models and builder. |
| `Guild.scheduled_events`, `Guild.scheduled_event`, `Guild.create_event`, `ScheduledEvent.edit`, `ScheduledEvent.delete`, `ScheduledEvent.users`, `ScheduledEvent.start`, `ScheduledEvent.end`, `ScheduledEvent.cancel` | CRUD, subscribed users and validated status transitions (SCHEDULED Ã¢â€ â€™ ACTIVE, ACTIVE Ã¢â€ â€™ COMPLETED, SCHEDULED Ã¢â€ â€™ CANCELED; completed/canceled are terminal). |
| `Event.guild_snapshot`, `Event.channel_snapshot`, `Event.ban`, `Event.scheduled_event`, `Event.voice_state`, `Event.presence`, `Event.attachments` | Typed snapshots for expanded Gateway events. |
| `VoiceState`, `Presence` | Voice-state and presence models. |
| Expanded `event_from` | Guild, channel, member remove, message delete/bulk, ban, scheduled event, voice state, presence, typing, webhooks and integrations events. |

```blood
let spec = bdiscord.ScheduledEventBuilder.new("Community night", "2026-12-30T20:00:00Z", "external")
spec.location("Voice lounge")
spec.end("2026-12-30T21:00:00Z")
let .Ok(event) = guild.create_event(mut api, spec) else { ... }
```

### Collectors

| API | Usage |
| --- | --- |
| `Collector.messages(scope, until_ms, limit)` | Explicit message collector constructor. |
| `Collector.reaction(scope, message, emoji, until_ms, limit)` | Reaction collector for one message and emoji; set `include_remove` to collect removes too. |
| `Collector.keys` | Dedup state; reaction add/remove/readd sequences are not suppressed. |

```blood
let c = bdiscord.Collector.reaction(bdiscord.CollectorScope { channel:"20", author:"30" }, "10", "Ã°Å¸â€˜Â", deadline_ms, 2u64)
client.collect(c)
```

### Attachments and files

| API | Usage |
| --- | --- |
| `Attachment`, `Message.attachments`, `Event.attachments` | Parsed attachment metadata on messages and resolved interaction data. |
| `FileUpload`, `MessageBuilder.attach`, `build_multipart`, `Rest.send_message`, `Rest.request_multipart`, `Rest.request_multipart_reason` | Multi-file multipart uploads with binary preservation, filename/header validation and boundary collision checks. |
| `MessageBuilder.keep_attachment`, `MessageBuilder.keep_attachment_description`, `Rest.edit_message`, `Message.edit_builder` | Preserve existing attachments when editing a message; Discord removes any existing attachment not listed in the edit metadata. |
| `Webhook.execute`, `Webhook.edit_message` | Automatically use multipart when the message has files. |
| Upload limits | `MAX_UPLOAD_FILE_BYTES` = 20 MiB default per file (higher limits may apply for Nitro/boosted servers), `MAX_UPLOAD_REQUEST_BYTES` = 25 MiB per request, `MAX_UPLOAD_FILES` = 10. `Rest.upload` remains available. |

```blood
let msg = bdiscord.MessageBuilder.new()
msg.content("Report")
msg.attach(bdiscord.FileUpload.new("report.txt", b"ok"))
let .Ok(reply) = msg.send(mut api, channel) else { ... }
```

### Application commands, interactions and modern components (M3)

| API | Usage |
| --- | --- |
| `ApplicationCommand`, `ApplicationCommandOption`, `ApplicationCommandChoice`, `ApplicationCommandSpec`, `ApplicationCommandEdit` | Typed command models, parsing, validation and serialization; `from_slash`/`from_context_menu` convert existing builders. |
| `Rest.global_commands`, `guild_commands`, `global_command`, `guild_command`, `create_global_command`, `create_guild_command`, `edit_global_command`, `edit_guild_command`, `delete_global_command`, `delete_guild_command`, `bulk_overwrite_global_commands`, `bulk_overwrite_guild_commands` | Guild/global command CRUD and bulk overwrite (`confirm = true` required). |
| `Rest.guild_command_permissions`, `command_permissions`, `edit_command_permissions`, `Rest.new_bearer`, `Rest.is_bearer` | Command permissions; editing requires a Bearer token. |
| `CommandDeploymentMode`, `CommandDeploymentConfig`, `CommandDeploymentItem`, `CommandDeploymentReport`, `Client.plan_commands`, `deploy_commands`, `plan_guild_commands`, `deploy_guild_commands`, `plan_global_commands`, `deploy_global_commands`, `plan_command_specs`, `deploy_command_specs` | Safe read-only-by-default deployment with explicit write/prune/bulk-replace opt-ins, per-type limits, partial reports, schema normalization and direct typed specs. |
| `Event.application_id`, `interaction_type`, `locale`, `guild_locale`, `context`, `authorizing_integration_owners`, `attachment_size_limit`, `command_id`, `command_guild_id`, `resolved_data`; `Event.resolved()`, `resolved_user`, `resolved_member`, `resolved_channel`, `resolved_role`, `resolved_message`, `resolved_attachment`, `authorizing_owner`, `entitlements` | Interaction metadata and resolved data. |
| `suggestions_pairs`, `Reply.defer_ephemeral`, `defer_ephemeral_plan`, `Reply.modal`, `Reply.followup_builder`, `edit_original_builder`, `followup_panel`, `edit_original_panel`, `followup_embed`, `edit_original_embed`, `followup_row`, `edit_original_row` | Autocomplete pairs, deferred ephemeral replies and builder-based follow-ups/edits/modals. |
| `ModalBuilder.text_display`, `input_with_description` | Modal Text Display and Label descriptions with 5-component/4000-character limits. |
| `MenuActionItem`, `OverflowMenuBuilder`, `MediaGalleryItem`, `ThumbnailSpec`, `CollapsibleBuilder`, `V2Builder`, `PanelBuilder.file`, `collapsible`, `section_overflow`, `section_thumbnail_spec`, `section_texts`, `gallery_items`, `ephemeral`, `new_top_level`, `RowBuilder.overflow`, `premium`, `button_emoji_only`, select config methods | Components V2 File (13), Collapsible (24), Overflow Menu (25), Menu Action Item (26), top-level V2, richer gallery/thumbnail specs, premium/emoji-only buttons, select controls and action-row overflow menus. |
| `message_data_valid`, `message_value_valid`, `components_valid` | Raw message/component validation for V2/legacy payloads, incompatible combinations and limits. |

### Additional Discord API coverage

| API | Usage |
| --- | --- |
| `Invite`, `InviteFetchOptions`, `InviteOptions`, `Rest.invite`, `Rest.create_invite`, `Rest.delete_invite`, `Rest.guild_invites`, `Rest.channel_invites` | Invite lookup, creation, deletion and listing. |
| `Emoji`, `EmojiEdit`, `Rest.guild_emojis`, `Rest.emoji`, `Rest.create_emoji`, `Rest.modify_emoji`, `Rest.delete_emoji` | Guild emoji management. |
| `Sticker`, `StickerCreate`, `StickerEdit`, `Rest.sticker`, `Rest.guild_stickers`, `Rest.guild_sticker`, `Rest.create_sticker`, `Rest.modify_sticker`, `Rest.delete_sticker` | Sticker lookup and guild sticker management. |
| `Rest.channel`, `Rest.message`, `Rest.messages`, `Rest.pin_message`, `Rest.unpin_message`, `Rest.channel_pins`, `Rest.typing`, `Rest.crosspost_message` | Channel/message reads, pins, typing and crossposting. |
| `ThreadMember`, `Thread.members`, `Thread.member`, `ThreadEdit.rate_limit_per_user`, `ThreadEdit.applied_tags` | Thread member listing and extended thread editing. |

```blood
let .Ok(invite) = api.invite("abc", InviteFetchOptions { with_counts:true }) else { ... }
let .Ok(emojis) = api.guild_emojis("1") else { ... }
let .Ok(messages) = api.messages("2", 50u64, "", "", "") else { ... }
```

## Framework additions in 0.10 (Milestone 2)

All additions are additive; existing 0.9 calls keep working.

| API | Usage |
| --- | --- |
| `INTENT_*` constants, `ClientConfig`, `Client.new(config)` | Named Gateway intents and typed client configuration. `ClientConfig.default()` requests only GUILDS; `ClientConfig.guild_bot()` adds GUILD_MESSAGES and MESSAGE_CONTENT (33281). `ClientConfig.validate()` checks intents, shard ids, interaction scope and prefix length. |
| `Reply.defer()`, `Reply.defer_update()` | First-class deferred message (type 5) and deferred component update (type 6) acknowledgements. |
| `Reply.followup(text)`, `Reply.followup_ephemeral(text)`, `Reply.followup_data(data, ephemeral)` | Queue follow-up messages after the interaction callback. Up to `MAX_FOLLOWUPS` (25) per reply; Discord additionally limits user-installed apps not in a guild to 5. |
| `Reply.edit_original(text)`, `Reply.edit_original_data(data)`, `Reply.delete_original()` | Edit or delete the original interaction response after the callback. Edit and delete cannot be combined. |
| `EmbedBuilder.update()`, `RowBuilder.update()`, `PanelBuilder.update()`, `MessageBuilder.update()`, `update(data)` | Kind-7 update replies for component interactions. |
| `MessageBuilder` | Combines content (Ã¢â€°Â¤2000 chars), up to 10 embeds (6000 chars total), up to 5 action rows, or one Components V2 panel; supports `reply_to`, `ephemeral`, `suppress_notifications`, `allowed_mentions`, `build`, `reply`, `update`, `send`. |
| `AllowedMentions` | Explicit mention policy: `none()`, `users(ids)`, `roles(ids)`, `everyone()`, `reply_user(bool)`. Defaults to `{"parse":[]}`. |
| `Event.values_for(key)`, `Event.member()`, `Event.message()`, `Event.role()` | Multi-value field access and typed snapshots populated by `event_from` for message, member and role events. |
| `SlashBuilder.user_option`, `channel_option`, `role_option`, `mentionable_option`, `number_option`, `signed_integer_option` | Remaining Discord option types (6, 7, 8, 9, 10 and signed 4). |
| `SlashBuilder.choice`, `integer_choice`, `number_choice`, `min_length` | Up to 25 choices per string/integer/number option and string `min_length` (0Ã¢â‚¬â€œ6000, not above `max_length`). Choices cannot be combined with autocomplete. |
| `Client.register_global(api, app)`, `Client.sync_global(api, app, apply)` | Global command upsert and read-before-write sync. `sync_guild`/`sync_global` share the same non-destructive comparison. |
| `ApiError.is_rate_limit()`, `is_not_found()`, `is_forbidden()`, `is_server_error()`, `is_transport()`, `retry_after_ms()` | Typed error predicates and retry accessor. |
| `CommandModule.on_failure(handler)` | Per-module failure renderer; takes precedence over `Client.on_failure` for routes owned by the module. |

### Example: deferred reply with edit and follow-ups

```blood
priv fn report(e: bdiscord.Event) -> bdiscord.Reply {
    let r = bdiscord.Reply.defer()
    r.edit_original("Report ready.")
    r.followup("Full report: 42 rows.")
    r.followup_ephemeral("Only you can see this detail.")
    r
}
```

The callback worker sends the type-5 acknowledgement, then the delivery worker edits `@original` and posts the follow-ups in order. Interaction tokens stay in the worker. If the callback fails, the edit and follow-ups are skipped; if the work queue is full, a deferred reply gets one "Busy" edit and follow-ups are dropped. All requests use the run's worker rate book.

### Example: MessageBuilder

```blood
let status = bdiscord.EmbedBuilder.new()
status.title("Status")
status.description("All systems operational")
let row = bdiscord.RowBuilder.new()
row.button("refresh", "Refresh", 2u64)
let msg = bdiscord.MessageBuilder.new()
msg.content("Current status")
msg.embed(status)
msg.row(row)
msg.reply_to(message_id) // a real message snowflake, not an interaction id
msg.send(mut api, e.channel)
```

### Example: complete slash options and choices

```blood
let spec = bdiscord.SlashBuilder.new("assign", "Assign work")
spec.user_option("user", "Who", true)
spec.channel_option("channel", "Where", false, [0u64, 15u64])
spec.text_option("priority", "Priority", false, 20)
spec.choice("priority", "Low", "low")
spec.choice("priority", "High", "high")
spec.number_option("weight", "Weight", false, 0.5, 10.0)
if client.slash(spec, assign).is_err() { return bdiscord.Client {} }
```

### Example: ClientConfig and typed events

```blood
let client = bdiscord.Client.new(bdiscord.ClientConfig {
    intents: bdiscord.INTENT_GUILDS | bdiscord.INTENT_GUILD_MESSAGES | bdiscord.INTENT_MESSAGE_CONTENT,
})
```

```blood
priv fn welcome(e: bdiscord.Event) -> bdiscord.Reply {
    let .Some(member) = e.member() else { return bdiscord.Reply {} }
    bdiscord.announce(e.channel, "Welcome ${member.display()}!")
}
```

## Framework additions in 0.10 (Milestone 3)

All additions are additive; existing 0.9 calls keep working. Guild/member/role management and scheduled events are deferred to 0.11.0.

### Context menu commands

```blood
let user_cmd = bdiscord.ContextMenuBuilder.new("Inspect user", "user")
user_cmd.permission(8192u64)
if client.context_menu(user_cmd, inspect_user).is_err() { return bdiscord.Client {} }
let msg_cmd = bdiscord.ContextMenuBuilder.new("Quote message", "message")
if client.context_menu(msg_cmd, quote_message).is_err() { return bdiscord.Client {} }
```

- `ContextMenuBuilder.new(name, kind)` accepts `"user"` or `"message"`; names are 1Ã¢â‚¬â€œ32 characters and may contain mixed case and spaces.
- `permission`, `nsfw`, `contexts`, `integration_types`, `localize_name` and `build` mirror the slash metadata.
- `Client.context_menu` and `CommandModule.context_menu` register routes of kind `"user_command"` / `"message_command"`; `Client.commands()` emits types 2/3 and enforces 15 USER + 15 MESSAGE commands.
- `event_from` sets `Event.command_type`, `Event.target_id`, `Event.target_user()` and `Event.target_message()` from `data.target_id` and `data.resolved`.
- `sync_guild`/`sync_global` compare `(type, name)` and metadata for all command types.

### Modern modal components

```blood
let m = bdiscord.ModalBuilder.new("review", "Feedback")
m.input("text", "What changed?", 2u64, true, 1800u64)
m.select("topic", "Topic", "Choose", [
    bdiscord.SelectOption { label: "Commands", value: "commands", description: "Slash commands" },
    bdiscord.SelectOption { label: "Components", value: "components", emoji: "Ã°Å¸Â§Â©" },
], bdiscord.ModalSelectOptions { required: true, multiple: false })
m.radio("priority", "Priority", [
    bdiscord.SelectOption { label: "Low", value: "low" },
    bdiscord.SelectOption { label: "High", value: "high" },
], true)
m.checkbox("contact", "Contact me", false)
m.color("accent", "Accent", false, .Some(0x5865F2u64))
m.reply()
```

- `ModalBuilder` adds `select` (with `ModalSelectOptions { required, multiple }`), `user_select`, `role_select`, `mentionable_select`, `channel_select`, `radio`, `checkbox_group`, `checkbox` and `color`; each wraps one control in a Label and respects the 5-component modal limit.
- `SelectOption { label, value, description, emoji, default }`; `value` defaults to `label`.
- Modal submissions expose values through `Event.option`, `Event.values_for`, `Event.required_text`, `Event.uint` and `Event.boolean`; multi-value controls repeat their key and `values_for` returns every value.
- Raw modal replies are validated for option counts, lengths, min/max values, required rules, colour defaults and the 1Ã¢â‚¬â€œ5 component limit before a cooldown is committed.

### Modal collectors

```blood
let c = bdiscord.Collector.new("modal", "review", bdiscord.CollectorScope { channel: e.channel, author: e.user_id }, deadline_ms, 1u64)
client.collect(c)
```

- `Collector.new(kind, key, CollectorScope { channel, author }, until_ms, limit)` builds a collector; `Client.collect` validates and registers it.
- `kind: "modal"` matches modal submissions by custom id, author and channel; optional `source_message` and `origin_id` filters are available. Collected field values appear in `Event.collected`; `Event.collection_complete` marks the limit.
- Existing message/button/select collectors are unchanged; `StreamState.sweep` and `cancel_all` release retained values.

### Extended select menus and buttons

```blood
let row = bdiscord.RowBuilder.new()
row.select_options("topic", "Pick", [
    bdiscord.SelectOption { label: "Commands", value: "commands", description: "Slash commands", emoji: "Ã°Å¸Â§Â©", default: true },
    bdiscord.SelectOption { label: "Components", value: "components" },
], 1u64, 2u64)
row.role_select("role", "Role")
row.mentionable_select("target", "Target")
row.channel_select("channel", "Channel", [0u64, 15u64])
row.button_emoji("ok", "OK", 3u64, "Ã¢Å“â€¦", false)
row.link_emoji("Docs", "https://discord.com/developers/docs", "Ã°Å¸â€œÅ¡")
```

- `RowBuilder.select_options` supports descriptions, emoji, defaults and `min_values`/`max_values`; `role_select`, `mentionable_select` and `channel_select` add types 6Ã¢â‚¬â€œ8.
- `button_emoji` adds emoji and disabled state; `link_emoji` adds emoji to link buttons. `emoji_json` accepts a Unicode emoji or `name:id` for custom emoji.

### Advanced Components V2

```blood
let p = bdiscord.PanelBuilder.new()
p.accent(0xE74C3Cu64)
p.spoiler(true)
p.text("Welcome")
p.section_thumbnail("Read the docs", "https://cdn.discordapp.com/embed/avatars/0.png")
p.section_link("Open the guide", "Guide", "https://discord.com/developers/docs")
p.action_row(actions_row)
p.reply()
```

- `PanelBuilder` adds `spoiler`, `action_row`, `section_thumbnail` and `section_link`; it enforces 40 total components (nested included).
- `PanelBuilder.build_checked` (also used by `reply`, `update` and `MessageBuilder.panel`) enforces Discord's 4000-character aggregate text limit. `PanelBuilder.build` keeps the 0.9 per-text behaviour for backward compatibility with existing callers/tests.

### Webhooks

```blood
let hook = bdiscord.Webhook.new(webhook_id, webhook_token)
let msg = bdiscord.MessageBuilder.new()
msg.content("Deploy finished")
let .Ok(reply) = hook.execute(mut api, msg, bdiscord.WebhookOptions { username: "CI", thread_id: thread_id }) else { ... }
```

- `Webhook.new`, `Webhook.from_url`, `execute`, `edit_message`, `delete_message`, `get_message`. `Webhook` Show output redacts the token.
- `WebhookOptions` supports `username`, `avatar_url`, `thread_id`, `thread_name`, `applied_tags`, `wait` and `with_components`.
- `Rest.create_webhook`, `channel_webhooks`, `guild_webhooks`, `webhook`, `modify_webhook(api, id, WebhookEdit { name, avatar, channel })`, `delete_webhook`.
- Incoming webhooks execute without a bot token: `Rest.new("")` is accepted for webhook token execution paths (`/webhooks/{id}/{token}...`) and Authorization is omitted. Webhook management endpoints (`GET`/`PATCH`/`DELETE /webhooks/{id}`) still require a bot token and send Authorization. Incoming webhook messages reject `ephemeral` and `reply_to`; webhook names reject `clyde`/`discord` (case-insensitive).

### Threads and forums

```blood
let .Ok(thread) = channel.start_thread(mut api, "Release notes", "public", 1440u64) else { ... }
let .Ok(post) = forum.start_forum_thread(mut api, "Bug report", "Details", [tag_id], 1440u64) else { ... }
```

- `Thread`, `Thread.parse`, `ForumTag`; `Channel` gains `topic`, `flags`, `available_tags`, `default_auto_archive_duration`, `default_thread_rate_limit_per_user`.
- `Channel.start_thread`, `start_thread_from_message`, `start_forum_thread`, `active_threads`, `archived_threads`.
- `Thread.edit(api, ThreadEdit { name, archived, locked, auto_archive_duration })`, `join`, `leave`, `add_member`, `remove_member`.
- `Event.thread()` exposes `THREAD_CREATE`/`THREAD_UPDATE`/`THREAD_DELETE` snapshots. Forum `REQUIRE_TAG` (flag 16) is enforced before HTTP.

### Polls

```blood
let poll = bdiscord.PollBuilder.new("Lunch?")
poll.answer("Pizza", "")
poll.answer("Tacos", "Ã°Å¸Å’Â®")
poll.duration(24u64)
let msg = bdiscord.MessageBuilder.new()
msg.poll(poll)
msg.send(mut api, channel)
```

- `PollBuilder` validates question 1Ã¢â‚¬â€œ300 chars, 1Ã¢â‚¬â€œ10 answers of 1Ã¢â‚¬â€œ55 chars, duration 1Ã¢â‚¬â€œ768 hours and optional emoji.
- `MessageBuilder.poll` attaches one poll; polls cannot be mixed with Components V2 panels.
- `Poll.parse`, `Message.poll`, `Event.poll()`, `Rest.end_poll` and `Rest.poll_voters` (limit 1Ã¢â‚¬â€œ100, optional `after`).

### Reactions

```blood
let target = bdiscord.ReactionTarget { channel: channel, message: message, emoji: "Ã°Å¸â€˜Â" }
let _ = api.remove_reaction(channel, message, "Ã°Å¸â€˜Â")
let _ = api.clear_reactions(channel, message)
let _ = api.reaction_users(target, "", 100u64)
```

- `Rest.remove_reaction`, `remove_user_reaction(api, ReactionTarget { channel, message, emoji }, user)`, `clear_reactions`, `clear_emoji_reactions`, `reaction_users(api, ReactionTarget { channel, message, emoji }, after, limit)`.
- `Reaction { emoji, count, me }`; `Message.reactions` is populated by `Message.parse`.
- `MESSAGE_REACTION_REMOVE_ALL` and `MESSAGE_REACTION_REMOVE_EMOJI` are decoded by `event_from`.

### Application-command metadata and localization

```blood
let spec = bdiscord.SlashBuilder.new("guide", "Guide")
spec.contexts([0u64, 1u64])
spec.integration_types([0u64, 1u64])
spec.nsfw(true)
spec.localize_name("fr", "Guide")
spec.localize_description("fr", "Aide")
spec.text_option("topic", "Topic", false, 100u64)
spec.localize_option_name("topic", "fr", "Sujet")
spec.localize_option_description("topic", "fr", "Choisir un sujet")
```

- `SlashBuilder.contexts`, `integration_types`, `nsfw`, `localize_name`, `localize_description`, `localize_option_name`, `localize_option_description`.
- `ContextMenuBuilder.localize_name`; `ContextMenuBuilder.contexts`, `integration_types`, `nsfw`.
- Locale keys are validated against Discord's supported locales; duplicate locale entries replace the previous value. `sync_guild`/`sync_global` compare localization and context metadata.

## Framework additions in 0.9

| API | Usage |
| --- | --- |
| Pager.open(event) | Return a caller-bound paged reply from a slash handler. |
| DispatchState.prune_views(now_ms) | Remove expired pages and return the count. StreamState.sweep calls it automatically. |
| Event.required_text, Event.uint, Event.boolean | Read one named field and reject missing or ambiguous values. |
| TextForm.new, field, open, accepts | Declare a modal and validate submissions with the same schema. |
| Client.interaction_scope | Set Some(InteractionScope {guild, channel}) to drop other interactions before ingestion. This does not filter other event types, message sends or registration. |
| CommandModule.remind, Client.replace_module | Stage routes and timers together before startup. |
| Cache.prune, Rest.prune_cache | Reclaim expired entries using the caller's monotonic millisecond clock. Cached reads also prune. |
| RunReport.metrics, RunReport.resume_verified() | Inspect production loop counters and verify a controlled recovery. |
| RunReport.delivery | Bounded delivery counters for one run: acknowledgements, deliveries, local rate-limit suppression, saturation, expiry and duplicates. |
| `local_command(name)` | Check exact membership in the local slash allowlist. |
| `slash_dry_run(token, call)` | Return an error before dispatch for any name outside the [CLI allowlist](../apps/bdiscord/README.md). |
| slash_answer(token, call) | Standalone built-in slash answer with the 0.8.0 signature and its own worker book. Gateway workers use the shared run book. |

[Examples and limitations](STUDIO.md)

## Modules and runtime state

See the [workshop](WORKSHOP.md) for complete usage, registration modes and limits.

| Call | Behavior |
| --- | --- |
| `CommandModule.new(name)` | Create a named set of statically compiled handlers. |
| `module.guard(predicate)` | Add an ordered Event Ã¢â€ â€™ bool guard to the whole module. |
| `module.command(spec, cooldown, handler)` | Attach a SlashBuilder to an Event Ã¢â€ â€™ Result<Reply,str> handler. Check the result. |
| `module.component(kind,key,handler)` | Add a button, select, modal or autocomplete route. |
| `client.mount(module)` | Validate route collisions and the full command list before committing. |
| `client.unmount(name)` | Remove the routes owned by a configured module. |
| `client.subscribe(kind,key,observer)` | Return a handle for removing an observer with `unsubscribe`. |
| `client.on_failure(handler)` | Map a CommandFailure to safe display text. |
| `client.dispatch_at(mut state,event,now_ms)` | Dispatch with explicit local cooldown state. |
| `client.sync_guild(mut api,app,guild,apply)` | Return CommandChanges with create/update lists and unchanged/written counts. False previews changes. |
| `client.schedule.add(reminder)` | Configure a timed message. Remove by name with `cancel`. |
| `embed.author(name,link)` and `embed.url(link)` | Set an author, optional author link and clickable title. |

## Delivery diagnostics (0.9)

`RunReport.delivery` is a `DeliveryMetrics` snapshot of the run's two HTTP workers. It holds eight `u64` counters and nothing else: no interaction ids, tokens, request bodies or paths are stored, and the snapshot is plain text without any of them.

| Counter | Counted once when |
| --- | --- |
| `acknowledgements_succeeded` | an interaction callback POST was accepted (200 or 204) |
| `acknowledgements_failed` | a callback POST was rejected, failed in transport, or was suppressed locally |
| `deliveries_succeeded` | a deferred original-response edit or a channel message POST was accepted (2xx) |
| `deliveries_failed` | such a request was rejected, failed in transport, or was suppressed locally |
| `rate_limited` | a request was not sent because the run's rate book already knew a wait |
| `queue_saturated` | a job was dropped because its bounded queue was full |
| `expired_jobs` | a queued job was dropped or downgraded because its deadline had passed |
| `duplicate_interactions` | an interaction was ignored because its id was already seen |

A callback and its later edit have separate outcomes. If the work queue fills after a successful deferral, the worker counts the saturation and the outcome of its Ã¢â‚¬Å“BusyÃ¢â‚¬Â edit. Diagnostic counters can overlap. A known wait increments `rate_limited` when it prevents a request. A suppressed lookup can still lead to a successful error edit. An actual HTTP 429 on an edit counts as a failed delivery and updates the rate book. The workers release the counter lock before HTTP and snapshot the totals after joining, including on worker failure.

## Earlier APIs

[Example modes and permissions](index.md) Ã‚Â· [Migration](MIGRATION.md)

## New SDK calls

- `SlashBuilder.group(child)` takes a builder containing direct subcommands. Match the space-separated path in Event.subcommand. A group cannot contain another group.
- `Collector` accepts kind "button" or "select" with exact custom_id, source_message, channel and author. Set an absolute monotonic until_ms and limit 1Ã¢â‚¬â€œ100. Event.collected contains button IDs or the first value per menu submission. Event.collection_complete marks the final matching event. Overlapping matches expose the last matching collector snapshot. Normal handlers remain responsible for responding.
- `Rest.upload(channel,name,data)` posts a single binary slice in files[0]. Use a nonempty ASCII basename of up to 128 bytes with letters, digits, dot, dash or underscore. The client caps files at 20 MiB and rejects boundary collisions. Check the HTTP status before assuming delivery.
- `Rest.audit(guild,limit,before)` returns an uncached raw REST reply. Pass 1Ã¢â‚¬â€œ100 and an empty string for the first page or an entry ID for the next.
- `Rest.apply_event(t,d)` accepts individual Gateway event names and data. Message changes invalidate channel-specific keys and aggregate searches. Other recognized mutations flush the cache. If you only have an epoch, use sync_epoch. Avoid doing both for each event.
- A retained Rest observes every attempt (including a 429 that is later retried) and stores up to 256 route mappings and 256 cooldowns. Shared bucket hashes are scoped by channel or guild. A known wait above 30 seconds returns a local 429 with retry_after_ms. Each client has independent state. Low-level calls and Gateway workers do not share this book.
- `Discovery.parse`, `StartGate` and `Client.run_managed` support the example launcher. It checks available worker slots and an initial budget for all shards, with a local cap of 64 shards and 64 buckets; `max_concurrency` 0 is treated as one bucket, as in `session_start_plan`. Each IDENTIFY consumes a permit, with 5100 ms reserved per bucket. RESUME uses none. Exhaustion stops the affected shard. Refresh discovery before a new launch. M5 adds `Discovery.plan`/`resolve`, `ShardSupervisorConfig` and the single-process supervisor entry points with bounded restarts and cooperative shutdown; cross-process coordination and automatic shared budget renewal across processes are still not provided.


- `Client.slash(spec, handler) -> Result<(),str>` accepts a SlashBuilder and binds its responder.
- `Client.listen(kind, key, observer)` runs matching synchronous observers before a permitted responder. The observer returns a string to append to Event.notes, or an empty string to skip.
- `Event.actor()` and `Event.selected_user()` return `Option<UserRef>`. Read the snowflake through `.id`. Use the second helper only for single user selectors.
- `Event.guild_ref()`, `Event.channel_ref()`, `Event.message_ref()` return `Option<GuildRef>`, `Option<ChannelRef>`, `Option<MessageRef>`; invalid or missing ids give `.None`.
- `SlashBuilder` enforces required-before-optional option order; `.build()` returns an error otherwise.
- `SlashBuilder.integer_option(name, description, required, low, high)` uses inclusive nonnegative bounds. Boolean and attachment options are also available.

## Client (`client.blood`)
- `Client {}` Ã¢â‚¬â€ `intents`, `prefix` ("!"), `routes`, `builtins`
- `Client.command(name, description, handler)`, `Client.on_command(name, description, argument, permission, handler)`
- `Client.on(kind, key, handler)` Ã¢â‚¬â€ kinds: `button`, `select`, `modal`, `slash`, `prefix`
- `Client.dispatch(Event) -> Option<Reply>`, `Client.commands() -> Result<str, str>`
- `reply(text)`, `ephemeral(text)`, `announce(channel, text)`, `Event.option(key)`

## Builders (`builders.blood`)
- `EmbedBuilder.new()` Ã¢â€ â€™ `.title`, `.description`, `.color`, `.footer`, `.image`, `.thumbnail`, `.field(name, value, inline)`, `.build()`, `.reply()`
- `RowBuilder.new()` Ã¢â€ â€™ `.button(id, label, style)`, `.link(label, url)`, `.select(id, placeholder, labels)`, `.user_select(id, placeholder)`, `.build()`, `.reply()`
- `ModalBuilder.new(id, title)` Ã¢â€ â€™ `.input(id, label, style 1|2, required, max_length)`, `.build()`, `.reply()` (kind 9)
- `PanelBuilder.new()` Ã¢â€ â€™ `.accent(rgb)`, `.text(s)`, `.separator(divider, spacing 1|2)`, `.section(text, button_id, button_label)`, `.gallery(urls)`, `.build()` (flag 32768), `.reply()`
- `SlashBuilder.new(name, description)` Ã¢â€ â€™ `.permission(bit)`, `.text_option(name, description, required, max_length)`, `.build()`

## REST (`api.blood`, `discord.blood`)
- `Rest.new(token)`, `.request(method, path, body)`, `.send(channel, Card)`, `.edit(channel, id, text)`, `.delete_message(channel, id)`, `.react(channel, id, emoji)`, `.get_cached(path, now_ms), .clear_cache()`
- `Client.register(mut api, app_id, guild_id)`, `Client.start(seconds, register)`
- `rest_call(RestRequest)` (429 retry, bounded), `rest_call_nowait`, `rate_limit_of`, `retry_after_ms`, `seconds_to_ms`, `backoff_ms`, `jitter_offset`

## Cache (`cache.blood`)
- `Cache.new(cap, ttl_ms)`, `Cache.get(c, key, now_ms)`, `Cache.put(mut c, key, value, now_ms)`, `Cache.prune(mut c, now_ms)`
- `Cache.put` saturates expiry arithmetic at `std.u64.MAX`; `Rest.get_cached` prunes expired entries before lookup and `Rest.prune_cache(now_ms)` exposes explicit reclamation.

## Permissions (`permissions.blood`)
- `PERM_ADMINISTRATOR`, `PERM_MANAGE_CHANNELS`, `PERM_MANAGE_MESSAGES`, `PERM_MANAGE_ROLES`
- `has_permission(bits, bit)`, `member_permissions(d)`, `valid_id(id)`, `required_permission(name)`, `command_allowed(name, bits)`
- `parse_permission_bits(text)`, `app_permissions(d)`, `default_member_permissions(d)`, `has_app_permission(permissions, bit)`
- `Event.app_permissions`, `Event.app_has_permission(bit)`, `Check.app_permission_all(mask)`, `Check.app_permission_any(mask)`, `SlashCall.app_permissions`
- `PRIVATE_FILE_MODE`, `private_file_mode_supported()`, `secure_file_mode(fd)`, `secure_existing_file(path)` (`file_security.blood`)

Channel overwrite resolution (`models.blood`): `Channel.permissions_for(c, g, m)` follows Discord's
algorithm Ã¢â‚¬â€ guild base permissions (`@everyone` role, member roles, owner Administrator), then the
`@everyone` channel overwrite, then every matching non-everyone role overwrite aggregated (all
denies together, then all allows together, so the result does not depend on role order), then the
member-specific overwrite (deny, then allow). Owner and Administrator bypass every overwrite. A
member or channel whose guild id does not match `g.id` yields 0.

## Public API quickstart

The public API is the set of Blood functions and types another app imports from bdiscord. Everything runs in your process. The bot token stays in the host environment. There is no hosted service or public HTTP endpoint.

## First run

Open the directory containing workspace.blood. Install Blood 0.0.30 for the published `v0.21.0-preview` pre-release (previous published `v0.20.0-preview`, `v0.19.0-preview` and `v0.18.0-preview` also use Blood 0.0.30; `v0.17.0-preview` remains on Blood 0.0.29; `v0.16.0-preview` remains an earlier release on Blood 0.0.26) and a compatible native linker. Start with apps/hello/package.blood for the dependency declaration (including direct `tls` and `source:` grants) and apps/hello/main.blood for the providers required by Client.start (including `tls.Unaudited`). Build the example using the README commands. Run the offline demo before using credentials.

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

Pager button clicks (`db:p:` custom IDs) are handled by the SDK before module routes, permission checks, cooldowns and observers. They never reach a component route and no observer is notified for them, even when one is subscribed to the exact button key. Every other event keeps the observer order above.

Event.actor() identifies the person interacting. Event.selected_user() requires one valid snowflake. For events decoded from Discord, it also checks that Event.component_type is "5" (User Select). Manually constructed events with no component type preserve the previous behavior. Event.guild_ref(), Event.channel_ref() and Event.message_ref() return typed refs (GuildRef, ChannelRef, MessageRef) or None for a missing or malformed snowflake. Use it only for a known user-select route. The helper does not fetch a Discord member or verify guild membership. Verify is a private acknowledgement demo and grants no role.

## Boundaries

Reuse a Rest instance for repeated cached GETs and supply a consistent millisecond clock. Writes clear the local cache. No cross-process sharing or Gateway synchronization is provided. Avoid caching sensitive data. See API.md for the method list and MIGRATION.md for changed signatures.

This preview has no hosted API, full object model, or guarantee of feature parity with discord.js or discord.py. The offline tests use stubs. Run live checks in an isolated guild before deployment.

## Preview features and live modes

All SDK, application and test sources are Blood. Run from the workspace root with Blood 0.0.30 (for the published `v0.21.0-preview` or previous published `v0.20.0-preview`/`v0.19.0-preview`/`v0.18.0-preview`; `v0.17.0-preview` remains on Blood 0.0.29; `v0.16.0-preview` remains an earlier release on Blood 0.0.26) and a native linker. No external service is required for offline checks. See TESTING.md.

## Run the example

Build with `blood build --dev apps/hello -o showcase`. On Windows use showcase.exe and the corresponding executable path. Inject a fresh DISCORD_BOT_TOKEN through the environment for any online mode. Keep credentials out of files and command history.

| Mode | Effect |
| --- | --- |
| `./showcase --demo` | Print the Components V2 example offline. |
| `./showcase --smoke` | Read the bot identity. Does not write to Discord. |
| `./showcase --testinglive` | Legacy CLI flag name kept for compatibility. Use DISCORD_GUILD_ID, verify membership, reuse or create the generic `discord-blood-sdk-live` category and `discord-blood-sdk-tests` channel beneath it. Post a test message, read the newest five, then edit only the new message after checking its author. Leaves the result visible. |
| `./showcase --register` | Upsert the ten example slash commands in DISCORD_GUILD_ID using DISCORD_APPLICATION_ID. This affects the guild, so use a dedicated development app. |
| `./showcase` | Listen for interactions for up to 24 hours. |
| `./showcase --prefix` | Include Guild Messages and Message Content for !quote. Enable the privileged intent in the portal first. The handler prints the command message ID and channel. |
| `./showcase --shard 0 2` | Start shard zero of two in interaction mode. Run each index in a separate process with the same count. |

The live check requires View Channel, Send Messages and Read Message History. Manage Channels is needed to create missing channels. A new category inherits server defaults and may be public. Pre-create a restricted `discord-blood-sdk-live` category for private testing. No permission overwrites or cleanup are performed. Ambiguous matches fail. Do not run concurrent live checks. A partial failure can leave a category, channel or first message behind.

## New API

- `Event.message_ref()` distinguishes a component's nested message ID from the interaction ID. Message events, reactions and prefixes retain the direct message reference. Without a source, it returns None.
- `SlashBuilder.sub(child)` accepts one level of subcommands with parent permissions. `suggest_text` enables string autocomplete. Use `client.on("autocomplete","guide",topics)` and `suggestions(items)`. See apps/hello/main.blood for /guide find and /guide context. Values are decoded as strings. Type 8 responses take up to 25 nonempty suggestions, limited to 100 characters each.
- `Guild.parse`, `Channel.parse`, `Message.parse`, `Member.parse` and roles from `Guild.role` produce snapshots. Inspect names, IDs, nicknames, message content and timestamps. Use `Member.display`, `Member.has_role`, `Role.has`, `Channel.send`, `Message.edit` and `Message.link`. Role.has checks one role, without channel overrides or effective member resolution. The preview models cover selected fields.
- `Rest.checked` returns ApiError with kind, HTTP status, Discord code and retry milliseconds. Transport failures have status zero. Older REST methods retain their string errors.
- `Channel.history(mut api, before, limit)` accepts an empty first cursor and a limit of 1Ã¢â‚¬â€œ100. Pass the returned page.before to the next call. Stop on an empty cursor. A completely full final page can require one extra empty request.
- `StreamState.ingest` updates a 256-entry, five-minute local display-name cache. It seeds up to 64 channels per guild creation, applies channel updates and deletions, and clears on READY or guild removal. See Event.guild_name and Event.channel_name. This is independent of the REST cache, which invalidates local writes.
- `Collector` matches one author in one channel, deduplicates IDs and accepts at most 100 messages before an absolute deadline in milliseconds. Add it to Client.collectors before starting. Set until_ms from the same std.sys.Clock.now() / 1_000_000 clock. Matching events expose Event.collected. Use one collector per author and channel. Lifecycle: collectors registered before startup survive the initial READY; a later READY starts a replacement session (`StreamState.session_ready()` is true from the second READY on) and the gateway calls `StreamState.cancel_all()`; RESUMED keeps them; `StreamState.sweep(now)` releases expired ids and text and is also called by the idle gateway loop, so expiry does not need another event; `Collector.cancel()` cancels explicitly; a collector becomes complete at its limit; shutdown cancels all collectors. The prefix parser removes the command name from captured prefix text.
- `Client.shard_id` and `Client.shard_count` are checked before connecting. Manual --shard mode manages one session per process. Consult Discord Get Gateway Bot for the recommended count and session start limits. Coordinate identify timing externally. M5 provides a single-process supervisor (`Client.run_shards_controlled_*`) with a shared IDENTIFY gate, shared ambient `RateLimits`, shard-zero-only scheduled work and aggregate diagnostics; cross-process coordination and a shared cache are not included.

## Integration checklist

Use a private test guild. Confirm a private Verify acknowledgement without roles, select someone else in /who, use My ID, submit Feedback, type ver into /guide find, and check /guide context. Test !quote separately in prefix mode. Confirm one response for each interaction. Disconnect and resume in a controlled test. Do not run destructive moderation checks in a community server.

References: [Gateway](https://docs.discord.com/developers/events/gateway), [interactions](https://docs.discord.com/developers/interactions/receiving-and-responding), [application commands](https://docs.discord.com/developers/interactions/application-commands), [messages](https://docs.discord.com/developers/resources/message).

## Public API stability and deprecation policy

The public API is the set of public (`pub`) declarations exported by `apps/bdiscord` under the
`bdiscord` namespace. Private helpers, module layout, internal test names, benchmark harnesses,
repository tooling and generated/historical records are not part of the public API. Optional
packages (`bdiscord_voice`, `bdiscord_voice_dave`, `bdiscord_voice_opus`,
`bdiscord_voice_ffmpeg` and other optional packages) are versioned and documented separately and
keep their optional-provider isolation from core `bdiscord`.

### Stability tiers

- **Core additive API (source-compatible):** REST, Gateway, models, commands/interactions,
  Components V2, policies/checks/middleware, bounded error diagnostics, pagination, state and rate
  limiting, runtime observability and the OAuth2 framework keep their public names, signatures,
  default behaviors and documented diagnostics keys. New public struct fields carry defaults so
  existing struct literals remain source-compatible; new diagnostics keys are additive and
  existing keys are not removed or renamed.
- **Preview additions in published pre-releases:** features introduced in a published
  `v0.x.0-preview` release are covered by the compatibility contract in
  [COMPATIBILITY.md](COMPATIBILITY.md). Behavior changes and limits are recorded in release notes
  and migration guidance before or with the change; existing pre-release APIs are not silently
  removed or renamed.
- **Optional packages/providers:** voice, audio, music and native provider APIs remain separate
  optional packages. Native libraries stay isolated behind provider seams; no native provider
  becomes a mandatory core dependency.
- **Internal implementation:** `priv` declarations, source file layout, test helper names,
  benchmark definitions and historical evidence are implementation details, not API promises.

### Deprecation policy

- Prefer additive replacements and explicit migration guidance over removal. Do not remove,
  rename or narrow existing public functions, structs, fields, constants or enum variants without
  a documented deprecation/migration note; security fixes that must fail closed are called out in
  release notes and migration docs.
- Keep legacy enum variants and struct literals source-compatible where the language allows;
  defaulted fields, additive accessors and additive diagnostics keys are the standard extension
  mechanism. Never delete baseline tests to accommodate a change.
- Deprecated symbols remain available for at least one published pre-release cycle with their
  replacement documented, unless an immediate security correction is separately approved and
  documented. Published tags, release notes, checksums and assets are immutable; corrections are
  delivered through new commits/releases rather than history rewrites.
- The public API freeze audit records the current tiers and policy here; future API review must
  check additive/source compatibility, defaulted fields, diagnostic-key stability and optional
  provider isolation. No existing public symbol is removed or renamed by this audit.

## Current status and known limitations

The published `v0.21.0-preview` pre-release (2027-01-02, Blood 0.0.30) baseline suite passes
**1133/1133 unique tests** (**1111/1111 pure/offline** + **22/22 strict native**) on Windows
x86-64 with 38-package check/lint (0 findings) and 87/87 benchmark availability. v0.22 core
development PRs add `X-RateLimit-Scope` book behavior and per-webhook-ID route keys, the Gateway
opcode-8 all-members guard, OAuth2 local request-scope/refresh/token-store helpers and this API
documentation/freeze audit; those development additions are not part of the published
`v0.21.0-preview` tag until separately released.

Implemented capabilities include typed REST errors and retries, atomic rate-limit reservations and
shared in-process books, Gateway heartbeat/identify/resume/event/cache coverage, interaction and
deferred-edit workers, typed models, structured bounded errors, cursor pagination and collectors,
commands/autocomplete/policies, Components V2/modals, inbound HTTP interactions and signed
Webhook Events, the separate OAuth2 framework with role-connection metadata, widget PNG
`BinaryReply`, invite `target_users_file` multipart, bounded state backends, and the optional
voice/audio/music stack. Earlier revisions of this section listed OAuth2 role connections, guild
widget PNG, inbound Webhook Events and `target_users_file` as unimplemented; those were delivered
in `v0.19.0-preview` and remain preserved.

Known limitations at the current baseline:

- No live Discord credentials are used in the test suite: Gateway sessions, command registration,
  OAuth2 flows and moderation/voice actions are covered by offline fixtures, deterministic stubs
  and preserved historical live records only. No live Discord or OAuth2 operation was performed
  under Blood 0.0.29 or Blood 0.0.30.
- The automatic launcher and supervisor coordinate one process. Cross-process shard
  coordination, shared IDENTIFY budgets, rate-limit books, presence pacing and scheduler
  leadership are not provided by core; reference shared-state/rate-limit providers are
  single-process only. Live multi-shard operation remains unverified.
- Gateway compression remains unsupported because `http.WsConn` exposes no compression
  negotiation; effectful shared runtime coordination remains deferred; shutdown is cooperative and
  bounded rather than forcibly preemptive.
- `Rest.sync_epoch` requires the caller to pass the stream epoch; collectors release retained data
  on `StreamState.sweep` but keep their entry.
- `pkg/tls` is unaudited; no independent security audit or audited TLS/crypto is claimed. The
  WebSocket close handshake is unverified: `http.WsConn.close` returns no status, so a graceful
  run records only that a 1000 close frame was requested.
- Discord text limits count Unicode characters; explicit byte budgets (`TextForm`/
  `Event.required_text` input, upload filenames, URLs and truncation) remain bytes.
- The batch edit command-permissions endpoint is disabled by Discord and not implemented; the
  deprecated `PATCH /guilds/{guild.id}/members/@me/nick` endpoint is deferred in favor of Modify
  Current Member; Social SDK Application Identity Profile and Lobby resources are deferred/out of
  scope for the v1.0 bot SDK.
- Component validation is structural and does not replace server-side authorization/content
  validation; concurrent command registration is not prevented (Discord registration is an
  upsert); Linux/macOS and hosted GitHub Actions remain unverified, with GitHub Actions currently
  blocked by the repository billing restriction.
- Blood 0.0.30 rejects function-valued `attrs:` fields, so inline derived autocomplete callback
  generation remains unsupported; callbacks are supplied through explicit typed registration.
  Broader live controls, native-provider live verification and optional-package deferred work
  remain tracked in [V1-BACKLOG.md](V1-BACKLOG.md), [COMPATIBILITY.md](COMPATIBILITY.md) and the
  preserved release/history records.

Historical checkpoint limitations for v0.15/v0.16 and earlier are superseded and remain in the
historical sections above and in the preserved release notes; they are not current limitations.

## Historical verification records

Historical API review fixes and live verification notes for 0.7.0Ã¢â‚¬â€œ0.9.0 are preserved in [docs/history/api-verification-0.7-to-0.9.md](history/api-verification-0.7-to-0.9.md).
