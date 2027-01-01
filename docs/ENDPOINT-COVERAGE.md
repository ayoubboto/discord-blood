# Discord REST endpoint coverage (v0.16.0-preview)

Verified against the official Discord developer documentation at `docs.discord.com` on 2026-12-28. Status values:

- **Supported** — implemented before M3 and preserved.
- **New (M2)** — implemented in M2 with typed models, structured `ApiError` handling and validation.
- **New (M3)** — implemented in M3 with typed models, structured `ApiError` handling and validation.
- **Partial** — a useful subset is implemented; the remaining documented fields or variants are listed.
- **Deferred** — not implemented in M3; kept out of scope or deferred to a later milestone.

M3 adds typed application command CRUD, command permissions and safe deployment APIs; M3.1 hardens deployment safety, schema comparison, Bearer errors and Components V2 validation. Deployment defaults to read-only planning (`CommandDeploymentMode.Plan`, `apply = false`); writes require `apply = true` and a non-plan mode; pruning requires `prune = true` plus explicit `prune_names`; bulk replacement requires `bulk_replace = true` with `Replace` mode and `apply = true` and cannot be combined with pruning. Empty bulk replacement is rejected. Discord's documented per-type limits are enforced (100 chat input, 15 user, 15 message, 1 global entry point; guild commands reject entry points); no undocumented aggregate 100-command limit is enforced. Reports distinguish planned/attempted/confirmed/failed/ambiguous/unattempted operations, preserve partial results after failures and malformed success responses, and populate remote IDs. Legacy `SyncMode` remains unchanged. Command permission edits require a Bearer token (`Rest.new_bearer`); bot tokens are rejected locally before HTTP. Scope constants `OAUTH_SCOPE_APPLICATIONS_COMMANDS_UPDATE` and `OAUTH_SCOPE_APPLICATIONS_COMMANDS_PERMISSIONS_UPDATE` document required scopes; scopes are not verified locally.

## Users and direct messages

| Endpoint | Status | Permissions / intents / notes |
| --- | --- | --- |
| `GET /users/@me` | New (M2) | `Rest.current_user`; bot token. |
| `GET /users/{user.id}` | New (M2) | `Rest.user`; bot token. |
| `PATCH /users/@me` | New (M2) | `Rest.modify_current_user`; username 2–32 chars, no `@`, `#`, `:`, triple-backtick or `discord`; avatar/banner data URI or empty to clear. |
| `GET /users/@me/guilds` | New (M2) | `Rest.current_user_guilds`; bot token or OAuth2 user token (`guilds` scope for OAuth2); limit 1–200, `before`/`after` mutually exclusive, optional `shard` 0–63 and `with_counts`. |
| `GET /users/@me/guilds/{guild.id}/member` | New (M2) | `Rest.current_user_guild_member`; **OAuth2-only (user token)** with `guilds.members.read` scope; bot tokens normally receive 401/403. |
| `DELETE /users/@me/guilds/{guild.id}` | New (M2) | `Rest.leave_guild`; destructive, no transport/5xx retry. |
| `POST /users/@me/channels` (Create DM) | New (M2) | `Rest.create_dm`; recipient id required. |
| `POST /users/@me/channels` (Create Group DM) | New (M2) | `Rest.create_group_dm`; access tokens are credentials and never shown; Discord limits active group DMs to 10. |
| `GET /users/@me/connections` | New (M2) | `Rest.current_user_connections`; **OAuth2-only (user token)** with `connections` scope; bot tokens normally receive 401/403. |
| `GET/PUT/DELETE /users/@me/applications/{application.id}/role-connection` | New (v0.19 development) | `Rest.current_user_role_connection` / `update_current_user_role_connection` / `delete_current_user_role_connection`; requires `Rest.new_bearer` with `role_connections.write` (`OAUTH_SCOPE_ROLE_CONNECTIONS_WRITE`). Typed `ApplicationRoleConnection` and `ApplicationRoleConnectionEdit`; bot-token clients are rejected locally before HTTP. |

## Guilds, members, roles and search

| Endpoint | Status | Permissions / intents / notes |
| --- | --- | --- |
| `GET /guilds/{guild.id}` | Supported + New option | Existing `Rest.guild`; `Rest.guild_with_counts` adds `with_counts=true`. |
| `GET /guilds/{guild.id}/preview` | Supported | `Rest.guild_preview`. |
| `PATCH /guilds/{guild.id}` | Supported | `Rest.modify_guild`; `MANAGE_GUILD`. |
| `GET /guilds/{guild.id}/channels` | Supported | `Guild.channels`. |
| `POST /guilds/{guild.id}/channels` | Supported | `Guild.create_channel`; `MANAGE_CHANNELS`. |
| `PATCH /guilds/{guild.id}/channels` | New (M2) | `Guild.set_channel_positions`; `MANAGE_CHANNELS`; at most one `parent_id` change per request; `lock_permissions` also needs `MANAGE_ROLES`. |
| `GET /guilds/{guild.id}/threads/active` | Supported + New typed response | Existing `Channel.active_threads`; `Channel.active_threads_full` returns both `threads` and `members`. |
| `GET /guilds/{guild.id}/members/{user.id}` | Supported | `Guild.member`. |
| `GET /guilds/{guild.id}/members` | Supported | `Guild.members` / `Guild.members_page`; `GUILD_MEMBERS` privileged intent; limit 1–1000. |
| `GET /guilds/{guild.id}/members/search` | Supported | `Guild.search_members`; query 1–100 chars, limit 1–1000; member access is subject to `GUILD_MEMBERS` privileged intent. |
| `GET /guilds/{guild.id}/messages/search` | New (M2) | `Rest.search_guild_messages`; `READ_MESSAGE_HISTORY`; content search restricted by `MESSAGE_CONTENT` privileged intent; limit 1–25, offset ≤9975, slop ≤100; 202 indexing response returned as `ApiError { kind: "indexing" }` with `retry_ms`. |
| `GET /guilds/{guild.id}/permissions/member/{user.id}` | New (M2) | `Rest.guild_member_permissions`. |
| `PUT /guilds/{guild.id}/members/{user.id}` | New (M2) | `Rest.add_guild_member`; requires OAuth2 `guilds.join` access token and bot `CREATE_INSTANT_INVITE`; returns `.None` on 204 already-member. |
| `PATCH /guilds/{guild.id}/members/{user.id}` | Supported | `Member.edit`; `MANAGE_NICKNAMES`/`MANAGE_ROLES`/`MUTE_MEMBERS`/`DEAFEN_MEMBERS`/`MOVE_MEMBERS`/`MODERATE_MEMBERS` as applicable. |
| `PATCH /guilds/{guild.id}/members/@me` | New (M2) | `Rest.modify_current_member`; `CHANGE_NICKNAME` for nick; avatar/banner data URI or empty to clear; optional audit reason. |
| `PATCH /guilds/{guild.id}/members/@me/nick` | Deferred | Deprecated in official docs in favor of Modify Current Member. |
| `PUT/DELETE /guilds/{guild.id}/members/{user.id}/roles/{role.id}` | Supported | `Member.add_role` / `Member.remove_role`; `MANAGE_ROLES`. |
| `DELETE /guilds/{guild.id}/members/{user.id}` | Supported | `Member.kick`; `KICK_MEMBERS`. |
| `GET /guilds/{guild.id}/bans` | Supported | `Guild.bans` / `Guild.bans_page`; `BAN_MEMBERS` or `VIEW_AUDIT_LOG`; limit 1–1000. |
| `GET/PUT/DELETE /guilds/{guild.id}/bans/{user.id}` | Supported | `Guild.ban_info` / `Guild.ban` / `Guild.unban`; `BAN_MEMBERS`. |
| `POST /guilds/{guild.id}/bulk-ban` | Supported | `Guild.bulk_ban`; `BAN_MEMBERS` and `MANAGE_GUILD`; up to 200 users. |
| `GET /guilds/{guild.id}/roles` | Supported | `Guild.roles`. |
| `GET /guilds/{guild.id}/roles/{role.id}` | New (M2) | `Rest.guild_role`. |
| `GET /guilds/{guild.id}/permissions/role/{role.id}` | New (M2) | `Rest.guild_role_permissions`. |
| `GET /guilds/{guild.id}/roles/member-counts` | New (M2) | `Guild.role_member_counts`; returns `RoleMemberCount` entries. |
| `POST /guilds/{guild.id}/roles` | Supported | `Guild.create_role`; `MANAGE_ROLES`. |
| `PATCH /guilds/{guild.id}/roles` | Supported | `Guild.set_role_positions`; `MANAGE_ROLES`. |
| `PATCH/DELETE /guilds/{guild.id}/roles/{role.id}` | Supported | `Role.edit` / `Role.delete`; `MANAGE_ROLES`. |
| `GET/POST /guilds/{guild.id}/prune` | Supported | `Guild.prune_count` / `Guild.prune_members`; `MANAGE_GUILD` and `KICK_MEMBERS` (or `ADMINISTRATOR` when `PRUNE_REQUIRES_ADMIN`). |
| `GET /guilds/{guild.id}/regions` | New (M2) | `Rest.guild_voice_regions`. |
| `GET /guilds/{guild.id}/invites` | Supported | `Rest.guild_invites`; `MANAGE_GUILD` or `VIEW_AUDIT_LOG`; metadata included with `MANAGE_GUILD`. |
| `GET /guilds/{guild.id}/integrations` | Supported | `Rest.integrations`; `MANAGE_GUILD`; Discord returns at most 50. |
| `DELETE /guilds/{guild.id}/integrations/{integration.id}` | Supported | `Rest.delete_integration`; `MANAGE_GUILD`. |
| `GET/PATCH /guilds/{guild.id}/widget` | Supported | `Rest.widget_settings` / `Rest.modify_widget`; `MANAGE_GUILD`. |
| `GET /guilds/{guild.id}/widget.json` | Supported | `Rest.widget`. |
| `GET /guilds/{guild.id}/widget.png` | New (v0.19 development) | `Rest.widget_image` / `fetch_widget_image` return `BinaryReply` (status, content type, exact PNG bytes, `is_png()`), validated styles, 5 MiB response bound, no authentication header, structured `ApiError` on non-2xx. Existing `widget_image_url` preserved. |
| `GET /guilds/{guild.id}/vanity-url` | Supported | `Rest.vanity_url`; `MANAGE_GUILD`. |
| `GET/PATCH /guilds/{guild.id}/welcome-screen` | Supported | `Rest.welcome_screen` / `Rest.modify_welcome_screen`; `MANAGE_GUILD` for modify. |
| `GET/PUT /guilds/{guild.id}/onboarding` | Supported | `Rest.onboarding` / `Rest.modify_onboarding`; `MANAGE_GUILD` and `MANAGE_ROLES` for modify. |
| `PUT /guilds/{guild.id}/incident-actions` | Supported | `Rest.modify_incident_actions`; `MANAGE_GUILD`. |
| Guild templates, welcome/onboarding, integrations, AutoMod, scheduled events, soundboard, emojis, stickers, audit log | Supported | Existing typed endpoints and models; see `docs/API.md`. |
| `GET /guilds/{guild.id}/templates` and template CRUD | Supported | Existing `Rest.guild_templates` / `guild_template` / `create_guild_template` / `sync_guild_template` / `modify_guild_template` / `delete_guild_template`. |

## Channels, messages, pins and reactions

| Endpoint | Status | Permissions / intents / notes |
| --- | --- | --- |
| `GET/PATCH/DELETE /channels/{channel.id}` | Supported | `Rest.channel` / `Channel.edit` / `Channel.delete`; `MANAGE_CHANNELS` for guild channels. |
| `PUT/DELETE /channels/{channel.id}/permissions/{overwrite.id}` | Supported | `Channel.set_overwrite` / `Channel.delete_overwrite`; `MANAGE_ROLES`. |
| `GET/POST /channels/{channel.id}/invites` | Supported | `Rest.channel_invites` / `Rest.create_invite`; `MANAGE_CHANNELS` / `CREATE_INSTANT_INVITE`. |
| `POST /channels/{channel.id}/followers` | Supported | `Rest.follow_channel`; `MANAGE_WEBHOOKS` in target channel. |
| `POST /channels/{channel.id}/typing` | Supported | `Rest.typing`. |
| `PUT/DELETE /channels/{channel.id}/recipients/{user.id}` | Supported | `Rest.add_group_recipient` / `Rest.remove_group_recipient`. |
| `GET /channels/{channel.id}/messages` | Supported | `Rest.messages` / `Rest.messages_page`; limit 1–100; `before`/`after`/`around` mutually exclusive. |
| `GET /channels/{channel.id}/messages/{message.id}` | Supported | `Rest.message`. |
| `POST /channels/{channel.id}/messages` | Supported + New typed helper | Existing `Rest.send_message`; `Rest.send_message_typed` returns `Message`; `MessageBuilder` adds `nonce`, `tts`, `enforce_nonce`. |
| `PATCH /channels/{channel.id}/messages/{message.id}` | Supported + New typed helper | Existing `Rest.edit_message`; `Rest.edit_message_typed` returns `Message`. |
| `DELETE /channels/{channel.id}/messages/{message.id}` | Supported | `Message.delete`; `MANAGE_MESSAGES` for other users' messages. |
| `POST /channels/{channel.id}/messages/bulk-delete` | Supported | `Rest.bulk_delete_messages`; `MANAGE_MESSAGES`; 2–100 ids, not older than 2 weeks. |
| `POST /channels/{channel.id}/messages/{message.id}/crosspost` | Supported | `Rest.crosspost_message`; `SEND_MESSAGES` or `MANAGE_MESSAGES`. |
| `GET /channels/{channel.id}/messages/pins` | New (M2) | `Rest.channel_pins_page`; `VIEW_CHANNEL`; missing `READ_MESSAGE_HISTORY` returns no pins; limit 1–50; ISO8601 `before`. |
| `PUT/DELETE /channels/{channel.id}/messages/pins/{message.id}` | New (M2) | `Rest.pin_message_modern` / `Rest.unpin_message_modern`; `PIN_MESSAGES`; optional audit reason. |
| `GET /channels/{channel.id}/pins` | Supported (deprecated) | Legacy `Rest.channel_pins`; official docs mark deprecated. |
| `PUT/DELETE /channels/{channel.id}/pins/{message.id}` | Supported (deprecated) | Legacy `Rest.pin_message` / `Rest.unpin_message`; official docs mark deprecated. |
| `PUT /channels/{channel.id}/messages/{message.id}/reactions/{emoji}/@me` | Supported | `Rest.react`. |
| `DELETE /channels/{channel.id}/messages/{message.id}/reactions/{emoji}/@me` | Supported | `Rest.remove_reaction`. |
| `DELETE /channels/{channel.id}/messages/{message.id}/reactions/{emoji}/{user.id}` | Supported | `Rest.remove_user_reaction`; `MANAGE_MESSAGES`. |
| `GET /channels/{channel.id}/messages/{message.id}/reactions/{emoji}` | Supported + New typed page | Existing `Rest.reaction_users`; `Rest.reaction_users_page`; `Rest.reaction_users_page_type` adds `type` (`REACTION_NORMAL`/`REACTION_BURST`). |
| `DELETE /channels/{channel.id}/messages/{message.id}/reactions` | Supported | `Rest.clear_reactions`; `MANAGE_MESSAGES`. |
| `DELETE /channels/{channel.id}/messages/{message.id}/reactions/{emoji}` | Supported | `Rest.clear_emoji_reactions`; `MANAGE_MESSAGES`. |
| `GET/POST /channels/{channel.id}/threads` and thread member endpoints | Supported + New options | See Threads below. |
| `GET/POST /channels/{channel.id}/webhooks` | Supported + New typed helpers | See Webhooks below. |
| `GET /channels/{channel.id}/permissions/member/{user.id}` and role variant | Supported | `Rest.channel_member_permissions` / `Rest.channel_role_permissions`. |
| `PUT /channels/{channel.id}/voice-status` | Supported | `Rest.set_voice_status`; `SET_VOICE_CHANNEL_STATUS`. |
| `POST /channels/{channel.id}/send-soundboard-sound` | Supported | `Rest.send_soundboard_sound`. |
| Stage instance endpoints | Supported | `Rest.create_stage_instance` / `stage_instance` / `modify_stage_instance` / `delete_stage_instance`. |

## Threads

| Endpoint | Status | Permissions / intents / notes |
| --- | --- | --- |
| `POST /channels/{channel.id}/messages/{message.id}/threads` | Supported + New options | Existing `Channel.start_thread_from_message`; `Channel.start_thread_from_message_options` adds `rate_limit_per_user` and audit reason. |
| `POST /channels/{channel.id}/threads` (without message) | Supported + New options | Existing `Channel.start_thread`; `Channel.start_thread_options` adds `invitable` (private only), `rate_limit_per_user` and audit reason. |
| `POST /channels/{channel.id}/threads` (forum/media) | Supported + New options | Existing `Channel.start_forum_thread`; `Channel.start_forum_thread_options` accepts a `MessageBuilder`, `rate_limit_per_user`, `applied_tags` and audit reason; rejects poll/forward/reply/shared-theme/ephemeral messages. |
| `PATCH /channels/{channel.id}` (thread edit) | Supported + New reason | `Thread.edit`; `ThreadEdit.reason` sends `X-Audit-Log-Reason`; `MANAGE_THREADS` for locked/archived changes. |
| `PUT/DELETE /channels/{channel.id}/thread-members/@me` | Supported | `Thread.join` / `Thread.leave`. |
| `PUT/DELETE /channels/{channel.id}/thread-members/{user.id}` | Supported | `Thread.add_member` / `Thread.remove_member`; remove requires `MANAGE_THREADS` or private-thread creator. |
| `GET /channels/{channel.id}/thread-members/{user.id}` | Supported + New option | Existing `Thread.member`; `Thread.member_with_member` adds `with_member`. |
| `GET /channels/{channel.id}/thread-members` | Supported + New options | Existing `Thread.members` / `Thread.members_page`; `Thread.members_page_with_member` adds `with_member` and pagination; `GUILD_MEMBERS` privileged intent applies to member details. |
| `GET /channels/{channel.id}/threads/archived/public` | Supported + New page | `Channel.archived_threads_page`; `READ_MESSAGE_HISTORY`; ISO8601 timestamp cursor. |
| `GET /channels/{channel.id}/threads/archived/private` | Supported + New page | `Channel.archived_threads_page`; `READ_MESSAGE_HISTORY` and `MANAGE_THREADS`; ISO8601 timestamp cursor. |
| `GET /channels/{channel.id}/users/@me/threads/archived/private` | Supported + New page | `Channel.joined_private_archived_threads_page`; `READ_MESSAGE_HISTORY`; snowflake thread-id cursor. |
| `GET /guilds/{guild.id}/threads/active` | Supported + New typed response | `Channel.active_threads` / `Channel.active_threads_full`. |

## Webhooks

| Endpoint | Status | Permissions / intents / notes |
| --- | --- | --- |
| `POST /channels/{channel.id}/webhooks` | Supported + New typed helper | Existing `Rest.create_webhook`; `Rest.create_webhook_info(WebhookCreate)` returns `WebhookInfo` with optional audit reason; `MANAGE_WEBHOOKS`; name 1–80 chars, no `clyde`/`discord`. |
| `GET /channels/{channel.id}/webhooks` | Supported + New typed helper | `Rest.channel_webhooks_info`; `MANAGE_WEBHOOKS`. |
| `GET /guilds/{guild.id}/webhooks` | Supported + New typed helper | `Rest.guild_webhooks_info`; `MANAGE_WEBHOOKS`. |
| `GET /webhooks/{webhook.id}` | Supported + New typed helper | `Rest.webhook_info`; `MANAGE_WEBHOOKS` unless the app owns the webhook. |
| `GET /webhooks/{webhook.id}/{webhook.token}` | New (M2) | `Rest.webhook_with_token`; no Authorization header; token redacted by Show. |
| `PATCH /webhooks/{webhook.id}` | Supported + New typed helper | `Rest.modify_webhook_info`; `MANAGE_WEBHOOKS`; optional audit reason. |
| `PATCH /webhooks/{webhook.id}/{webhook.token}` | New (M2) | `Rest.modify_webhook_with_token`; no Authorization header; `channel_id` rejected. |
| `DELETE /webhooks/{webhook.id}` | Supported + New typed helper | `Rest.delete_webhook_reason`; `MANAGE_WEBHOOKS`; optional audit reason. |
| `DELETE /webhooks/{webhook.id}/{webhook.token}` | New (M2) | `Rest.delete_webhook_with_token`; no Authorization header. |
| `POST /webhooks/{webhook.id}/{webhook.token}` | Supported + New typed helper | Existing `Webhook.execute`; `Webhook.execute_message` returns `Option<Message>` (`.None` on 204); `wait`, `thread_id`, `with_components`, `thread_name`, `applied_tags`; token path omits Authorization. |
| `POST /webhooks/{webhook.id}/{webhook.token}/slack` | New (M2) | `Webhook.execute_slack`; valid JSON payload; `thread_id`/`wait`; token path omits Authorization. |
| `POST /webhooks/{webhook.id}/{webhook.token}/github` | New (M2) | `Webhook.execute_github`; valid JSON payload; `thread_id`/`wait`; token path omits Authorization. |
| `GET /webhooks/{webhook.id}/{webhook.token}/messages/{message.id}` | Supported + New typed helper | Existing `Webhook.get_message`; `Webhook.get_message_typed` adds `thread_id`. |
| `PATCH /webhooks/{webhook.id}/{webhook.token}/messages/{message.id}` | Supported + New typed helper | Existing `Webhook.edit_message`; `Webhook.edit_message_typed` adds `thread_id`/`with_components` and returns `Message`. |
| `DELETE /webhooks/{webhook.id}/{webhook.token}/messages/{message.id}` | Supported + New typed helper | Existing `Webhook.delete_message`; `Webhook.delete_message_typed` adds `thread_id`. |
| Outgoing webhook events | Deferred | Separate webhook-events resource; not implemented in M2. |

## Invites

| Endpoint | Status | Permissions / intents / notes |
| --- | --- | --- |
| `GET /invites/{invite.code}` | Supported | `Rest.invite`; `with_counts`, `guild_scheduled_event_id`; existing `with_expiration` preserved. |
| `POST /channels/{channel.id}/invites` | Supported + New fields | `Rest.create_invite`; `CREATE_INSTANT_INVITE`; `InviteOptions` adds `target_user_ids` (≤1000) and `role_ids` (≤1000, requires `MANAGE_ROLES`). |
| `DELETE /invites/{invite.code}` | Supported + New typed helper | Existing `Rest.delete_invite`; `Rest.delete_invite_typed` returns the deleted `Invite`; `MANAGE_CHANNELS` or `MANAGE_GUILD`. |
| `GET /invites/{invite.code}/target-users` | New (M2) | `Rest.invite_target_users`; returns CSV; inviter, `MANAGE_GUILD` or `VIEW_AUDIT_LOG`. |
| `PUT/DELETE /invites/{invite.code}/target-users/{user.id}` | New (M2) | `Rest.add_invite_target_user` / `Rest.remove_invite_target_user`; inviter or `MANAGE_GUILD`. |
| `PUT /invites/{invite.code}/target-users` | New (M2) | `Rest.update_invite_target_users`; multipart `target_users_file` CSV; inviter or `MANAGE_GUILD`; SDK bounds CSV to 1 MiB. |
| `POST /invites/{invite.code}/target-users/bulk-add` | New (M2) | `Rest.bulk_add_invite_target_users`; 1–1000 unique user ids; inviter or `MANAGE_GUILD`. |
| `POST /invites/{invite.code}/target-users/bulk-delete` | New (M2) | `Rest.bulk_remove_invite_target_users`; 1–1000 unique user ids; inviter or `MANAGE_GUILD`. |
| `GET /invites/{invite.code}/target-users/job-status` | New (M2) | `Rest.invite_target_users_job_status`; inviter, `MANAGE_GUILD` or `VIEW_AUDIT_LOG`. |
| Create Channel Invite `target_users_file` multipart | Supported (v0.19 development) | `InviteOptions.target_users_file` sends `payload_json` plus CSV `target_users_file` as multipart/form-data with `role_ids` and audit reason support. Mutually exclusive with `target_user_ids`, bounded to 1 MiB, rejects boundary collisions. Existing `target_user_ids` JSON path and `update_invite_target_users` preserved. |

## Applications

| Endpoint | Status | Permissions / intents / notes |
| --- | --- | --- |
| `GET /applications/@me` | New (M2) | `Rest.current_application`; bot token. |
| `PATCH /applications/@me` | New (M2) | `Rest.modify_current_application`; tags ≤5 (≤20 chars each), event webhook status 1/2, URL/data-URI validation; limited intent flags only. |
| `GET /applications/{application.id}/activity-instances/{instance_id}` | New (M2) | `Rest.application_activity_instance`; instance id validated as a path segment. |
| `GET/PUT /applications/{application.id}/role-connections/metadata` | New (v0.19 development) | `Rest.application_role_connection_metadata` / `update_application_role_connection_metadata`; typed `RoleConnectionMetadata` with metadata type constants/names, key/length/localization validation, duplicate-key rejection and Discord's 5-record limit. |
| Application emojis | Supported | `Rest.application_emojis` / `application_emoji` / create / modify / delete. |
| `GET /applications/{application.id}/commands` | New (M3) | `Rest.global_commands`; optional `with_localizations=true`; bot or client-credentials token. |
| `POST /applications/{application.id}/commands` | New (M3) | `Rest.create_global_command`; `ApplicationCommandSpec`; Discord POST is an upsert (201 created, 200 updated). |
| `GET/PATCH/DELETE /applications/{application.id}/commands/{command.id}` | New (M3) | `Rest.global_command` / `edit_global_command` (`ApplicationCommandEdit`) / `delete_global_command`. |
| `PUT /applications/{application.id}/commands` | New (M3/M3.1) | `Rest.bulk_overwrite_global_commands`; requires `confirm = true`; rejects empty lists; enforces per-type limits; overwrites all command types. |
| `GET /applications/{application.id}/guilds/{guild.id}/commands` | New (M3) | `Rest.guild_commands`; optional `with_localizations=true`. |
| `POST /applications/{application.id}/guilds/{guild.id}/commands` | New (M3) | `Rest.create_guild_command`; upsert by name+type. |
| `GET/PATCH/DELETE /applications/{application.id}/guilds/{guild.id}/commands/{command.id}` | New (M3) | `Rest.guild_command` / `edit_guild_command` / `delete_guild_command`. |
| `PUT /applications/{application.id}/guilds/{guild.id}/commands` | New (M3/M3.1) | `Rest.bulk_overwrite_guild_commands`; requires `confirm = true`; rejects empty lists and entry-point commands; enforces per-type limits; overwrites all command types. |
| `GET /applications/{application.id}/guilds/{guild.id}/commands/permissions` | New (M3) | `Rest.guild_command_permissions`; returns `GuildApplicationCommandPermissions` list. |
| `GET /applications/{application.id}/guilds/{guild.id}/commands/{command.id}/permissions` | New (M3) | `Rest.command_permissions`. |
| `PUT /applications/{application.id}/guilds/{guild.id}/commands/{command.id}/permissions` | New (M3) | `Rest.edit_command_permissions`; **Bearer token required** with `applications.commands.permissions.update` scope (caller-supplied token; OAuth2 authorization flow/token acquisition and local scope verification are not implemented); bot tokens are rejected locally; up to 100 unique permission overwrites. |
| `PUT /applications/{application.id}/guilds/{guild.id}/commands/permissions` (batch edit) | Deferred | Disabled by Discord with Permissions v2; edit each command's permissions instead. |
| Safe command deployment | New (M3/M3.1) | `Client.plan_commands` / `deploy_commands` and guild/global wrappers; default read-only planning; explicit `apply`, `prune_names` and `bulk_replace` opt-ins; conflicting options rejected; partial reports with planned/attempted/confirmed/failed/ambiguous/unattempted counts and item status; remote IDs populated; schema normalization prevents churn; direct typed-spec planning/deployment; legacy `SyncMode` preserved. |

## Voice

| Endpoint | Status | Permissions / intents / notes |
| --- | --- | --- |
| `GET /voice/regions` | New (M2) | `Rest.voice_regions`. |
| `GET /guilds/{guild.id}/regions` | New (M2) | `Rest.guild_voice_regions`. |
| `GET /guilds/{guild.id}/voice-states/@me` | New (M2) | `Rest.current_user_voice_state`. |
| `GET /guilds/{guild.id}/voice-states/{user.id}` | New (M2) | `Rest.user_voice_state`; requires permission to connect to the channel when connected. |
| `PATCH /guilds/{guild.id}/voice-states/@me` | New (M2) | `Rest.modify_current_user_voice_state`; stage-channel caveats; `MUTE_MEMBERS` to unsuppress; `REQUEST_TO_SPEAK` to request. |
| `PATCH /guilds/{guild.id}/voice-states/{user.id}` | New (M2) | `Rest.modify_user_voice_state`; stage-channel caveats; `MUTE_MEMBERS`. |
| Voice/DAVE audio transport | Deferred | SDK remains REST/Gateway control-plane only. |

## Other resources

| Resource | Status | Notes |
| --- | --- | --- |
| Audit log | Supported | `Rest.audit_log` / `Rest.audit_log_page`; `VIEW_AUDIT_LOG`. |
| AutoModeration | Supported | Rules CRUD; `MANAGE_GUILD`. |
| Scheduled events | Supported | CRUD, users page, start/end/cancel; `MANAGE_EVENTS`. |
| Monetization (SKUs, entitlements, subscriptions) | Supported | Typed list/page/get/consume/test-create endpoints. |
| Stage instances and soundboard | Supported | Stage instance and soundboard CRUD/send; application emojis and sticker packs. |
| Emojis and stickers | Supported | Guild emoji/sticker CRUD; `CREATE_GUILD_EXPRESSIONS`/`MANAGE_GUILD_EXPRESSIONS`. |
| Polls | Supported | Poll creation, parsing, end poll and voters page. |
| Moderation | Supported | Bans, bulk bans, timeouts, prune, bulk delete. |
| Attachments and multipart | Supported | Bounded uploads, multipart message send/edit, webhook files. |
| Gateway and interactions | Supported + New (M3-M5.1) | Existing Gateway loop, interactions, components and modals; M3 adds interaction metadata/resolved-data accessors, autocomplete pairs, deferred ephemeral replies, builder-based follow-ups/edits, modal text display/descriptions, File/Collapsible/Overflow Menu/Menu Action Item builders and raw component validation. M4 adds typed Gateway events/accessors, intent metadata/filtering, opcode 8 member requests and bounded cache consistency; M5 adds collector/developer APIs; M5.1 adds offline `try`/`inspect`/`doctor`. Compression remains unsupported. See [GATEWAY-EVENT-COVERAGE.md](GATEWAY-EVENT-COVERAGE.md). |
| Command deployment APIs | New (M3/M3.1/M5.2/M6) | Safe read-only-by-default planning and explicit write/prune/bulk-replace opt-ins; per-type limits, partial reports, schema normalization and direct typed specs; legacy `SyncMode` remains unchanged. M5.2 adds opt-in `@derive(bdiscord.Command)` declarations that generate canonical `ApplicationCommandSpec` values and register through the same typed path; M6 enforces declared choices/length/numeric bounds during derived decoding and rejects duplicate module slash registration explicitly; no automatic deployment or destructive sync. |
| Guild widget image (`widget.png`) | Supported (v0.19 development) | `Rest.widget_image` / `fetch_widget_image` return `BinaryReply` with exact raw PNG bytes; no auth required. |
| OAuth2 role connections | Supported (v0.19 development) | User role connection GET/PUT/DELETE require `Rest.new_bearer` with `role_connections.write`; metadata GET/PUT are supported with typed validation. See [ROLE-CONNECTIONS.md](ROLE-CONNECTIONS.md). |

## Shared rate limits and retry safety

- New typed helpers use the existing `Rest` infrastructure and `ApiError` parsing.
- Shared-rate-limit typed helpers: `Rest.checked_shared`, `Rest.checked_reason_shared`, `Rest.checked_multipart_shared`, `Rest.checked_multipart_reason_shared`, `Rest.checked_json_shared`, `Rest.checked_json_reason_shared`.
- The REST layer retries only confirmed HTTP 429 rate-limit responses. Transport failures and 5xx responses are never retried automatically, so destructive operations are not replayed on ambiguous outcomes.
- Webhook tokens, group-DM access tokens, `AddGuildMember.access_token`, `User.email` in Show, and raw response bodies are redacted or never retained.
