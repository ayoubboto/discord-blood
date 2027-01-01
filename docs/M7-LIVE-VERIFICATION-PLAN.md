# M7 live Discord verification plan (M7-A prepared; M7-B minimal live PASSED; M7-C Phase C smoke PASSED, broader controls prepared)

> **Status:** M7-A offline preparation and M7-B **minimal live verification are complete and
> passed** at commit `ac2734b`: on the owner's existing dedicated test resources, official
> libdave negotiated DAVE (`dave_required=true`, `dave_ready=true`, protocol 1), encrypted media
> frames were transmitted, the generated synthetic tone was confirmed **audible** by the owner,
> shutdown was bounded/clean with zero active resources, and two CreateOnly deployment manifests
> were cleaned with guarded cleanup restoring the 14 pre-existing commands. Details are recorded
> in [TESTING.md](TESTING.md) and [M7B-OWNER-SETUP-GUIDE.md](M7B-OWNER-SETUP-GUIDE.md).
>
> **Blood 0.0.30 release-candidate note:** the prepared `v0.18.0-preview` release candidate
> (Blood 0.0.30; not yet published or tagged) requires **Blood 0.0.30** and production preflight
> now checks 0.0.30; the published `v0.17.0-preview` remains on Blood 0.0.29. **No live Discord
> operation was performed under Blood 0.0.29 or Blood 0.0.30.** M7-C Phase D is paused; broader M7-C controls,
> reconnect/RESUME, second-participant/authorization, moderator/DJ, multi-guild and extended
> live playback remain UNVERIFIED and unauthorized. The private Phase B manifest, 17 deployed
> commands and 14 pre-existing commands were untouched.
>
> **Blood 0.0.28 note:** the M7-B live record above was produced under Blood 0.0.26. The Blood
> 0.0.28 candidate was locally integrated into `develop/0.17.0`; preflight required Blood 0.0.28
> and root providers include explicit `tls.Unaudited` (or optional `tls.awslc`). The Phase C
> short encrypted playback **smoke test passed under Blood 0.0.28** at `3709e5f` (audible
> confirmed, DAVE protocol 1, equal 938 frames played/encrypted/sent, bounded clean shutdown;
> 17 temporary commands deployed, 14 pre-existing preserved). Broader M7-C controls remain
> unauthorized.
>
> **M7-C broader controls are prepared but NOT executed or authorized.** M7-C is the broader
> **single-owner** live control session using the three longer quiet generated fixtures
> (30 s/40 s/25 s) and covering all 17 implemented slash commands and 7 panel buttons listed in
> [M7C-OWNER-TESTING-CHECKLIST.md](M7C-OWNER-TESTING-CHECKLIST.md). It requires separate explicit
> owner authorization; deployment/cleanup apply requires separate approval of the exact preview.
> The Phase C smoke test and its focused diagnostics/checklist corrections are complete locally;
> no cleanup of the 17 deployed commands has been performed.
> Second-participant, moderator/DJ role, reconnect/RESUME, multi-guild live and audio receive
> remain separate/unverified and are not part of the first M7-C session. No account/billing/
> security-setting change, push, merge, tag or publication is part of this work.

## Purpose

Validate the offline-verified voice/DAVE/audio/music behavior against a dedicated Discord test
environment without using personal, production, copyrighted or user-supplied audio. The goal is
to confirm real Gateway voice-state allocation, voice WebSocket/UDP negotiation, official libdave
MLS negotiation, generated-tone playback, controls, reconnect behavior and cleanup while keeping
credentials and private identifiers out of logs and evidence.

## Scope and non-goals

In scope (after approval):

- Dedicated test bot application and dedicated test guild/server with a dedicated voice channel
  and interaction channel/category created for this run.
- Bot join/leave, official libopus encode and official libdave MLS/media negotiation, generated
  synthetic tone playback, pause/resume/volume, queue and panel buttons, controlled reconnect and
  graceful shutdown.
- Optional second participant transitions only when a separately authorized test participant
  joins the same temporary voice channel and explicitly approves the test.

Out of scope:

- Production guilds, production credentials, personal audio, copyrighted media, user recordings,
  audio receive/recording, moderation of real members, public command registration in unrelated
  guilds, billing/account/security-setting changes, unrelated third-party code execution, or any
  release/publication step.
- Linux/macOS live verification and GitHub Actions unless separately authorized and available.

## Preconditions and authorization gates

1. **Owner approval:** explicit written approval of this plan, target dedicated application/guild
   IDs (stored outside the repository), time window and stop authority.
2. **Dedicated resources:** a test application owned by the project, a dedicated test guild/server,
   a temporary voice channel and a temporary interaction channel/category. Never use a production
   or shared community server.
3. **Least privilege:** invite the test bot with only the permissions needed for the planned
   checks: View Channels, Send Messages, Use Application Commands (and Connect/Speak in the
   temporary voice channel). Do not grant Administrator or broad moderation permissions. Keep
   privileged intents disabled unless the approved test explicitly requires one.
4. **Credential-safe configuration:** provide `DISCORD_BOT_TOKEN`, `DISCORD_APPLICATION_ID` and
   `DISCORD_GUILD_ID` only through the process environment or an untracked local secret file
   outside the repository. Never place tokens in source, command history, screenshots, logs,
   test fixtures, JSON artifacts or chat messages. Do not print environment values in
   diagnostics; record only presence booleans and sanitized status.
5. **Official providers:** install the official libopus 1.6.1 and libdave 1.3.0 libraries locally
   and verify their hashes before starting. Keep the paths in untracked local configuration or
   `BDISCORD_LIBOPUS_PATH`/`BDISCORD_LIBDAVE_PATH`; never commit binaries or private paths.
6. **Generated audio only:** use only the synthetic generated tone/catalog entries provided by
   `examples/music-bot-production` (or generated sine/triangle test audio). Do not use personal
   files, copyrighted music, voice recordings, user uploads or real member audio. The production
   live validator rejects any non-synthetic catalog entry.
7. **Explicit live safety configuration:** set `MUSIC_BOT_VOICE_CHANNEL_ID`,
   `MUSIC_BOT_INTERACTION_CHANNEL_ID` and `MUSIC_BOT_AUTHORIZED_USER_IDS` (comma-separated
   authorized tester snowflake ids, excluding the bot itself) to the dedicated test resources.
   The production live validator requires both channels to be valid and distinct and at least one
   authorized tester id; it requires handler intents to be exactly `GUILDS | GUILD_VOICE_STATES`
   (no privileged intents). `MUSIC_BOT_INITIAL_VOLUME_PERCENT` is bounded to 1..50 (default 25);
   `MUSIC_BOT_MAX_SESSION_SECONDS` is bounded to 1..3600 (default 1800) and
   `MUSIC_BOT_RUN_SECONDS` may not exceed it. Do not use personal audio or user recordings.
8. **Baseline snapshot and private manifest:** before changing anything, record existing guild
   commands, channels, roles, members and voice states to a local untracked baseline outside the
   repository. Use an absolute private manifest path outside the repository with an existing
   writable parent directory. The production deployment manifest (v2, v1 accepted) records
   confirmed run-created/updated command ids, baseline identifiers and captured pre-existing
   schemas, journal status/operations and cleanup state; `cleanup-plan` is read-only and never
   deletes commands. Any cleanup apply is separate, guarded and requires explicit confirmation of
   the exact preview deletion count; delete only IDs created by this run and absent from the
   baseline. Ambiguous/unowned/pre-existing commands are never automatically deleted, and
   `UpdateOnly` changes are not reverted by cleanup.

## Proposed execution sequence

### 1. Preflight (read-only, non-authenticated)

- Run `blood check`, `blood lint` and the offline verification suite for the candidate commit.
- Run the non-authenticated offline preflight:

  ```sh
  M7_BLOOD_EXE=<path-to-blood-0.0.28> \
  M7_EXPECTED_SDK_COMMIT=<candidate-commit> \
  blood run examples/music-bot-production -- preflight
  ```

  It verifies Blood 0.0.28 compatibility, SDK package versions (`bdiscord` 0.16.0,
  voice/production 0.17.0), the expected commit, `blood check examples/music-bot-production`,
  required configuration schema using synthetic fixtures only, generated synthetic audio,
  diagnostic redaction, emergency shutdown support, manifest format, and official libopus 1.6.1 /
  libdave 1.3.0 availability and integrity. It never reads `DISCORD_BOT_TOKEN` or other
  credentials and makes no network request. Fix any actionable failure before M7-B.
- Run the production example help/negative configuration checks (`examples/music-bot-production
  -- help`, missing-env and invalid-env startup failures) to confirm fail-closed startup before
  live execution.
- Confirm `DISCORD_BOT_TOKEN`, `DISCORD_APPLICATION_ID`, `DISCORD_GUILD_ID`,
  `MUSIC_BOT_VOICE_CHANNEL_ID`, `MUSIC_BOT_INTERACTION_CHANNEL_ID`,
  `MUSIC_BOT_AUTHORIZED_USER_IDS`, `BDISCORD_LIBOPUS_PATH` and `BDISCORD_LIBDAVE_PATH` are present
  without printing values. Confirm the target IDs match the approved dedicated test resources
  and are not production IDs.
- Confirm the official provider hashes and protocol version through the existing diagnostics;
  stop if unavailable or mismatched.
- Verify no other bot process is using the test token; record the planned process identity
  (executable path, start time) so cleanup stops only that process.

### 2. Initialize and register temporary interactions

- Use the production deployment mechanism built on existing SDK guild deployment infrastructure.
  It is always guild-scoped, rejects an empty/global guild, never exposes replace/bulk-replace or
  pruning, preserves unrelated commands, and requires explicit apply for any mutation.
- Preview (read-only; default create-only; optional `--mode update-only`):

  ```sh
  DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
    blood run examples/music-bot-production -- plan --mode create-only
  # or: -- deploy --preview --mode create-only
  ```

  Compare the preview table (`NAME`, `TYPE`, `ACTION`, `EXISTING_ID`, `COLLISION`,
  `PRESERVATION`, `CLEANUP`, `STATUS`, `RECOVERY`) or structured `--json` rows/counts with the
  baseline and confirm no unrelated command would be pruned or replaced. Preview output is
  private operational output and contains resource IDs; keep it private and separate from the
  sanitized diagnostics stream. The preview performs only the read-only guild command GET.
- Only after explicit approval of the exact preview, apply conservatively to the dedicated guild
  with an untracked absolute manifest path outside the repository (existing writable parent):

  ```sh
  DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
    blood run examples/music-bot-production -- deploy --apply --mode create-only \
      --manifest <untracked-local-manifest-path>
  ```

  `deploy --apply` requires explicit `--mode create-only` or `--mode update-only` and a manifest
  path/`MUSIC_BOT_COMMAND_MANIFEST`; `CreateOnly` never edits schema-different existing commands,
  and `UpdateOnly` never creates missing commands. The engine validates the private destination
  before mutation, captures the baseline and persists an initial journal before any write, then
  updates the journal durably/atomically per confirmed, failed or ambiguous result. Interrupted or
  ambiguous operations are reconciled on a later invocation; `ambiguous_present_unowned`/
  mismatch/collision states require manual review and are never auto-deleted. Definite 4xx
  failures are recorded failed; 5xx/transport/unparseable responses are ambiguous. Record created
  command IDs/names in the local manifest. `UpdateOnly` does not revert pre-existing commands on
  cleanup; baseline schemas are captured for separate explicit restoration. Never bulk-replace or
  prune existing unrelated commands.
- Read-only cleanup preview (guild GET only; never deletes):

  ```sh
  DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
    blood run examples/music-bot-production -- cleanup-plan --manifest <untracked-local-manifest-path> [--json]
  ```

  The cleanup plan deletes only run-created command ids absent from the baseline and whose
  name/kind still match; all other commands are preserved. Baseline comparison is reported
  before/after the proposed cleanup. Review all collisions, cleanup eligibility and recovery
  statuses before any apply.
- Guarded cleanup apply only after separate explicit approval of that exact preview count:

  ```sh
  DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
    blood run examples/music-bot-production -- cleanup-apply --apply \
      --manifest <untracked-local-manifest-path> --confirm-deletions <preview-count> [--json]
  ```

  Requires `--apply`, matching confirmation count, valid manifest matching configured
  application/guild, and confirmed run-created ownership absent from the baseline. Persists each
  confirmed deletion and `cleanup_deleted`/`cleanup_status`; failed/ambiguous deletes are not
  assumed deleted and remain for reconciliation. Re-run `cleanup-plan` after cleanup.
- Start `examples/music-bot-production -- live` with `MUSIC_BOT_RUN_SECONDS` bounded for the
  session (for example 600–1800 seconds, never exceeding `MUSIC_BOT_MAX_SESSION_SECONDS`) and a
  small `MUSIC_BOT_PUMP_MS` (default 20 ms). Confirm startup logs contain no token/private
  identifiers and the runtime reports provider availability and self-user resolution success.
  The production live validator rejects missing safety configuration, non-synthetic catalog
  entries, privileged intents and out-of-bounds volume/session values before provider/Gateway
  initialization.

### 3. Join and voice/DAVE negotiation

- **Minimal first live test:** before broader controls, use one dedicated application, one
  private server, one authorized tester, one temporary voice channel, one distinct interaction
  channel and one short quiet generated synthetic tone. Confirm `/join`, the encryption/provider
  readiness fields and media counters below, audible tone, graceful bounded shutdown and cleanup
  evidence. Only after this minimal check passes should broader controls/reconnect/multi-user
  checks be attempted; anything not observed remains `UNVERIFIED`.
- From the temporary interaction channel, invoke `/join` targeting the temporary voice channel
  (or join the channel first and omit the channel option).
- Confirm the bot joins the temporary voice channel, the voice WebSocket handshake reaches
  transport readiness, UDP discovery/Select Protocol succeeds, and official libdave negotiation
  reaches DAVE readiness when required by the server. Record sanitized diagnostics only
  (phase names, readiness booleans, selected mode, protocol version, active counts).
- **Explicit M7-B encryption/media acceptance gates:** all of the following must be observed
  and recorded as sanitized evidence for a passing encrypted-playback check; transport readiness
  alone is **not** proof of encrypted audio readiness:
  1. Voice Gateway connection reaches a ready phase for the configured test guild/channel.
  2. UDP IP discovery/Select Protocol succeeds against the voice server.
  3. Transport encryption readiness is reported with a selected supported mode
     (`transport_encryption_ready=true` and supported `selected_mode`).
  4. Official libdave provider initializes successfully (`dave_provider_available=true`,
     `dave_provider_integrity_verified=true`, `dave_provider_library_loaded=true`, with
     `dave_provider_max_protocol_version` recorded) and no custom cryptography or plaintext
     fallback is used.
  5. DAVE protocol negotiation occurs (protocol version > 0 when negotiated by the server).
  6. Required DAVE readiness is reached (`dave_required=true`, `dave_ready=true` when DAVE is
     required) with negotiated `dave_protocol_version` and selected mode recorded.
  7. Encrypted media transmission is evidenced by official libdave media counters
     (`media.frames_encrypted`/`frames_decrypted`) and media send counters
     (`media.frames_sent`/`bytes_sent`) advancing while all readiness prerequisites are true; no
     media may be transmitted while unready (`media.frames_blocked`/failures remain explained).
  8. Generated synthetic tone playback is confirmed audible by the authorized tester in the
     temporary voice channel (no audio capture/recording).
  9. Graceful shutdown and resource cleanup complete with bounded shutdown duration and final
     active sessions/UDP/WebSocket/player/context/DAVE sessions all zero (`cleanup_complete=true`).
  Preserve fail-closed behavior; do not introduce custom cryptography, plaintext fallbacks or
  encryption bypasses. If live evidence for any gate cannot be captured, classify that live check
  explicitly as **UNVERIFIED** rather than passing it from offline evidence or transport
  readiness alone. Offline provider/composition tests must never be classified as verified live
  Discord interoperability.
- Stop if the bot joins a non-approved channel, fails closed with unexpected provider errors,
  reports false readiness, transmits media while DAVE-required/not ready, or logs
  credentials/private identifiers.

### 4. Generated-tone playback and controls

- Before playback confirm the runtime starts at the conservative configured initial volume
  (`MUSIC_BOT_INITIAL_VOLUME_PERCENT`, default 25%, bounded 1–50%) and only generated synthetic
  catalog entries are available. The authorized tester allowlist must include the human tester
  id (never the bot id); the initial participant snapshot must be known and must contain only
  authorized testers in the configured voice channel. Playback is blocked when initial
  participant state is unknown or unauthorized.
- Invoke `/play query=demo` (or the configured generated-tone catalog entry) and confirm
  official libopus encoding, DAVE media encryption and media transport transmit frames while
  a separately authorized test participant in the same temporary voice channel confirms
  generated tone playback is audible.
- Invoke `/pause`, `/resume` and `/volume level=50` (then restore an appropriate level; do not
  exceed the configured conservative starting point without owner approval) and confirm state
  transitions, no false/duplicate `PlaybackResumed` events, and expected volume change. Confirm
  the player does not transmit while paused.
- **Unexpected participant protection:** if any participant not on
  `MUSIC_BOT_AUTHORIZED_USER_IDS` enters the configured test voice channel (or if the bot is
  observed in a non-configured voice channel, or the authorized tester leaves), the production
  runtime must immediately stop playback, leave the voice channel safely, and stop the live run
  (sticky `stop_reason` in safety diagnostics). Do not capture, record, store or process any
  user audio. Do not resume the run until the unexpected participant has left, the owner
  confirms, and the test is restarted from a fresh known initial participant state. Treat any
  unexpected-participant event as a stop condition for the run and record it sanitized.
- Queue additional generated tracks (`/play query=ambient`, `/play query=pulse`), inspect `/queue`
  pagination and `/nowplaying`, and exercise `/skip`, `/previous`, `/shuffle`, `/repeat` and
  `/seek` within bounds. Verify each response and state snapshot.
- Open `/panel` and exercise the Pause/Resume, Skip, Stop, Shuffle, Repeat, Previous and Refresh
  buttons. Confirm stale panel generations are rejected and refresh throttling behaves as
  documented. Confirm component custom IDs are never treated as authorization.
- Confirm requester/DJ/moderator authorization without granting broad permissions or changing
  real member roles unnecessarily: verify requester-owned track controls with the authorized
  requester, verify a non-requester non-moderator is denied destructive controls, and for
  moderator/DJ checks use only a temporary role or dedicated test permission assigned to a
  separately authorized test participant in the dedicated guild (no Administrator, no
  production members, no community roles). Record the temporary role/assignment ID in the local
  manifest, remove it during cleanup, and restore the baseline. If no separately authorized
  moderator/DJ participant or temporary role is approved, mark moderator/DJ live checks as
  **UNVERIFIED** rather than granting broader permissions.

### 5. Controlled reconnect

- Trigger a controlled voice disconnect/reconnect by a reversible, approved action (for example
  a brief local network interruption or an approved test-only voice-server action; never by
  modifying production settings or deleting unrelated channels).
- The production live pump treats `Reconnecting`/`Resuming`/`AwaitingResumed` as stale
  participant state: it marks safety state stale (clearing known presence and setting
  `stop_reason=participant_state_stale`), stops playback, leaves safely and ends the run. Confirm
  this fail-closed behavior, no unauthorized media while unready, and no obsolete/false
  `PlaybackResumed` events. Do not expect playback to continue across reconnect in this guarded
  example; after a reconnect stop, start a fresh run only with a new known initial participant
  snapshot and owner confirmation.
- If reconnection does not recover within the configured bounded timeout, stop playback, leave
  the voice channel and treat the check as failed rather than retrying indefinitely.

### 6. Optional multi-user transitions

- Only with a separately authorized test participant in the temporary voice channel:
  confirm client-connect/disconnect DAVE transition handling, pause/resume behavior and
  readiness restoration. Do not use real members, community users or production accounts.
- If a second participant is not explicitly authorized, skip this section and record it as not
  executed; do not claim multi-user live verification.

### 7. Graceful shutdown and cleanup

- Stop the live run cooperatively (bounded runtime expiry or approved signal) and confirm the
  pump task and `MusicRuntime.shutdown` complete, players are destroyed, voice sessions close,
  UDP/WebSocket handles are released and the process exits without forced termination.
- Use the guarded manifest cleanup design: run `cleanup-plan` read-only first and confirm only
  run-created command ids absent from the baseline and name/kind matching are planned for
  deletion and baseline comparison matches after the proposed cleanup. Only after separate
  explicit approval of that exact count, run `cleanup-apply --apply --manifest <path>
  --confirm-deletions <n>`; never delete ambiguous/unowned/pre-existing commands and do not
  assume failed/ambiguous deletes succeeded. Re-run `cleanup-plan` after apply. `UpdateOnly`
  changes are not reverted by cleanup; restore pre-existing schemas separately only if
  explicitly authorized. Then remove only temporary non-command resources recorded in the local
  manifest that were created by this run and are absent from the baseline. Preserve all
  pre-existing commands, channels, roles, members and voice states.
- Confirm the bot left the temporary voice channel, no bot-owned process remains, and the
  baseline matches post-cleanup state for everything not created by the run.
- If the process cannot stop gracefully, use the documented emergency fallback: verify PID +
  executable path + recorded start time/process identity (never PID alone), attempt one final
  cooperative signal first, and terminate only that verified process. See
  `examples/music-bot-production/README.md` (`Graceful and emergency shutdown`).
- Scan collected evidence and logs for token/credential/private-identifier hits; delete or
  sanitize any accidental capture before sharing. Publish only sanitized results with explicit
  limitations and no private IDs.

## Diagnostics and evidence to collect (sanitized only)

- Candidate commit/version, Blood toolchain version, Windows x86-64 environment note and exact
  commands run (with environment values redacted).
- Provider diagnostics: availability, integrity booleans, library/version, max/negotiated
  protocol version, allowlisted provider error category and active session counts
  before/after cleanup.
- Voice lifecycle phases and readiness booleans (`transport_encryption_ready`, `dave_required`,
  `dave_ready`, `selected_mode`), reconnect/resume counters, bounded retry counts, media counters
  (`media.frames_encrypted`, `frames_decrypted`, `encrypt_failures`, `frames_sent`,
  `frames_blocked`, `send_failures`, `bytes_sent`), single-source `native_logs_discarded`,
  error/timeout counters and final active session/UDP/WebSocket counts.
- Playback state transitions, queue/page snapshots, control outcomes, panel generation/stale
  rejection and throttle results, and generated-tone playback confirmation from the authorized
  participant (no audio capture).
- Safety diagnostics: `safety.participants_known`, authorized/unauthorized participant counts,
  blocked playback/denied interaction/join counters and sanitized `stop_reason` (static labels
  only; no ids or audio).
- Cleanup baseline comparison (`cleanup-plan` before/after and post-cleanup baseline match),
  process exit code/graceful-shutdown confirmation and credential hit count (must be zero).
- Explicit list of skipped checks (for example multi-user transitions if no authorized second
  participant) and any failed checks with sanitized error kinds only.

## Explicit stop conditions

Stop immediately and perform graceful cleanup if any of the following occurs:

- Any credential/token/private identifier appears in logs, screenshots, command output or
  evidence, or configuration does not match the approved dedicated application/guild.
- The bot targets a production/shared guild, a non-approved channel, a real member or an
  unauthorized participant, or attempts privileged intents/permissions outside the approval.
- Initial participant state is unknown, any unauthorized participant is present in the test
  voice channel, the bot is in a non-configured voice channel, the authorized tester leaves, or
  the runtime reports a safety `stop_reason` other than `none`. The runtime must stop playback
  and leave safely; do not resume until the owner confirms cleanup and a fresh known initial
  state.
- A non-synthetic audio catalog entry, out-of-bounds initial volume/session duration, missing
  dedicated channel/allowlist configuration or missing explicit deployment preview/apply
  authorization is detected.
- Provider hash verification fails, official libopus/libdave is unavailable or an unexpected
  native failure/crash occurs.
- Voice/DAVE negotiation fails closed unexpectedly, readiness is reported falsely, media is
  transmitted while unready, or an unauthorized media path is detected.
- Reconnect loops exceed bounded attempts, playback continues after terminal voice failure,
  obsolete/duplicate resume events occur repeatedly, or shutdown hangs beyond the bounded
  timeout.
- Any destructive command would prune/replace unrelated commands or modify/delete resources not
  created by this run, or a second participant is not separately authorized.
- Rate limits, account/security warnings, billing/credit issues or any request for
  account/billing/security-setting changes occur.

Cleanup after a stop condition must remove only resources created by this run, leave the
pre-existing baseline intact, stop only the recorded bot process identity and preserve sanitized
diagnostics for review.

## Current M7 status

- **M7-A (historical offline preparation):** complete at `b46b3b1` with journaled guild command
  deployment/guarded cleanup, production live safety guards, sanitized diagnostics, offline
  preflight and deterministic regressions (908 tests at that checkpoint). No live operation was
  performed in M7-A.
- **M7-B (minimal live verification):** complete and **PASSED** at `ac2734b` on existing
  dedicated test resources: DAVE handshake/ready, encrypted media transmission
  (`frames_played=250`, `frames_encrypted=250`, `frames_sent=250`, `bytes_sent=71613`), owner
  confirmed audible generated synthetic tone, bounded clean shutdown
  (`cleanup_complete=true`, `shutdown_bounded=true`, `shutdown_duration_ms=67`, zero active
  resources), safety counters clean (`authorized_present=1`, no blocked/denied events), two
  CreateOnly deployment/cleanup cycles completed with all 17 run-created commands removed and all
  14 pre-existing commands preserved. Live-discovered defects were fixed and re-verified offline;
  no push/merge/tag/publication occurred.
- **M6.1/M7-A/M7-B/M7-C offline reconciliation:** six M7-C review findings are fixed offline
  (IPv6 endpoint validation + destination-family UDP socket, full `u64` DAVE version validation,
  shared bounded 4-session/pump round-robin WebSocket polling with anchored production cadence and
  `max_frames_per_pump=4`, remembered protocol participants seeded across DAVE
  recreation/reconnect with authorization kept separate/fail-closed, portable manifest path test
  with Windows-only backslash coverage, and three longer quiet distinct catalog fixtures plus the
  single-owner M7-C checklist). Historical Blood 0.0.26 M7-C offline verification: **918** tests
  (**896** pure + **22** strict native), **87** benchmarks preserved, production **26/26**, voice
  **113/113**, music-bot example **7/7**, workload/poll-budget `ok=true` (fairness spread 0 ms,
  max delivery gap 21 ms, max drift 1 ms across 1/3/5/10/16/31 guilds), 0 lint findings.
  Final integrated Blood 0.0.28 offline verification after accepted Phase C smoke-test corrections:
  main pure/offline lane **908/908** + explicit `examples/music-bot-core` pure **10/10** (**918**
  pure/offline), strict native **22/22** (**940** distinct executions), 87 benchmarks preserved,
  production **27 pure + 1 native**, voice 115/115, music-bot 7/7, workload `ok=true`, corrected
  1800 s production-config soak recorded (`ok=true`, 0 underruns; synthetic in-process), fresh
  consumers and 76-test bot pass, 0 lint findings (see [MIGRATION-0.0.28.md](MIGRATION-0.0.28.md)
  and [TESTING.md](TESTING.md)). Phase C live smoke test passed under Blood 0.0.28 at `3709e5f`;
  broader M7-C controls remain unauthorized.
- **Blood 0.0.28 compiler migration (locally integrated fast-forward into `develop/0.17.0`;
  unpublished; rollback branch `rollback/develop-0.17.0-blood-0.0.26` preserves `f0b8d80`):**
  offline verification under verified Blood 0.0.28 after accepted Phase C corrections: main pure
  lane **908/908** + explicit music-bot-core pure **10/10** (**918** pure/offline), strict native
  **22/22** (**940** distinct), 87 benchmarks preserved, production **27 pure + 1 native**, voice
  115/115, music-bot 7/7, workload `ok=true`, fresh consumers and 76-test bot pass, 0 lint
  findings, corrected 1800 s production-config soak recorded (`ok=true`, 0 underruns; synthetic
  in-process); preflight requires Blood 0.0.28. Root providers use pure-Blood `tls.Unaudited`
  (optional official `tls.awslc` opt-in). Phase C short encrypted playback smoke test passed live
  under Blood 0.0.28 at `3709e5f`; broader controls remain unauthorized. See
  [MIGRATION-0.0.28.md](MIGRATION-0.0.28.md).
- **M7-C (broader single-owner controls):** prepared in
  [M7C-OWNER-TESTING-CHECKLIST.md](M7C-OWNER-TESTING-CHECKLIST.md) and **not executed or
  authorized**. It covers all 17 implemented slash commands and 7 panel buttons, with separate
  missing-functionality notes (no `/previous`/`/next` slash commands; `/skip` is next; Previous
  panel-only; ordering via `/move`/`/remove`; default cooldown 0 with no production env override;
  no explicit expired-interaction feature). Second-participant tests, moderator/DJ roles,
  reconnect/RESUME, multi-guild live operation, audio receive, Linux/macOS and GitHub Actions
  remain unverified/separate. No live operation, command deployment, publication, push, merge or
  tag occurred in this pass.
