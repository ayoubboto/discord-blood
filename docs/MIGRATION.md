# Migration guide

## Migrating to v0.19.0-preview (Blood 0.0.30; release candidate, unpublished)

The **`v0.19.0-preview` release candidate** is prepared in the release-preparation PR but is **not merged, tagged or published yet**. The current published pre-release remains **`v0.18.0-preview`** on Blood 0.0.30; the previous published `v0.17.0-preview` remains on Blood 0.0.29. Release features, examples, verification and limitations: [release-notes-0.19.0-preview.md](release-notes-0.19.0-preview.md).

- **Toolchain and lockfile:** keep verified official **Blood 0.0.30** and the existing `package.lock` (`c28f09053cb2` / Blood 0.0.30 official `.Blood` packages). There is no compiler migration, no `std/`/`pkg/` API migration and no automatic symbol rewrite.
- **Consumer upgrade steps:**
  1. Once `v0.19.0-preview` is published, change your `bdiscord` dependency and any optional `bdiscord_*` packages to the same `v0.19.0-preview` tag.
  2. Refresh the lockfile with `blood pkg update` and `blood pkg lock`.
  3. Run `blood check`, `blood lint`, `blood test --engine native --skip-tag native` and `blood build --dev`.
- **Source compatibility (additive):** existing REST, Gateway, command/deployment, voice/DAVE/audio/music, CLI, simulator and page-helper public APIs remain source-compatible. The `Command` trait keeps its original `command_spec()`/`from_context(ctx)` contract; manual autocomplete routes, `CommandPolicy`/`ComponentRoute` literals and legacy `sync_*`/`plan_*` deployment calls remain supported. New APIs are optional: HTTP interactions/Webhook Events adapters, OAuth2 framework, role connections, widget PNG, invite `target_users_file`, derived context menus/resolved entities/subcommand helpers, scoped autocomplete metadata/validation, pagination collectors and structured error diagnostics.
- **Behavior changes and limits to review:** HTTP interaction and Webhook Events handlers must return synchronous callbacks (worker-managed follow-ups/deferred plans fail closed with `500`); in-flight duplicate waits use the remaining 3-second local-receipt budget and fail explicitly with `500` when unavailable (no empty `202`); dedupe is bounded process-local memory, not a distributed lock—use `WebhookEvent.idempotency_key()` for durable side effects. OAuth2 is separate from bot-token `Rest`, performs no per-request local scope verification or token persistence, rejects `role_connections.write` for public/PKCE flows and has no live verification. Pagination collectors fail closed on duplicate items, stalled/identical timestamp cursors and limits above caps. `bdiscord new` now defaults to `v0.19.0-preview` and documents Blood 0.0.30 or newer for the default and Blood 0.0.30 for historical `v0.18.0-preview`.
- **Verification:** Windows x86-64 offline under Blood 0.0.30: **38-package** check ok, 0 lint findings, **1011/1011 unique tests passed** (**989/989 pure/offline** + **22/22 strict native**; **56** new pure/offline regression tests over the 955-test v0.18 baseline, **0** removed), **87/87 benchmark availability**, CLI/showcase/tours/simulator, scaffold/deploy fixtures, fresh core/voice/Opus/DAVE/FFmpeg/legacy-`Command` consumers, production preflight **11/11 positive** with fail-closed negatives, isolated **67/67** bot-owned standalone bot tests, archive extraction/smoke, documentation and hygiene checks pass. Strict native tests and provider consumers ran in an isolated temporary copy with hash-verified official libdave 1.3.0 and libopus 1.6.1 plus FFmpeg 9.0.1 (providers not bundled). No live Discord/OAuth2/endpoint-delivery operation was performed under Blood 0.0.29 or Blood 0.0.30; Linux/macOS and GitHub Actions remain unverified. Merging the release PR, tagging and publishing require separate approval.

## Migrating to v0.18.0-preview (Blood 0.0.30)

The published **`v0.18.0-preview`** pre-release requires
**Blood 0.0.30** and preserves the previous published **`v0.17.0-preview`** pre-release on Blood 0.0.29
unchanged. Full compiler assessment: [MIGRATION-0.0.30.md](MIGRATION-0.0.30.md); release features,
examples and verification: [release-notes-0.18.0-preview.md](release-notes-0.18.0-preview.md).

- **Toolchain:** use verified official Blood 0.0.30 (Windows x86-64 SHA-256 `cd2afe5aeeb4a63d72cf7800b27bb349a99b069ddbae7592852778dbf9fddbec`; Linux x86-64 SHA-256 `634709a5df3dcea0b6922ad6d48c426cfe92987f1457c4a13e678ab4915cf1ab`; `blood --version` reports `0.0.30`). There are no public `std/`/`pkg/` API changes and no automatic symbol rewrites. Non-Windows AArch64 now requires Clang 18+ / Apple Clang 17+.
- **Lockfile:** `BLOOD_TOOLCHAIN=local blood pkg update` / `blood pkg lock` moves the six official `.Blood` packages (`html`, `http`, `schedule`, `tls`, `tls.io`, `verify`) from `e81cbcb1b714` (`v0.0.29`) to `c28f09053cb2` (`v0.0.30`) with unchanged content hashes.
- **Consumer upgrade steps:**
  1. Install Blood 0.0.30 and update the lockfile.
  2. Change your Discord Blood dependency to `v0.18.0-preview`; keep all optional `bdiscord_*` packages on the same tag.
  3. Run `blood check`, `blood lint`, `blood test --engine native --skip-tag native` and `blood build --dev`.
  4. If your own code hits Blood 0.0.30's stricter ownership/borrowing rules (`lent` local rebind while an inline borrow is live, `view_escapes`), fix those local sites; the SDK itself required no source changes.
- **Source compatibility (additive):** all existing REST, Gateway, command, deployment, voice/DAVE/audio/music, CLI and simulator public APIs remain source-compatible. New APIs are optional: typed `Mentionable` derived options, named `permissions` attributes, fluent `CommandPolicy`/`ComponentPolicy` helpers, `command_decl_autocomplete*`, generated command help, structured simulator diagnostics, `bdiscord new` scaffolding and safe `bdiscord deploy` preview/apply with consumer-defined schemas. Existing `CommandPolicy`/`ComponentRoute` literals and manual autocomplete/manual `sync_*`/`plan_*` calls remain supported.
- **Behavior changes to review:** `bdiscord new` now defaults to the `v0.18.0-preview` tag and generates a Blood 0.0.30 project; pass `--tag` for another tag. Live `bdiscord deploy --apply` requires consumer-defined `--commands`/`--commands-file` unless `--allow-built-in` is explicitly passed; preview remains read-only by default. `bdiscord deploy --remote`/`--remote-file` fixtures never apply writes.
- **Preflight/CI/versioning:** production preflight requires Blood 0.0.30 and core/voice/production `0.18.0`; CI pins Blood 0.0.30 and uses consumer tag `v0.18.0-preview-ci`; package versions and `VERSION_TRIPLE` are `0.18.0`; `tools/package-public.ps1` defaults to `0.18.0-preview`.
- **Verification and corrected accounting:** Windows x86-64 offline under Blood 0.0.30: full 36-package check ok, 0 lint findings, **955/955 unique tests passed** (**933/933 pure/offline** + **22/22 strict native**; **23** new pure regression tests over the 932-test baseline, **0** removed), **87/87 benchmark availability**, CLI/showcase/scaffold/consumer/deploy fixtures, Opus/DAVE/FFmpeg consumers, production preflight **11/11 positive**, isolated 76-test standalone bot copy, archives and hygiene checks pass. Strict native tests ran in an isolated temporary copy with recovered, hash-verified official libdave 1.3.0 and libopus 1.6.1 plus FFmpeg 9.0.1 (providers not bundled). Historical `v0.17.0-preview` is **932 unique tests** (**910 pure/offline** + **22 strict native**; historical reports of 942 executions included 10 repeated `examples/music-bot-core` tests already in the main lane). No live Discord operation occurred under Blood 0.0.29 or Blood 0.0.30; historical live evidence and deferred M7-C Phase D / M7-D remain unchanged.

## Migrating to Blood 0.0.29 (v0.17.0-preview published, historical)

Blood 0.0.29 migration is verified for the published **v0.17.0-preview** pre-release
(released from branch `feat/voice-audio-0.17.0`)
(based on `develop/0.17.0` at `8ce1147`, cleanly merged with `origin/main` at `4f0edd6`). Local
rollback branch `rollback/develop-0.17.0-blood-0.0.28` preserves `8ce1147`. Core SDK, CLI,
showcase, core benchmark and optional voice/audio/music package versions are aligned to `0.17.0`.
Published `v0.16.0-preview` remains on Blood 0.0.26. No public tag, release or live Discord
operation occurred. Full assessment and verification: [MIGRATION-0.0.29.md](MIGRATION-0.0.29.md)
and [release-notes-0.17.0-preview.md](release-notes-0.17.0-preview.md).

- **Toolchain:** use verified official Blood 0.0.29 (Windows x86-64 SHA-256 `d171ec135ccffc0ef69a218c25bcb349578775ad614adc26799cbc832d1388bb`; Linux x86-64 SHA-256 `9b79537d6096747979ea1d63d92a14aacd4a041ab8e1b4c6e8e74329ab421083`). `blood rewrite` is unavailable on Windows; `UPGRADE.md` was reviewed manually.
- **Lockfile:** `blood pkg update` moves `html`, `http`, `schedule`, `tls`, `tls.io`, `verify` from `c3b7430d145e` (`v0.0.28`) to `e81cbcb1b714` (`v0.0.29`). Existing `source:` grants, explicit `tls.Tls` provider wiring and legacy `Ffi` sections remain compatible.
- **Pure voice file descriptors:** `apps/bdiscord-voice/audio_stream.blood` now stores owned `Option<std.os.Fd>` instead of raw `i32` descriptors, with linear cleanup on every open/read/seek/close/error path. No FFI/`std.os.Libc` was added to pure `bdiscord_voice`; consumers need no new dependency or capability.
- **Command schema comparison:** `apps/bdiscord/sync.blood` compares numeric option bounds semantically (`0` equals `0.0`), fixing false `schema_diff` collisions observed in private M7-C Phase D preview evidence; a real changed bound still collides. No live deployment was performed.
- **Logging test coverage:** added a `std.Log.Sim` regression verifying redacted credential fields, safe fields, level filtering and captured events for `LogRecord.emit()`/`Client.log_effectful`; existing logging APIs are unchanged.
- **Preflight/CI:** `examples/music-bot-production -- preflight` now requires Blood 0.0.29 (rejects 0.0.28/0.26). CI pins 0.0.29 Linux/Windows archives and checksums; hosted GitHub Actions remains blocked by the existing billing restriction.
- **Consumer local-snapshot testing:** local `file://` snapshot consumers with transitive local dependencies (voice/Opus/DAVE/FFmpeg) need `BLOOD_PKG_ALLOW_LOCAL=1` during package commands; this is a local testing convenience only.
- **Verification:** full 36-package check ok, 0 lint findings, main pure/offline lane **910/910** + explicit music-bot-core **10/10** + strict native **22/22** (historical reporting counted **942 executions**; later audit reconciled **932 unique tests** = **910 pure/offline** + **22 strict native** because 10 `music-bot-core` tests were repeated), **87** benchmarks preserved, workload/poll-budget `ok=true`, production **27 pure + 1 native**, voice **115/115**, music-bot **7/7**, fresh core/voice/Opus/DAVE/FFmpeg consumers and isolated 76-test bot pass. No live Discord operation occurred under Blood 0.0.29; historical M7-B (0.0.26) and M7-C Phase C (0.0.28) evidence and all private deployment artifacts are preserved; M7-C Phase D is paused and broader live checks remain UNVERIFIED.

## Migrating to Blood 0.0.28 (historical checkpoint, locally integrated into `develop/0.17.0`; unpublished)

Blood 0.0.28 was migrated on local branch `migration/blood-0.0.28` from `f0b8d80` and locally fast-forward integrated into `develop/0.17.0`; rollback branch `rollback/develop-0.17.0-blood-0.0.26` preserves `f0b8d80`. Published `v0.16.0-preview` remains on Blood 0.0.26. Full compatibility and provider assessment: [MIGRATION-0.0.28.md](MIGRATION-0.0.28.md).

- **Toolchain:** use the verified official Blood 0.0.28 release for Windows x86-64 (`blood-0.0.28-windows-x86_64.zip`, SHA-256 `096ab95093b94792736121437f43f5eed7a240d14030196c126db79dd1f6aa0b`); keep Blood 0.0.26 available for rollback to `f0b8d80`.
- **Dependencies/lockfile:** run `blood pkg update` / `blood pkg lock` with 0.0.28. Official `.Blood` packages (`html`, `http`, `schedule`, `tls`, `tls.io`, `verify`) move to commit `c3b7430d145e` (`v0.0.28`); `tls` becomes a direct dependency of `apps/bdiscord` and `apps/bdiscord-voice`, and CLI/examples that name `tls.Unaudited` directly.
- **Root grants:** every `Grant` in `package.blood`/`workspace.blood` requires `source:` (`.Blood` for first-party packages such as `http`/`tls`/`tls.io`/`schedule` or matching `.Git { url, path? }`). When a consumer adds a direct `tls` dependency, remove its old transitive `Grant { via: ["bdiscord", "http", "tls"], ... }`.
- **Explicit `tls.Tls` provider:** Blood 0.0.27/0.0.28 removed implicit TLS provider wiring, `http.ClientTls`, `tls.UnauditedStore`/`UnauditedFromStore`, `http.ClientTls.Native` and `http.Client.ReactorWithTls`. Provide `tls.Unaudited` (pure-Blood, unaudited, no extra native dependency) in the root `provide { ... }` for CLI/tests/examples, or opt into official `tls.awslc`/`crypto.awslc` with pinned static archives and `tls.awslc.Sys`/`crypto.awslc.Sys`. Do not introduce custom cryptography or disable certificate/hostname checks; `tls.Disabled` fails closed for plaintext-only use/tests.
- **Public entry points/layers gaining `needs { tls.Tls }`:** `bdiscord.Client.start`, `Client.start_controlled`, `exec_words`, live `Client.run*`/`run_controlled*`/`run_report*`/`run_effectful*`/`gateway_run` methods, `GatewayTransport.Live`, `VoiceTransport.Live`/`LiveLoopback`, and production `run_production_live_until`/`run_production_live_main`. Stub/fake-transport entry points remain unchanged. Consumer packages must thread `needs { tls.Tls }` through helpers that call these APIs and provide a `tls.Tls` layer at main/test root.
- **Preflight/launcher:** `examples/music-bot-production -- preflight` now requires Blood 0.0.28. The separate private M7-C-0028 owner launcher/config must point `M7_BLOOD_EXE` at the verified 0.0.28 binary for the integrated candidate; existing private M7-B/M7-C evidence and configs remain untouched outside the repository.
- **Verification (final integrated offline checkpoint after accepted Phase C smoke-test corrections):** main pure/offline lane 908/908 + explicit music-bot-core pure 10/10 (918 pure/offline) + strict native 22/22 (940 distinct executions), 87 benchmarks preserved, production 27 pure + 1 native, voice 115/115, music-bot 7/7, workload/poll-budget `ok=true`, corrected 1800 s production-config soak recorded (`ok=true`, 0 underruns; synthetic in-process), fresh consumers and 76-test bot pass, 0 lint findings. The accepted M7-C Phase C short encrypted playback smoke test passed under Blood 0.0.28 at `3709e5f` (audible confirmed, DAVE protocol 1, 938 equal frames, bounded clean shutdown; 17 temporary commands deployed, 14 pre-existing preserved); broader M7-C controls remain unauthorized. Focused diagnostics corrections fixed strict JSON serialization and added persistent lifetime/current-track counters. No push/tag/publication occurred.

## Migrating to v0.16.0-preview (published pre-release)

M7-A/M7-B is additive and source-compatible for 0.16.0 M6 and `v0.15.0-preview` applications. M7-B adds `CommandPolicy.defer_ephemeral` and `ComponentRoute.defer_ephemeral` with default `false`; `AckStrategy` keeps its original four variants. Blood 0.0.26 is required; `v0.16.0-preview` is published as a GitHub pre-release with annotated tag `v0.16.0-preview`.

- **REST path validation:** traversal/separator checks apply only to the path component; legitimate encoded query parameters (`...`, `%2F`, `%2E`, `%25`) are accepted again. Percent-encoded traversal/separators in the path component and `%00` everywhere remain rejected. Callers should not encode path separators or dot segments.
- **Command permissions / OAuth2:** per-command guild command-permission REST endpoints (`Rest.guild_command_permissions`, `Rest.command_permissions`, `Rest.edit_command_permissions`) remain available; PUT requires a caller-supplied Bearer token and documents `applications.commands.permissions.update`. OAuth2 authorization flows, token acquisition/refresh and local scope verification are not implemented; the batch edit endpoint is disabled by Discord and not implemented.
- **Standalone bot:** separate its own development branch integrates derived commands, typed options, read-only planning, collectors/confirmation/session, cache/typed events, top-level V2, offline inspect/doctor, automatic help and M7-B runtime dispatch/privacy fixes. Existing bot functionality is preserved; bot-owned tests are 76 (67 preserved + 6 M7-A + 3 M7-B).
- **Packaging/live readiness:** source/Windows archives and checksums were published with `v0.16.0-preview`; internal live-verification tooling and runbook are excluded from public archives. Focused live verification was executed and is summarized in [LIVE-VERIFICATION-0.16.0.md](LIVE-VERIFICATION-0.16.0.md).

## Migrating to 0.16.0 M6 (integrated into v0.16.0-preview)

M6 is additive and source-compatible for 0.16.0 M5.2 and `v0.15.0-preview` applications; existing public APIs, literals, handlers, deployment defaults and diagnostics remain unchanged. Blood 0.0.26 remains required.

- **Derived commands:** generated `from_context` now enforces declared choices, string length bounds and numeric bounds. Commands that previously accepted out-of-range/invalid values in offline simulation now receive `CommandError.validation`; Discord already enforced these schema constraints server-side. `CommandOptionRules` and `command_option_rules` are additive; `command_option_*_checked` helpers are additive. Module duplicate slash registration now fails at registration and marks the module invalid.
- **Logging/CLI:** `LogRecord` Show and `LogRecord.json` redact credential-like fields directly; `LogRecord.json` still preserves the existing allocation profile for `record.redacted().json()`. CLI response bodies use `redact_sensitive_text` (terminal sanitization plus credential redaction). Do not rely on direct `LogRecord` output containing raw credential-like fields.
- **REST paths:** percent-encoded traversal/separators (`%2e`, `%2f`, `%5c`, `%00`) are rejected. Callers should not encode path separators or dot segments.
- **Version:** package/CLI/showcase/benchmark versions are `0.16.0`; `v0.16.0-preview` is published as a GitHub pre-release. Earlier `v0.15.0-preview` remains on `0.15.0`.
- **Command permissions / OAuth2:** per-command guild application-command permission REST endpoints (`Rest.guild_command_permissions`, `Rest.command_permissions`, `Rest.edit_command_permissions`) are implemented; the PUT requires a caller-supplied Bearer token and documents `applications.commands.permissions.update` scope. OAuth2 authorization flows, token acquisition/refresh and local scope verification are not implemented; the batch edit-permissions endpoint is disabled by Discord.
- **Networking:** no transport replacement; existing `ClientFetch` and optional `Client.Reactor` + `HttpPoolMetrics.Reactor` remain valid. The networking assessment is retained in internal project records.
- **Platform:** Windows x86-64 offline verified; Linux/macOS remain unverified. See [PLATFORM-SUPPORT.md](PLATFORM-SUPPORT.md) and [THREAT-MODEL.md](THREAT-MODEL.md).

## Migrating to Blood 0.0.26 (integrated toolchain migration)

Blood 0.0.26 is required on `develop/0.16.0` after integrating `migration/blood-0.0.26` at `0345490`; the previous 0.0.25 baseline is preserved at `dee7c6a` / `baseline/blood-0.0.25`. See [MIGRATION-0.0.26.md](MIGRATION-0.0.26.md) for the full compatibility review and verification record.

- **Dependencies:** run `blood pkg update` and `blood pkg lock`; the lock moves `html`, `http`, `schedule`, `tls`, `tls.io` and `verify` to `5e39bf1df33b` (`v0.0.26`).
- **Package manifests:** 0.0.26 rejects undeclared package references. Packages that reference `http` directly must declare `Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }` and remove any conflicting `Grant { via: ["bdiscord", "http"], ... }`. The SDK, CLI and workspace examples already declare their direct deps; the separate standalone bot copy needed this manifest update.
- **Dependency entries are not roots:** dependency `entry` functions are no longer program roots. Consumer/bot packages run their own tests; dependency tests are covered by the SDK suite.
- **Pattern matching:** `{ CONST }` in struct/variant patterns now binds a local; write `{ CONST: CONST }` to match a constant or unit variant. The SDK audit found no reliance on the old shorthand.
- **Gateway cache:** partial `MESSAGE_UPDATE` payloads are shallow-merged into the cached message snapshot so omitted fields are preserved.
- **M5.2 command declarations:** `@derive(bdiscord.Command)` is opt-in and additive; existing `ApplicationCommandSpec`/`command_spec_typed`/`command`/`slash` APIs remain unchanged. See [M5.2-COMMAND-DECLARATIONS.md](M5.2-COMMAND-DECLARATIONS.md).
- **Unchanged limitations:** Gateway WebSocket compression remains unsupported; no Linux/live/authenticated verification was performed; `blood rewrite` is unavailable on Windows and migration rules were reviewed manually.

## Migrating to 0.16.0 M3.1 (development checkpoint)

0.16.0 M3.1 is additive for 0.16.0 M3 and `v0.15.0-preview` applications. Existing public APIs, literals, handlers, `SyncMode` and diagnostics remain source-compatible; new public struct fields have defaults. Blood 0.0.25 is required. **Status:** unpublished offline checkpoint on `develop/0.16.0`; no M4 work, authenticated Discord operations, publication or push was performed. The full endpoint status matrix is in [ENDPOINT-COVERAGE.md](ENDPOINT-COVERAGE.md).

- **Deployment safety:** empty bulk replacement and `bulk_replace` combined with pruning are rejected. Bulk overwrite enforces Discord's documented per-type limits (100 chat input, 15 user, 15 message, 1 global entry point; guild commands reject entry points), not an aggregate 100 limit. `CommandDeploymentReport` adds `planned_operations`, `attempted`, `confirmed`, `failed`, `ambiguous`, `unattempted`, `error` and `ok()`; `CommandDeploymentItem` adds `status`. HTTP failures and malformed success responses return a partial report with confirmed writes preserved; remote IDs are populated from create/update/bulk responses. Schema comparison normalizes default contexts/integration types and canonical choices/localizations to prevent repeated updates.
- **Typed declarations:** use `ApplicationCommandSpec.option`/`permission`/`localize_name`/`localize_description`/`edit`, `ApplicationCommandOption.required`/`autocomplete`/`choice`/`localize_name`/`localize_description`, `ApplicationCommandChoice.new`, `ApplicationCommand.to_spec`, `Client.command_spec`/`context_menu_spec`, `CommandModule.command_spec`/`context_menu_spec`, and `Client.plan_command_specs`/`deploy_command_specs` for direct typed-spec planning/deployment.
- **Bearer auth:** empty Bearer tokens report `missing bearer token`; scope constants `OAUTH_SCOPE_APPLICATIONS_COMMANDS_UPDATE` and `OAUTH_SCOPE_APPLICATIONS_COMMANDS_PERMISSIONS_UPDATE` document required scopes (not verified locally).
- **Components V2:** `MessageBuilder.panel` propagates `PanelBuilder.ephemeral`; follow-ups reflect effective ephemeral state. The Container counts toward the 40-component limit. Use `V2Builder` or `PanelBuilder.new_top_level` for top-level V2 without a Container, `PanelBuilder.section_texts` for 1–3 text displays, `CollapsibleBuilder.section_overflow`/`section_thumbnail_spec`, `RowBuilder.premium`/`button_emoji_only`, and `SelectMenuConfig` with the select config methods. Raw validation now rejects duplicate component `id`/`custom_id`, missing attachment references, modal `disabled`/duplicate control `custom_id`, duplicate `allowed_mentions.parse`, invalid flag bits, and malformed legacy poll/attachments/message_reference/embed shapes.
- **Corrected expectations:** Container counts toward 40 components; bulk replace responses return all commands; `attachment://` references require matching attachment metadata. Existing code that relied on the old off-by-one Container count or attachment-free raw payloads should update those payloads.
- **Tests/benchmarks:** all 689 M3 tests remain present; 7 M3.1 regressions bring the suite to 696. The 51 benchmarks are preserved. The standalone bot preserves 71 tests against the candidate. The independent consumer passed 7/7 against the M3.1 candidate. Both previously flaky multi-shard tests passed 50/50 normal and 50/50 under concurrent host load.

## Migrating to 0.16.0 M3 (development checkpoint)

0.16.0 M3 is additive for 0.16.0 M2 and `v0.15.0-preview` applications. Existing public APIs, literals, handlers, `SyncMode` and diagnostics remain source-compatible; new public struct fields have defaults. Blood 0.0.25 is required. **Status:** unpublished offline checkpoint on `develop/0.16.0`; no M4 work, authenticated Discord operations or publication was performed. The full endpoint status matrix is in [ENDPOINT-COVERAGE.md](ENDPOINT-COVERAGE.md).

- **Typed application commands:** use `ApplicationCommandSpec` (`new`, `from_slash`, `from_context_menu`, `parse`, `build`), `ApplicationCommandEdit`, `ApplicationCommand`, `ApplicationCommandOption`, `ApplicationCommandChoice`, `ApplicationCommandPermission` and `GuildApplicationCommandPermissions`. Command CRUD is available through `Rest.global_commands`, `guild_commands`, `global_command`, `guild_command`, `create_global_command`, `create_guild_command`, `edit_global_command`, `edit_guild_command`, `delete_global_command`, `delete_guild_command`, `bulk_overwrite_global_commands` and `bulk_overwrite_guild_commands`. `create_*` returns `CommandWriteResult` with `created` (HTTP 201) and `updated` (HTTP 200) because Discord POST is an upsert.
- **Command permissions and Bearer auth:** use `Rest.guild_command_permissions`, `Rest.command_permissions` and `Rest.edit_command_permissions`. Editing permissions requires a Bearer token: create the client with `Rest.new_bearer(token)` (or check `Rest.is_bearer(api)`). Bot-token clients are rejected locally before HTTP. The batch edit permissions endpoint is disabled by Discord and is not implemented.
- **Safe deployment:** `CommandDeploymentConfig` defaults to `CommandDeploymentMode.Plan` with `apply = false`. Use `Client.plan_commands` (always read-only) or `Client.deploy_commands` (requires `apply = true` and a non-plan mode). Pruning requires `prune = true` plus explicit `prune_names`; bulk replacement requires `bulk_replace = true` with `Replace` mode and `apply = true`. Updates PATCH by remote id, creates POST, explicit prunes DELETE by remote id, and bulk replace PUTs the local list. A planned create returning HTTP 200 is reported as a `concurrent_upsert` collision and stops further writes. Legacy `SyncMode`, `sync_guild*`, `sync_global*`, `plan_guild` and `plan_global` remain unchanged.
- **Interactions:** `Event` gained defaulted interaction metadata fields (`application_id`, `interaction_type`, `locale`, `guild_locale`, `context`, `authorizing_integration_owners`, `entitlements_data`, `attachment_size_limit`, `command_id`, `command_guild_id`, `resolved_data`) and accessors (`resolved`, `resolved_user`, `resolved_member`, `resolved_channel`, `resolved_role`, `resolved_message`, `resolved_attachment`, `authorizing_owner`, `entitlements`). Menu Action Item interactions (`component_type` 26) parse as `kind = "button"`.
- **Replies and modals:** use `suggestions_pairs`, `Reply.defer_ephemeral`, `Reply.defer_ephemeral_plan`, `Reply.modal`, `Reply.followup_builder`, `edit_original_builder`, `followup_panel`, `edit_original_panel`, `followup_embed`, `edit_original_embed`, `followup_row`, `edit_original_row`, `ModalBuilder.text_display` and `ModalBuilder.input_with_description`. Builder helpers return `Result<(), str>` and leave the reply unchanged on error.
- **Components V2:** use `MenuActionItem`, `OverflowMenuBuilder`, `MediaGalleryItem`, `ThumbnailSpec`, `CollapsibleBuilder`, `PanelBuilder.file`, `collapsible`, `section_overflow`, `section_thumbnail_spec`, `gallery_items`, `ephemeral` and `RowBuilder.overflow`. `MessageBuilder.row` rejects overflow rows because legacy messages cannot use Components V2. Raw payload validation is available through `message_data_valid`, `message_value_valid` and `components_valid`.
- **Not included:** batch edit command permissions (disabled by Discord), authenticated Discord operations, publication, billing changes, unrelated PR merges or upstream Blood changes. Bearer scope is not verified locally; concurrent command registration is not prevented; component validation is structural only.
- **Tests/benchmarks:** all 681 M2 tests remain present; 8 M3 tests bring the suite to 689. The 51 benchmarks are preserved. The standalone bot preserves 71 tests against the candidate. The independent consumer passed against the M3 candidate.

## Migrating to 0.16.0 M2 (development checkpoint)

0.16.0 M2 is additive for 0.16.0 M1 and `v0.15.0-preview` applications. Existing public APIs, literals, handlers and diagnostics remain source-compatible; new public struct fields have defaults. Blood 0.0.25 is required. **Status:** unpublished offline checkpoint on `develop/0.16.0`; no M3 work, authenticated Discord operations or publication was performed. The full endpoint status matrix is in [ENDPOINT-COVERAGE.md](ENDPOINT-COVERAGE.md).

- **Users and DMs:** use `Rest.current_user`, `Rest.user`, `Rest.modify_current_user`, `Rest.current_user_guilds`, `Rest.current_user_guild_member`, `Rest.leave_guild`, `Rest.create_dm`, `Rest.create_group_dm` and `Rest.current_user_connections`. `CurrentUserGuildsOptions` supports bounded pagination; `PartialGuild` and `Connection` are new models. Group-DM access tokens are credentials and are never shown; `User` Show redacts email.
- **Search:** use `Rest.search_guild_messages` with `GuildSearchOptions`; results are `GuildSearchResult` with nested message arrays, threads and members. A 202 indexing response is returned as `ApiError { kind: "indexing", status: 202 }` with `retry_ms` from `retry_after`. Existing `Guild.search_members` remains available.
- **Guild extras:** use `Rest.guild_with_counts`, `Guild.set_channel_positions`, `Rest.guild_role`, `Rest.guild_role_permissions`, `Rest.guild_member_permissions`, `Guild.role_member_counts`, `Rest.modify_current_member` and `Rest.add_guild_member`. `AddGuildMember` Show redacts `access_token`; `add_guild_member` returns `.None` for 204 already-member.
- **Voice:** use `Rest.voice_regions`, `Rest.guild_voice_regions`, `Rest.current_user_voice_state`, `Rest.user_voice_state`, `Rest.modify_current_user_voice_state` and `Rest.modify_user_voice_state`.
- **Modern pins and messages:** use `Rest.channel_pins_page` for `/channels/{id}/messages/pins` (ISO8601 `before`, limit 1–50), `Rest.pin_message_modern`/`Rest.unpin_message_modern` and `Message.pin_modern`/`unpin_modern`. Legacy `/pins` methods remain unchanged. `Rest.reaction_users_page_type` adds `type`; `Rest.send_message_typed`/`edit_message_typed` return `Message`; `MessageBuilder` adds `nonce`, `tts` and `enforce_nonce`.
- **Threads:** use `Channel.start_thread_options`, `Channel.start_thread_from_message_options`, `Channel.start_forum_thread_options`, `ThreadEdit.reason`, `Channel.active_threads_full`, `Thread.member_with_member` and `Thread.members_page_with_member`. Existing `start_thread`, `start_thread_from_message`, `start_forum_thread`, `active_threads`, `member` and `members_page` remain.
- **Webhooks:** typed helpers are `Rest.create_webhook_info` (`WebhookCreate`), `channel_webhooks_info`, `guild_webhooks_info`, `webhook_info`, `webhook_with_token`, `modify_webhook_info`, `modify_webhook_with_token`, `delete_webhook_reason`, `delete_webhook_with_token`, `Webhook.execute_message`, `edit_message_typed`, `get_message_typed`, `delete_message_typed`, `execute_slack` and `execute_github`. Token paths omit Authorization; Show redacts tokens.
- **Invites:** use `Rest.delete_invite_typed`, `invite_target_users`, `add_invite_target_user`, `remove_invite_target_user`, `update_invite_target_users`, `bulk_add_invite_target_users`, `bulk_remove_invite_target_users` and `invite_target_users_job_status`. `InviteOptions` adds `target_user_ids` and `role_ids`; `Invite` parses `roles` and partial guild fields.
- **Applications:** use `Rest.current_application`, `Rest.modify_current_application` (`ApplicationEdit`, `InstallParams`) and `Rest.application_activity_instance` (`ActivityInstance`, `ActivityLocation`).
- **Shared rate limits and retry safety:** typed shared helpers are `Rest.checked_shared`, `checked_reason_shared`, `checked_multipart_shared`, `checked_multipart_reason_shared`, `checked_json_shared` and `checked_json_reason_shared`. The REST layer retries only confirmed 429 responses; transport/5xx failures are never retried automatically.
- **Recorded correction:** future command deployment APIs must default to read-only planning; destructive pruning/replacement require explicit opt-in. `SyncMode` is unchanged and no command deployment API was added in M2.
- **Not included:** OAuth2 role connections, guild widget PNG, outgoing webhook events, Create Channel Invite `target_users_file` multipart, full application-command CRUD, authenticated live operations, publication, billing changes, unrelated PR merges or upstream Blood changes.
- **Tests/benchmarks:** all 664 M1 tests remain present; 13 M2 tests and 4 M2 follow-up tests bring the suite to 681. The 51 benchmarks are preserved. The standalone bot preserves 71 tests against the candidate. The independent consumer passed 6/6 tests.

## Migrating to 0.16.0 M1 (development checkpoint)

0.16.0 M1 is additive for `v0.15.0-preview` applications. Existing public APIs, literals, handlers and diagnostics remain source-compatible; new public struct fields have defaults. Blood 0.0.25 is required. **Status:** unpublished offline checkpoint on `develop/0.16.0`; no M2 work, authenticated Discord operations or publication was performed.

- **M0 compatibility guardrails:** commit `e3450d2` adds 6 compatibility regression tests (648 total) covering existing `ApiError` literals/helpers, `ClientConfig`/`Client` and handler signatures, model literals, diagnostics keys/redaction, module/check/middleware/plan/scheduler APIs and enum/lifecycle values. All 642 v0.15.0-preview baseline tests remain present.
- **Structured errors:** `ApiError` gained defaulted `message`, `errors: Vec<FieldError>` and `truncated`; existing `ApiError { kind: ... }` literals still compile. `Rest.checked`/`checked_reason` now populate these fields from `parse_api_error_body`/`api_error_from_reply`; the raw response body is never stored. Use `ApiError.is_auth()`, `is_permission()`, `is_conflict()`, `is_validation()`, `has_field_errors()`, `field_error(path)`, `code_name()` and `error_code_name(code)` for typed handling. `FieldError` exposes bounded `path`, `code` and `message`. Limits are `ERROR_BODY_MAX_BYTES` (65536), `ERROR_JSON_MAX_DEPTH` (16), `ERROR_MAX_DEPTH` (8), `ERROR_MAX_FIELDS` (64), `ERROR_MESSAGE_MAX_CHARS` (512), `ERROR_PATH_MAX_CHARS` (256) and `ERROR_CODE_MAX_CHARS` (64); `truncated` records when a limit or redaction truncation applied. Bot/Bearer/token/authorization/webhook credentials are redacted from messages and Show output; terminal control characters are sanitized. `Rest.checked_json` and `Rest.checked_json_reason` return `Result<std.json.Value, ApiError>` and turn a malformed success body into a bounded `parse` error without retaining the body.
- **Pagination:** generic `CursorPage<T: Discard>` was verified on Blood 0.0.25 and is available with `CursorPage.next(requested)`/`is_empty()`. Concrete page types are `MessagePage`, `ArchivedThreadsPage`, `JoinedPrivateArchivedThreadsPage`, `PinPage` and `AuditLogPage`. New page helpers cover existing endpoints only: `Rest.messages_page`, `Guild.members_page`, `Guild.bans_page`, `Rest.reaction_users_page`, `Rest.poll_voters_page`, `ScheduledEvent.users_page`, `Thread.members_page`, `Rest.entitlements_page`, `Rest.sku_subscriptions_page`, `Rest.audit_log_page`, `Channel.archived_threads_page` and `Channel.joined_private_archived_threads_page`. Pages reject malformed/oversized payloads, duplicate ids (`duplicate_item`), repeated or non-progressing cursors (`stalled_cursor`) and wrong-channel messages. Archived public/private threads use ISO8601 timestamp cursors; joined private archived threads use snowflake thread-id cursors. The legacy `Channel.archived_threads` method keeps its existing behaviour, including its legacy snowflake validation. `PinPage`/`parse_pin_page` and `MessagePin` are available for the paginated pins response shape, but the new pins endpoint is not added in M1.
- **Model expansion:** new models are `User`, `Application`, `MessagePin`, `WebhookInfo`, `ResolvedData`, `Activity`, `ClientStatus`, `RoleColors`, `RecurrenceRule` and `ThreadMetadata`. Additive defaulted fields were added to `Guild`, `Channel`, `Member`, `Role`, `Message`, `Thread`, `ThreadMember`, `Presence`, `Reaction`, `Poll`, `Invite`, `AuditLog`, `ScheduledEvent`, `GuildPreview` and `Attachment`; existing literals remain valid. `AuditLog.parse_strict` requires a valid entries list and valid related-object lists for pagination. `WebhookInfo` Show redacts its token; `ResolvedData` Show reports counts only.
- **Recorded correction:** future command deployment APIs must default to read-only planning; destructive pruning/replacement require explicit opt-in. `SyncMode` is unchanged to preserve exhaustive matches; the new `CommandSyncMode`/`CommandSyncConfig` design is deferred to a later milestone. No command deployment API was added in M1.
- **Not included:** M2 endpoints (users/DM/search/new pins/webhooks/invites), authenticated live operations, publication, billing changes, unrelated PR merges or upstream Blood changes.
- **Tests/benchmarks:** all 642 v0.15.0-preview baseline tests remain present; 6 M0 tests and 16 M1 tests bring the suite to 664. The 51 benchmarks are preserved. The standalone bot preserves 71 tests against the candidate. The independent consumer passed 5/5 tests.

## Migrating to 0.15.0-preview (M6)

0.15.0-preview is additive for 0.15.0 M5 and 0.14.0-preview applications. Existing public APIs keep their signatures and behaviour; new public struct fields have defaults. Blood 0.0.25 is required. **Status:** published pre-release with annotated tag `v0.15.0-preview` on the final merged tree. Focused live verification was completed in the authorized test category.

- **Version bump:** package versions are `0.15.0` (`bdiscord`, `bdiscord_bench`, `bdiscord_cli`, `hello`) and `VERSION_TRIPLE` is `0.15.0`. Update independent manifests from `v0.14.0-preview` to `v0.15.0-preview`, then run `blood pkg update bdiscord` and `blood pkg lock`.
- **Application permissions:** interaction `app_permissions` is now parsed into `Event.app_permissions` separately from `member.permissions`. Use `Event.app_has_permission(bit)`, `Check.app_permission_all(mask)` or `Check.app_permission_any(mask)` when a command needs the application's computed permissions in the interaction context; member permission checks are unchanged. `parse_permission_bits`, `app_permissions`, `default_member_permissions` and `has_app_permission` are available for direct parsing. Missing, malformed, negative and overflowing bitfields fail closed as 0; Administrator implies every application permission.
- **Credential redaction:** `LogRecord.redacted()` now also redacts field keys containing `passphrase`, `certificate`, `private`, `mnemonic`, `recovery`, `verifier`, `assertion`, and exact keys `pin`, `otp`, `totp`, `jwt`, `nonce`, `csrf`, `xsrf`, `seed` and `pkce`. Caller-provided `message` text remains unsanitized; keep secrets out of messages.
- **Private storage file permissions:** on POSIX, `Log.File`/`Log.AsyncFile` and `StateBackend.File`/`StateBackend.Journal` tighten created and existing state, journal, manifest, backup and log files to `0600`. A permission failure now fails closed (`permission failed`) instead of continuing with a world-readable file. Windows has no POSIX mode bits and the helpers are no-ops there. Use `PRIVATE_FILE_MODE`, `private_file_mode_supported()`, `secure_file_mode(fd)` and `secure_existing_file(path)` for custom storage.
- **Standalone bot composition:** the separate standalone bot project now composes `http.Client.Reactor` + `HttpPoolMetrics.Reactor`, `StateBackend.Journal`, `Log.AsyncFile` with a forked worker and shutdown/join, and `RateLimits.Shared` together in its live path. Its configuration adds `BOT_LOG_ASYNC_QUEUE_CAPACITY` (1..=65536, default 1024). The SDK remains general-purpose; no bot-specific APIs were added.
- **Sharding and coordination boundaries:** the supervisor accepts at most 64 shards; background scheduling and background workers run only on shard zero; reminders and scheduled tasks remain shard-zero-only. All coordination is single-process only: separate processes have independent IDENTIFY gates, rate-limit books, presence pacing and scheduler state, with no cross-process lock, leader election, shared IDENTIFY budget or exactly-once scheduled-job guarantee. Persistent scheduler state may duplicate jobs across processes; manual shard processes must coordinate IDENTIFY externally.
- **Async logging accounting:** `LogControl` gained default `attempted()`, `filtered()`, `enqueued()`, `in_flight()`, `rejected()` and `failed()` counters. `Log.AsyncFile` implements all of them; `Log.File`/`Log.Stdio` implement `attempted()`, `filtered()` and `failed()`. The async worker/drain now merge per-record deltas into shared counters instead of overwriting concurrent `emit` drops. General identity: `attempted == filtered + written + rejected + failed + queued + in_flight`; `dropped == rejected + failed`; `enqueued == written + failed + queued + in_flight`. `rejected` counts pre-enqueue drops (invalid config, oversized record, closed logger or full queue); `failed` counts post-enqueue write/rotation failures. Queue overload drops without blocking and without setting `last_error`.
- **Tests/benchmarks:** all 635 M5 tests remain present; 7 M6 tests bring the suite to 642. The 51 existing benchmarks are preserved. The standalone bot preserves 63 tests and adds 8 M6 tests (71 total).
- **Not included:** no authenticated live verification, publication, audited TLS/crypto, HTTP interaction signature verification, OAuth2 command permissions, voice/DAVE support, billing changes or unrelated Dependabot merges.

## Migrating to 0.15.0 M5 (development checkpoint)

0.15.0 M5 is additive for 0.15.0 M4 and 0.14.0-preview applications. Existing single-shard and manual-shard APIs keep their signatures and behaviour; new public struct fields have defaults. Blood 0.0.25 is required. **Status:** unpublished offline checkpoint on `develop/0.15.0`; no authenticated live testing or publication was performed.

- **Single-process shard supervision:** use `ShardSupervisorConfig` with `Client.run_shards_controlled_with_transport` (local rate limits) or `Client.run_shards_controlled_shared_with_transport` (caller-provided `RateLimits`, e.g. `RateLimits.Shared`) for pure runs, and `Client.run_shards_controlled_effectful_with_transport` / `Client.run_shards_controlled_effectful_jobs_with_transport` for effectful runs. Discovery reads `GET /gateway/bot` and validates the shard count against `max_shards` (1..=64), rejects explicit counts below Discord's recommendation and requires enough session starts. Shards share one `StartGate`, one `RateLimits` service, one `BackgroundScheduler` (only shard zero ticks it) and one `RunControl`; each shard keeps independent `GatewaySession` state and its own `RunReport`. `ShardSupervisorReport.diagnostics_json()` exposes per-shard and aggregate counters.
- **Shard client construction:** the default `ShardClientFactory.Config` layer builds each shard from `Client.to_config(bot)`. `ClientConfig` does not include routes, observers, collectors or scheduled tasks; provide a custom `ShardClientFactory` layer and use the `..._factory` supervisor variants when shards need them.
- **Bounded restarts and shutdown:** `max_restarts` (0..=10), `restart_backoff_ms` (0..=60000) and `stop_on_fatal` bound retries. Retries refresh discovery through the generation-checked gate; fatal closes and invalid configuration stop all shards cooperatively. RESUME consumes no IDENTIFY permit.
- **Presence updates:** set an initial presence with `ClientConfig.presence` (or `ShardSupervisorConfig.presence` for supervised shards). Runtime updates use `GatewayPresence.Queue` with `presence_queue_new`/`presence_queue_set` and `Client.run_report_controlled_effectful_with_transport_presence` or `Client.run_report_controlled_shared_with_transport_presence`. Presence is coalesced and paced at 5 per 20 seconds per connection and shares the 120/60s Gateway send window; heartbeats, IDENTIFY and RESUME are always sent immediately. Presence sends use a deadline capped before the next heartbeat and failures are counted as dropped. `RunReport.presence` reports sent/dropped/coalesced/critical counters.
- **Scheduler and logging:** background scheduling and background workers run only on shard zero; reminders and scheduled tasks remain shard-zero-only. Scheduler restore failure now fails the effectful run closed with `invalid` and `"background scheduler failed to start"` and joins all workers. `LogControl.queued()`/`capacity()` report the bounded `Log.AsyncFile` queue; queue saturation drops records without blocking heartbeat processing.
- **Cross-process limitation:** coordination is single-process only. Separate processes have independent IDENTIFY gates, rate-limit books, presence pacing and scheduler state; there is no cross-process lock, leader election, shared IDENTIFY budget or exactly-once scheduled-job guarantee. Persistent scheduler state may duplicate jobs across processes. Manual shard processes must coordinate IDENTIFY externally.
- **Tests/benchmarks:** all 617 M4 tests remain present; 18 M5 tests bring the suite to 635. The 51 existing benchmarks are preserved. The standalone bot keeps 63 tests.
- **Not included:** no authenticated live verification, publication, unrelated features or upstream compiler changes.

## Migrating to 0.15.0 M4 (development checkpoint)

0.15.0 M4 is additive for 0.15.0 M3 follow-up and 0.14.0-preview applications. Existing `Log.File`, `Log.Stdio`, `LogRecord.emit`, `Client.log_effectful` and pure logging APIs keep their signatures and behaviour; new public struct fields have defaults. Blood 0.0.25 is required. **Status:** unpublished offline checkpoint on `develop/0.15.0`; no live testing or publication was performed.

- **Bounded append logging:** `Log.File` now appends to the active file instead of rewriting it, validates an existing file once, tracks the active size and rotates at `max_bytes`. Existing configuration and `LogControl` calls remain valid.
- **Asynchronous file logger:** `Log.AsyncFile(config)` provides a bounded queue (`LogFileConfig.async_queue_capacity`, default 1024, max 65536) and a dedicated worker. Provide the layer, obtain the worker handle with `LogAsyncRuntime.worker_state()`, fork `Log.async_file_worker(state)` in the same scope, and call `LogControl.shutdown()` before joining the worker. `emit` never performs disk I/O; `flush()` and `shutdown()` are explicit barriers and must not be called from Gateway/acknowledgement paths. `LogControl.shutdown()` defaults to `true` for synchronous layers.
- **M3 follow-up included:** stale journal writers return `StateError { kind: "stale" }`; compaction writes `<path>.meta` (`state_manifest_path`); backup recovery fails closed with `kind: "incomplete"` when the backup plus journal cannot cover the manifest snapshot sequence. The background scheduler startup handshake is also included.
- **Tests/benchmarks:** all 610 M3 follow-up tests remain present; 7 M4 tests bring the suite to 617. The 49 existing benchmarks are preserved and 2 logging benchmarks are added (51 total). The standalone bot keeps 63 tests.
- **Not included:** no live verification, publication, unrelated features or upstream compiler changes.

## Migrating to 0.15.0 M3 (development checkpoint)

0.15.0 M3 is additive for 0.15.0 M2 and 0.14.0-preview applications. Existing `StateBackend` APIs and `StateBackend.File`/`Memory` behaviour are preserved; new public struct fields have defaults. Blood 0.0.25 is required. **Status:** unpublished offline checkpoint on `develop/0.15.0`; no authenticated live testing or publication was performed.

- **Opt-in journal:** use `StateBackend.Journal(config)` instead of `StateBackend.File(config)` to store a checksummed snapshot at `config.path` plus an append-only `<path>.journal`, periodic snapshots and retained backups. `StateBackendConfig` gained `journal_compact_records`, `journal_max_bytes`, `journal_backups` and `journal_sync` with defaults.
- **Migration from v0.14.0 JSON:** a version-1 JSON file at `config.path` is detected and migrated on hydrate after a backup is retained; the snapshot is upgraded to version 2 and the journal starts empty. A v1 snapshot with a non-empty journal fails closed.
- **Recovery and locking:** interrupted compaction, truncated trailing records, missing primary snapshots with retained backups and v1 migration are recovered. Complete corrupt records, checksum mismatches, sequence gaps and incompatible versions fail closed. Each hydrate/mutating operation takes an advisory exclusive lock via `std.sys.Fs.try_lock_path`; contention returns `StateError { kind: "locked" }`. The lock is per-operation and advisory, not a lifetime lock. With `journal_sync = true` (default), appends and snapshot/backup writes flush with `SyncMode.Stable`; with `journal_sync = false`, writes use atomic rename/append without `fsync` and are not power-loss durable.
- **Tests/benchmarks:** all 598 M2 baseline tests remain present; 1 additional M2 contention regression test and 9 M3 tests bring the suite to 608. The 46 existing benchmarks are preserved and 3 storage benchmarks are added (49 total). The standalone bot keeps 63 tests.
- **Not included:** no SQL backend, no cross-process lock beyond Blood's advisory lock, no authenticated live verification, no publication.

## Migrating to 0.15.0 M2 (development checkpoint)

0.15.0 M2 is additive for 0.15.0 M1 and 0.14.0-preview applications. Existing `RateLimits.wait`/`observe`, `Rest` APIs, pure handlers and effectful entry points keep working; new public struct fields have defaults. Blood 0.0.25 is required. **Status:** unpublished offline checkpoint on `develop/0.15.0`; no M3 work, authenticated live testing or publication was performed.

- **Atomic reservations:** `RateLimits` gained `reserve`, `complete`, `complete_ambiguous` and `cancel`; `RateBook` gained matching methods plus bounded `buckets`/`in_flight` state and a default 50 requests/second global pacing window. `rate_limit_acquire(method, path, deadline_ms)` waits outside the lock only while the required wait fits the deadline. Callers that send HTTP after a granted reservation must complete it with the confirmed reply, complete it as ambiguous on transport failure, or cancel it only before sending. Capacity is never refunded after a request may have been sent.
- **Header fields:** `RestReply` and `RateLimit` gained additive `limit` and `scope` fields (defaults `-1` and `""`) parsed from `X-RateLimit-Limit` and `X-RateLimit-Scope`. Existing struct literals remain valid.
- **Acknowledgement concurrency:** `RuntimeConfig.ack_workers` defaults to `1` and accepts `1..=4`. Higher values are opt-in and rely on the shared reservations; existing runs keep one acknowledgement worker.
- **Tests/benchmarks:** all 588 M1 tests remain present; 10 additive M2 tests bring the suite to 598. The 44 existing benchmarks are preserved and 2 reservation benchmarks are added (46 total). The standalone bot keeps 63 tests.
- **Not included:** no M3 work, no authenticated live verification, no publication.

## Migrating to 0.15.0 M1 (development checkpoint)

0.15.0 M1 is additive for 0.14.0-preview applications. Existing `ClientFetch` consumers, pure handlers, `Rest`, `ClientConfig`, `StateBackend` and effectful entry points keep working; new public struct fields have defaults. Blood 0.0.25 is required. **Status:** unpublished offline checkpoint on `develop/0.15.0`; no M2 work, authenticated live testing or publication was performed.

- **Acknowledgement metrics:** `AckLatencyMetrics`, `AckLatencyMetrics.json()`, `RunReport.ack_latency`, and the `ack_latency` object in `RunReport.diagnostics_json()`. Queue wait is measured from enqueue to acknowledgement-worker start; HTTP duration is the total single callback attempt; connection reuse is reported only when the HTTP transport exposes it.
- **Optional pool metrics:** `HttpPoolSnapshot`, `HttpPoolMetrics` with `HttpPoolMetrics.Noop` and `HttpPoolMetrics.Reactor`. Existing entry points use the no-op layer; `ClientFetch` consumers remain compatible. Provide `HttpPoolMetrics.Reactor` alongside `http.Client.Reactor` and use `Client.run_report_controlled_effectful_with_pool_metrics` to record dials/reuses.
- **Deadline-aware acknowledgements:** known rate-limit waits are honored only when they fit the remaining interaction deadline; the single HTTP attempt timeout is capped to the remaining budget; ambiguous transport failures and rejected callbacks are not retried; deferred acknowledgements use a claim gate to suppress duplicates. One acknowledgement worker remains the default.
- **Tests/benchmarks:** all 578 v0.14.0 baseline tests remain present; 10 additive M1 tests bring the suite to 588. The 44 benchmarks (35 original + 6 effectful + 3 scheduler) are preserved as source packages. The standalone bot keeps 63 tests.
- **Not included:** no M2 atomic rate-limit reservations, no higher acknowledgement concurrency by default, no live verification, no publication.

## Migrating to 0.14.0 (preview)

0.14.0-preview is additive for 0.13.2 applications. Existing pure handler APIs, `StateStore`, `Rest`, `ClientConfig` and `Client` calls keep working; new public struct fields have defaults. Blood 0.0.25 is required. **Status:** published as the `v0.14.0-preview` GitHub pre-release; focused offline and guided live verification completed on Windows x86-64. Linux and GitHub Actions remain unverified because the existing billing restriction is unresolved.

- **M1 safe command sync and typed context menus:** `SyncMode` (`Replace`, `CreateOnly`, `PlanOnly`), `CommandCollision`, `SyncReport`, `Client.sync_guild_mode`/`sync_global_mode`/`plan_guild`/`plan_global`; `ContextMenuContext`, `Client.context_menu_typed`, `CommandModule.context_menu_typed`/`context_menu_policy`; `RunReport.scope_filtered` and scope counters. `Replace` preserves existing sync behaviour; `CreateOnly` reports collisions without writing them and stops after a concurrent upsert; `PlanOnly` never writes.
- **M2 shared rate limits:** `RateLimits` service (`wait`, `observe`, `global_waiting`, `snapshot`, `adopt`), `RateLimitState` with separate bot/interaction/webhook books, `RateLimits.Local` and `RateLimits.Shared`, shared REST/sync/plan/run variants. Use `provide { RateLimits.Shared(state) }` around preflight and runtime to coordinate them without holding locks across HTTP.
- **M3 effectful logging:** `Log.File(LogFileConfig)` and `Log.Stdio(min_level)` implement `std.Log` plus `LogControl`; `LogRecord.emit()` and `Client.log_effectful(...)`. `Log.File` is synchronous and must not be called from Gateway heartbeat/acknowledgement paths. Caller-provided message text remains unsanitized; credential-like field keys are redacted.
- **M4 durable state:** `StateBackend` service (`hydrate`, `get`, `put`, `put_if_absent`, `take`, `increment`, `remove`, `prune`, `clear`, `len`, `bytes`, `flush`), `StateBackendConfig`, `StateBackend.Memory` and `StateBackend.File`. Call `hydrate(now_ms)` explicitly at startup; corrupt/incompatible/oversized files fail closed. The file backend is single-file, single-owner with no cross-process lock; no SQL backend.
- **M5 effectful handlers:** `AppHandlers` service router, `HandlerRuntime`/`HandlerRuntime.Live(token, config)`, `RuntimeConfig`, `RestOutcome`/`RestResult`, `AckStrategy`, `EffectMetrics` on `RunReport.effect`, and effectful run entry points including `*_with_transport` variants. Policy checks run before protected operations; deferred acknowledgements gate handler execution; ambiguous/partially successful REST outcomes keep cooldowns and are never retried automatically. `AckStrategy.Immediate` is for fast reply/modal handlers; `HandlerRuntime.Live` blocks mutating REST requests while an immediate handler runs before callback confirmation (`NotSent`/`ack_pending`). `StateBackend` writes and direct HTTP are not gated; use deferred acknowledgement for mutations.
- **M6 background jobs:** `BackgroundJobSpec`, `BackgroundJobInvocation`, `BackgroundJobOutcome`, `BackgroundJobResult`, `BackgroundJobInfo`, `BackgroundJobMetrics`, `BackgroundScheduler` (`Local`, `Persistent`, `Noop`) and `AppHandlers.job`. Jobs use dedicated bounded workers, coalesce missed intervals, enforce `max_runs`/deadlines, cancel cooperatively and never retry ambiguous/failed/timed-out outcomes automatically. Optional persistence is bounded and not exactly-once.
- **M7 effectful events and immediate guard:** `ClientConfig.effectful_events`/`Client.effectful_events` (default `false`) opt into routing non-interaction events to `AppHandlers.event` in effectful runs; `READY`/`RESUMED` are not dispatched. `HandlerRuntime` gained additive default ops `begin_immediate`/`end_immediate`/`immediate_active`; `HandlerRuntime.Live` blocks mutating REST methods during immediate handler execution with `NotSent`/`ack_pending`.
- **Standalone bot:** the separate standalone bot project migrated to 0.14.0-preview for durable guild config/runtime welcome, warnings/audit, moderation, tickets, conditional jobs, persistent logging and shared rate limits. It remains a separate repository and is not part of the SDK package.
- **Tests/benchmarks:** all 576 M6 tests remain present; 2 new M7 SDK tests bring the suite to 578. The 35 original + 6 effectful + 3 scheduler benchmarks (44 total) are preserved. The standalone bot keeps its 49 original tests and adds 14 M7 tests (63 total).
- **Not included:** no publication, merge, authenticated Discord operations, live verification, SQL backend, cross-process state lock or v0.15.0 work.

## Migrating to 0.13.2 (preview toolchain compatibility)

0.13.2-preview is a focused Blood 0.0.25 toolchain compatibility release on top of 0.13.1-preview. Existing calls keep working; there are no public API changes.

- Upgrade to Blood 0.0.25.
- Run `blood pkg update` in the workspace. `package.lock` updates six commits and two refs to the v0.0.25 release commit `427981f4d5a53da52eaa1f70b75170bd23c2de46`; all official package content hashes are unchanged.
- All 507 tests remain present and pass under Blood 0.0.25.
- Known function-pointer limitations remain: stored handlers cannot carry `needs`/`fails`, and function pointers are not `Portable`/`Shareable`.
- Focused live verification passed for 0.13.2-preview on Windows x86-64 with Blood 0.0.25: 5-minute Gateway stability, controlled RESUME and representative slash command, button, select menu and modal interactions. The 0.13.1-preview live verification record remains historical.

## Migrating to 0.13.1 (preview hotfix)

0.13.1 is a security and repository quality hotfix on top of 0.13.0-preview. Existing calls keep working; public API changes are additive. Blood 0.0.24 is required.

- `ComponentRoute` gained defaulted `guards`, `middleware` and `failure_handler` fields. `Client.mount` copies module guards, middleware and failure handlers onto parameterized component routes, preserving route-level guards and middleware after module-level ones; direct routes keep existing behavior.
- Autocomplete now evaluates the parent slash command's `Check`s and middleware.
- `Rest.request_multipart_reason` is new; `Rest.create_sticker` uses it to send `StickerCreate.reason` and rejects CR/LF/boundary injection in sticker multipart fields.
- `LogRecord.redacted()` redacts additional credential-like keys (`key`, `session`, `bearer`, `signature`, `webhook`, `oauth`, `passwd`, `pwd`, `auth` exact/underscore forms, `authentication`). Caller-provided `message` text remains unsanitized.
- `RestReply` keeps `std.Show` but redacts `body` and sanitizes the bucket; read `reply.body` explicitly when needed.
- `sanitize_terminal` strips C0/C1, bidi, zero-width/format and line-separator controls, and normalizes invalid UTF-8 while preserving printable Unicode; CLI output sanitizes API-derived text.
- `GatewayTransport.Live` removes closed connection slots and rejects untrusted gateway URLs; `Rest.perform` observes every rate-limit attempt; REST path validation rejects C0/C1 controls and webhook-token validation is stricter; `Rest.get_cached` skips `/webhooks/` and `/interactions/`; cleared `StateStore` rows are zeroed; `Client.collect` is capped at `MAX_COLLECTORS` (256).
- All 492 v0.13.0-preview tests remain present; 15 new security regression tests bring the suite to 507. No dependency changes.

## Migrating to 0.13.0 (preview candidate)

0.13.0 is additive for 0.12.1 applications. Existing calls keep working; new public struct fields have defaults. Blood 0.0.24 is required.

- **Configuration/lifecycle:** `ClientConfig` gained `token_env`, `application_id_env`, `guild_id_env`, `shutdown_grace_ms` and `log_level` with defaults. `Client` gained matching fields, `lifecycle_handler`, `log_handler`, `component_routes`, `module_hooks` and `task_scheduler` with defaults. `ClientConfig.check`, `Client.check`, `Client.try_new`, `RunControl`, `LifecycleEvent`, `Client.on_lifecycle`, `Client.run_controlled`, `Client.run_report_controlled` and `Client.start_controlled` are new. `Client.new`, `ClientConfig.validate` and `Client.start` remain source-compatible.
- **Typed contexts:** `CommandContext`, `EventContext`, `CommandOptions`, `CommandError`, `CommandErrorKind`, `StateStore`, `Client.on_event`, `Client.command_typed`, `Client.slash_typed` and `CommandModule.command_typed` are new. `CommandFailure` gained `error` with a default. Typed handlers receive `StateStore` explicitly because Blood 0.0.24 stored handlers cannot capture services.
- **Bounded state:** `StateStore` is fixed-size in-memory state: 32 entries, 32-byte keys, 128-byte values. It is not durable; keep durable persistence in the application.
- **Middleware/checks/modules:** `Check`, `Middleware`, `CommandPolicy`, `CommandModule.middleware`, `CommandModule.policy`, `CommandModule.on_load`, `CommandModule.on_unload`, `ModuleEvent`, `ModulePhase`, `ModuleHooks`, `CooldownKey` and `DispatchState.cooldown_remaining`/`reset_cooldown`/`clear_cooldowns` are new. `Route` gained `checks` and `middleware` with defaults.
- **Components:** `ComponentRoute`, `ComponentContext`, `CommandModule.component_route` and `Client.component_route` are new. Ownership, permission masks and checks are enforced server-side; custom-id parameters are routing data only.
- **Deferred work:** `DeferredPlan` and `Reply.defer_plan`/`defer_update_plan` are new. Blood 0.0.24 function pointers are not `Portable` across worker queues, so deferred work is a bounded declarative plan, not an arbitrary callback. The worker acknowledges first and applies the plan only after successful acknowledgement.
- **Scheduled tasks:** `TaskSpec`, `TaskScheduler`, `TaskTick`, `TaskMetrics`, `TaskInfo`, `Client.task`, `Client.cancel_task` and `Client.tasks` are new. Tasks are bounded declarative REST actions (32 tasks/client, 8 actions/task), ticked non-blockingly in the Gateway loop. Cancellation is cooperative; forced termination is not supported.
- **Logging/diagnostics:** `LogLevel`, `LogRecord`, `Logger`, `Client.on_log`, `Client.log`, `Client.describe`, `Diagnostics` and `Client.diagnostics` are new. `RunReport` gained `tasks`, `unfinished_jobs` and `unfinished_acks` with defaults; `diagnostics_json` adds `tasks` and unfinished counters while preserving existing keys. `LogRecord.redacted` redacts credential-like field keys; caller-provided `message` text is not automatically sanitized.
- **Dispatch locking:** `DispatchState` uses a bounded try-lock; contended dispatch returns a busy reply instead of deadlocking. Slow handlers should use `Reply.defer_plan`.
- **Tests/benchmarks:** 485 baseline tests from the M5–M6 checkpoint remain present; M7/M8 adds meaningful regression tests. Benchmarks are recorded in `docs/performance-baseline-0.13.0-m6.json` and `docs/PERFORMANCE.md`.
- **Not included:** no reference bot, no voice/DAVE, no OAuth2 command permissions, no HTTP interaction signature verification, no TLS/crypto audit, and no live soak verification without separate authorization.

## Migrating to 0.12.1 (preview hotfix)

0.12.1 is a focused Gateway reliability hotfix and is source-compatible with 0.12.0.

- `GatewayTransportError` gained `kind: GatewayTransportErrorKind = GatewayTransportErrorKind.Transport`. Existing `GatewayTransportError { detail: ... }` literals remain valid and default to `Transport`.
- New `GatewayTransportErrorKind` variants: `Timeout`, `Closed`, `Transport`, `Protocol`, `Fatal`. New helpers: `GatewayTransportError.is_timeout`, `is_closed`, `is_transport`, `is_protocol`, `is_fatal`.
- `GatewayTransport.Live.next_event` now reports ordinary read timeouts as `Timeout` with redacted detail `"gateway read timeout"`; the production loop continues without reconnecting. Write/connect timeouts remain `Transport`; cancelled connections are `Closed`; protocol failures are `Protocol`; fatal transport errors stop the loop.
- Fatal Gateway close codes remain `GatewayEvent.Closed` and are classified by `GatewaySession.on_close`.
- No other public API changes; all 435 v0.12.0 tests remain present and 6 Gateway regression tests were added.

## Migrating to 0.12.0 (preview)

0.12.0 is additive for 0.11.0 applications. Existing calls keep working; new struct fields have defaults and new REST functions are additive. Blood 0.0.24 is required.

- **Toolchain:** upgrade to Blood 0.0.24, re-run `blood pkg lock`, and rebuild. The dependency graph pins `http`, `schedule`, `tls`, `tls.io` and the test-only `verify` package at the v0.0.24 release commit. The library package now declares `test_deps: [Dep { name: "verify", source: .Blood }]`; consumers do not need to add it.
- **Gateway transport:** `GatewayTransport`, `GatewayEvent`, `GatewayTransportError` and `GatewayTransport.Live` are new. `Client.run_report` provides `GatewayTransport.Live` automatically. Custom callers of the internal loop do not need changes; tests can provide a deterministic `GatewayTransport` layer.
- **Diagnostics:** `RunReport.diagnostics_json()` is additive and emits structured counters/classifications without transcript or identifiers. Existing `RunReport` fields and literals are unchanged.
- **AutoModeration:** `AutoModerationRule`, `AutoModerationAction`, `AutoModerationTriggerMetadata`, `AutoModerationActionExecution`, `AutoModerationRuleBuilder`, `AutoModerationRuleEdit`, `AUTOMOD_*` constants and `Rest.automod_*` are new. `Event` gained `automod_rule()` and `automod_execution()`.
- **Advanced guild settings:** `WelcomeScreen`, `WelcomeScreenChannel`, `WelcomeScreenEdit`, `WidgetSettings`, `WidgetEdit`, `Widget`, `WidgetChannel`, `WidgetMember`, `VanityURL`, `GuildTemplate`, `GuildTemplateEdit`, `GuildOnboarding`, `OnboardingPrompt`, `OnboardingPromptOption`, `OnboardingEdit`, `Integration`, `IncidentsData`, `IncidentActionsEdit`, `widget_image_url` and the corresponding `Rest.*` functions are new.
- **Stage, soundboard and expressions:** `StageInstance`, `StageInstanceCreate`, `StageInstanceEdit`, `SoundboardSound`, `SoundboardSoundCreate`, `SoundboardSoundEdit`, `StickerPack` and the corresponding `Rest.*` functions are new. `ChannelEdit` gained `available_tags` with a default. `Event` gained `stage_instance()`, `soundboard_sound()`, `soundboard_sounds()`, `emojis()` and `stickers()`.
- **Monetization:** `Entitlement`, `EntitlementListOptions`, `EntitlementTestCreate`, `SKU`, `Subscription`, `SubscriptionListOptions`, `ENTITLEMENT_*`, `SKU_*`, `SUBSCRIPTION_*` constants and `Rest.entitlements`/`entitlement`/`consume_entitlement`/`create_test_entitlement`/`delete_test_entitlement`/`skus`/`sku_subscriptions`/`sku_subscription` are new. `Event` gained `entitlement()` and `subscription()`.
- **Event snapshots:** the six large new snapshot fields (`automod_rule_data`, `automod_execution_data`, `stage_instance_data`, `soundboard_sound_data`, `entitlement_data`, `subscription_data`) are raw JSON strings parsed lazily by the typed accessors, keeping `Event` small for dispatch. Existing event literals keep working because all new fields have defaults; use the accessors rather than reading those fields directly.
- **Messages and modals:** `MessageBuilder` gained `forward`, `forward_in_guild`, `sticker`, `shared_client_theme` and `keep_attachment_spoiler`; `FileUpload` gained `spoiler` and its Show output now reports metadata (`name`, `size`, `description`, `content_type`, `spoiler`) without uploaded bytes; `ModalBuilder` gained `file_upload`. Discord's File Upload `file_types` filters by file extension only and does not establish file-content safety; validate uploaded content server-side. `Message` gained `message_reference`, `message_snapshots`, `sticker_items`, `shared_client_theme`, `flags`, `kind`, `webhook_id`, `edited_timestamp`, `pinned` and `referenced_message` with defaults. `MessageReference`, `MessageSnapshot`, `StickerItem` and `SharedClientTheme` are new.
- **Channels:** `Rest.channel_member_permissions`, `Rest.channel_role_permissions`, `Rest.set_voice_status`, `Rest.follow_channel` (`FollowedChannel`), `Rest.add_group_recipient` and `Rest.remove_group_recipient` are new. `Rest.add_group_recipient` takes a `GroupDmRecipient` struct (`user`, `access_token`, `nick`) instead of four adjacent string arguments. `VOICE_CHANNEL_STATUS_UPDATE` is decoded into `Event.channel`/`guild`/`text`.
- **Packaging:** the library/CLI split and official `.Blood` dependency model are unchanged. Independent projects install with `blood pkg add github:ayoubboto/discord-blood@v0.12.0-preview --path apps/bdiscord`.

## Migrating to 0.11.0 (preview)

0.11.0 is additive. Existing 0.10 calls keep working; new struct fields have defaults and new REST functions are additive.

- **Permissions:** the full `PERM_*` constant set is available. `Channel.permissions_for` keeps its 0.10 overwrite behavior; use `Channel.effective_permissions` / `Channel.effective_permissions_in_thread` for implicit `VIEW_CHANNEL`, `SEND_MESSAGES`, voice `CONNECT`, timeout and thread rules. Unknown permission bits are preserved.
- **Audit reasons:** `Rest.request_reason` and `Rest.checked_reason` take `Option<str>` and send `X-Audit-Log-Reason` (URL-encoded, ≤512 characters). Existing `Rest.request`/`Rest.checked` are unchanged.
- **Management:** `GuildEdit`, `ChannelEdit`, `MemberEdit`, `RoleEdit`, `RolePosition`, `GuildPreview` and the new `Guild.*` / `Member.*` / `Role.*` / `Channel.*` methods are additive. `Guild`, `Channel`, `Member` and `Role` gained fields with defaults; exhaustive struct literals may need a rest pattern.
- **Moderation and audit logs:** `Ban`, `BanOptions`, `BulkBanResult`, `PruneOptions`, `PruneResult`, `AuditLog`, `AuditEntry`, `AuditChange` and `AuditOptions` are new. Raw `Rest.audit` remains available.
- **Scheduled events:** `ScheduledEvent`, `ScheduledEventBuilder`, `ScheduledEventEdit`, `ScheduledEventUser` and the `Guild.*event*` / `ScheduledEvent.*` methods are new. Recurrence rules are deferred.
- **Expanded events:** `Event` gained optional guild/channel/ban/scheduled-event/voice/presence/attachment snapshots with defaults. `event_from` now decodes more Gateway events. Existing event literals keep working.
- **Collectors:** `Collector` gained reaction fields (`message_id`, `emoji`, `include_remove`, `keys`) with defaults. `Collector.messages` and `Collector.reaction` are convenience constructors. Existing message/button/select/modal collectors are unchanged.
- **Attachments:** `Message` gained `attachments` with a default. `MessageBuilder` gained `files`, `attach`, `keep_attachment` and `keep_attachment_description`; `Rest.edit_message` and `Message.edit_builder` edit messages while preserving listed existing attachments. `Rest.send_message` and `build_multipart` support multiple files; `Webhook.execute`/`edit_message` automatically use multipart when files are attached. `Rest.upload` remains available. Upload limits now follow current Discord defaults: 20 MiB default per file (higher limits may apply for Nitro/boosted servers), 25 MiB per request, up to 10 files.
- **Additional coverage:** `Invite`, `Emoji`, `Sticker`, `ThreadMember`, `Rest.channel`, `Rest.message`, `Rest.messages`, pins, typing, crossposting and thread-member endpoints are additive. `ThreadEdit` gained optional `rate_limit_per_user` and `applied_tags`.
- **Packaging:** the library/CLI split and official `.Blood` dependency model from 0.10.0 are unchanged. Independent projects install with `blood pkg add github:ayoubboto/discord-blood@v0.11.0-preview --path apps/bdiscord`.

## Migrating to 0.10.0 (packaging)

The SDK library and the CLI entry point are now separate packages:

- `apps/bdiscord` is the library package (`bdiscord` namespace, no `entry`, no `ffi`). All 0.9 public SDK functions and types remain available.
- `apps/bdiscord-cli` is the CLI wrapper (`entry: "bdiscord_cli.main"`, `ffi: Ffi {}`). Build the executable with `blood build --dev apps/bdiscord-cli -o bdiscord`. The executable name and all CLI commands are unchanged.
- `bdiscord.main` moved to `bdiscord_cli.main`. `bdiscord.exec_words`, `bdiscord.parse_args`, `bdiscord.VERSION_TRIPLE`, `bdiscord.channel_type_word` and `bdiscord.showcase_embed_payload` remain in the library.
- `http` now resolves from Blood's official `.Blood` packages. `workspace.blood` lists `apps/*` and the `http -> schedule/tls/tls.io` grants; `package.lock` pins the dependency graph.
- The historical vendored `std/` and `pkg/` snapshot from Blood commit `6e78ffe` was moved out of the workspace build and later removed from the current source tree; its upstream notices and attribution remain preserved under `licenses/`. Blood 0.0.22 auto-detects a root `std/` directory and then rejects the official `.Blood` packages, so the snapshot cannot stay at the workspace root while using official packages.
- Independent projects install the library with `blood pkg add github:ayoubboto/discord-blood@v0.10.0-preview --path apps/bdiscord`; see [Installation](INSTALL.md). No `allow_ffi`, `ffi` declaration or `std.os.Libc` is needed in the consumer.

## Migrating to 0.10.0 (Milestone 2 additions)

Milestone 2 is additive. Existing `Client { ... }`, `Reply { ... }`, `Delivery { ... }`, `Route { ... }` and `CommandModule` usage keeps working because new fields have defaults.

- `ClientConfig`/`INTENT_*`/`Client.new` are optional; `ClientConfig.default()` requests only GUILDS. `ClientConfig.guild_bot()` includes the privileged MESSAGE_CONTENT intent (33281), so enable it in the Developer Portal for that application.
- `Reply` gained `followups`, `edit_original` and `delete_original`. The worker sends them after the callback for callback kinds 4/5/6/7; edit and delete cannot be combined, and more than 25 follow-ups is rejected. Interaction tokens remain internal to the worker.
- `MessageBuilder` defaults to `AllowedMentions.none()` (`{"parse":[]}`). Components V2 panels cannot be mixed with content, embeds or action rows.
- `SlashBuilder` gained user/channel/role/mentionable/number/signed-integer options, choices and `min_length`. Choices cannot be combined with autocomplete.
- `Client.register_global`/`sync_global` are additive; `sync_guild` keeps its existing behaviour.
- `CommandModule.on_failure` takes precedence over `Client.on_failure` for routes owned by that module.

## Migrating to 0.10.0 (Milestone 3 additions)

Milestone 3 is additive. Existing `Message`, `Channel`, `Event`, `Collector`, `PanelBuilder` and `SlashBuilder` usage keeps working because new fields have defaults.

- Context menu commands use `ContextMenuBuilder` and `Client.context_menu`/`CommandModule.context_menu`; `Client.commands()` now emits types 1, 2 and 3. `sync_guild`/`sync_global` compare `(type, name)` and metadata.
- `ModalBuilder` gained modern controls; raw modal replies are validated more strictly (option counts, lengths, min/max, required rules, colour defaults, 1–5 components). Existing valid text-input modals and `TextForm` keep working.
- `Collector` gained `origin_id` and `Collector.new`/`Client.collect`; `kind: "modal"` is new. Existing message/button/select collectors are unchanged.
- `PanelBuilder.build` keeps the 0.9 per-text limit behaviour; use `PanelBuilder.build_checked`, `reply`, `update` or `MessageBuilder.panel` to enforce the 4000-character aggregate text limit. `PanelBuilder` now also enforces 40 total components.
- `Rest.new("")` is accepted only for webhook token execution paths (`/webhooks/{id}/{token}...`); webhook management endpoints and all other requests still require a bot token.
- `Message` gained `poll` and `reactions`; `Channel` gained forum fields; `Event` gained `thread_data`/`poll_data` and typed accessors. Existing struct literals keep working because the new fields have defaults.
- Guild/member/role management and scheduled events are deferred to 0.11.0.

## Migrating to 0.9.0

Rebuild both apps using Blood 0.0.22. The new fields have defaults. Leave Reminder.owner unset and reserve the db:p: component namespace for the SDK. Use a retained DispatchState for pagers. Client.interaction_scope is opt-in and affects only inbound interaction handling. Keep probe_resume disabled for normal runs.

Discord text limits now count Unicode characters, not UTF-8 bytes: `Card.button`, `Card.select`, `Card.build`, `modal()`, the builders (including the 6,000-character embed aggregate), autocomplete choices, component route keys, command descriptions, message text, reminders and pagers accept multi-byte text up to Discord's character limits. Intentional byte budgets are unchanged: `Event.required_text` and `TextForm` field input, upload filenames, URLs and `truncate_chars` remain byte-based. Raw type 9 modal replies are now structurally validated before a cooldown is committed; malformed modals receive one private fallback. No public signature changed.

Gateway workers now reject requests during observed cooldowns within one run. Delivery is best effort. Retained Rest clients still manage their own books. See the [Studio guide](STUDIO.md) for limits, examples and the dedicated recovery check.

For local previews use `slash_dry_run(token, call)`. The standalone `slash_answer` can issue HTTP requests. When charting delivery totals, include queue-full edits and keep diagnostic counts separate from outcome totals.

`slash_answer(token, call)` keeps its 0.8.0 signature and standalone behaviour; Gateway workers use the shared run book internally. `RunReport` gained `delivery` (`DeliveryMetrics`, all counters default to 0) so existing report literals keep working. Pager button clicks (`db:p:`) never notify observers.

## Migrating to 0.8.0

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

## 0.4.0 to 0.6.0

Use Event.id for acknowledgement and Event.message_ref() for the source message. Expect None for slash commands without source messages. The example now requires --prefix for !quote. The default keeps privileged intents disabled. Re-register the example in a test guild to use /guide. See API.md for standalone shard processes and live testing.

## Migrating from 0.3.0 to 0.4.0 preview

### 0.4.0 maintenance pass (additive)

- `SlashBuilder` now rejects a required option after an optional one. Reorder options (required first) or `.build()` returns an error.
- New typed accessors `Event.guild_ref()`, `Event.channel_ref()`, `Event.message_ref()` (listeners.blood). Existing `Event.guild`, `Event.channel`, `Event.id` strings are unchanged.
- No existing function signature changed.


Keep a named REST instance with `let api = bdiscord.Rest.new(token)`. REST requests and writes now take a mutable receiver. Replace `client.register(api, app, guild)` with `client.register(mut api, app, guild)`. Update wrappers to accept mutable REST clients. Cached snapshots clear before writes even when a request fails. Gateway changes and writes from other instances require manual invalidation or TTL expiry.

Keep existing command and button handlers. Use `client.slash` for new typed commands. Register changed schemas again in a test guild, especially the CLI purge count and thread permissions. The CLI bulk overwrite replaces existing guild commands.

## Migrating from 0.2.0 to 0.3.0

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
