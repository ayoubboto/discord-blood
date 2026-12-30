# Proposed M7 live Discord verification plan (M7-A prepared; M7-B not executed)

> **Status:** M7-A offline live-verification preparation is complete. **M7-B has not been
> executed or authorized.** No live Discord connection, authenticated REST request, command
> deployment, voice/audio transmission, interaction delivery, account/billing/security-setting
> change, push, merge, tag or publication is part of M7-A. M7-B requires separate explicit owner
> authorization, a dedicated test application/server, explicitly configured test channels/tester
> allowlist, and separate authorization for any second participant. See the owner setup guide
> [M7B-OWNER-SETUP-GUIDE.md](M7B-OWNER-SETUP-GUIDE.md).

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
  guilds, billing/account/security-setting changes, external contributor PR execution, or any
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
8. **Baseline snapshot:** before changing anything, record existing guild commands, channels,
   roles, members and voice states to a local untracked baseline outside the repository. Record
   any resources created during the test by explicit ID in a local manifest; delete only IDs
   created by this run and absent from the baseline. The production deployment manifest records
   confirmed run-created command ids, updated pre-existing command ids and baseline identifiers;
   `cleanup-plan` is read-only and never deletes commands.

## Proposed execution sequence

### 1. Preflight (read-only, non-authenticated)

- Run `blood check`, `blood lint` and the offline verification suite for the candidate commit.
- Run the non-authenticated offline preflight:

  ```sh
  M7_BLOOD_EXE=<path-to-blood-0.0.26> \
  M7_EXPECTED_SDK_COMMIT=<candidate-commit> \
  blood run examples/music-bot-production -- preflight
  ```

  It verifies Blood 0.0.26 compatibility, SDK package versions (`bdiscord` 0.16.0,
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

  Compare the preview (`created`, `updated`, `unchanged`, `collisions`, `preserved`,
  `planned_operations`) with the baseline and confirm no unrelated command would be pruned or
  replaced. The preview performs only the read-only guild command GET.
- Only after explicit approval of the exact preview, apply conservatively to the dedicated guild
  with an untracked local manifest path outside the repository:

  ```sh
  DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
    blood run examples/music-bot-production -- deploy --apply --mode create-only \
      --manifest <untracked-local-manifest-path>
  ```

  `deploy --apply` requires explicit `--mode create-only` or `--mode update-only` and a manifest
  path/`MUSIC_BOT_COMMAND_MANIFEST`; `CreateOnly` never edits schema-different existing commands,
  and `UpdateOnly` never creates missing commands. Record created command IDs/names in the local
  manifest. Never bulk-replace or prune existing unrelated commands.
- Read-only cleanup preview (guild GET only; never deletes):

  ```sh
  DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
    blood run examples/music-bot-production -- cleanup-plan --manifest <untracked-local-manifest-path>
  ```

  The cleanup plan deletes only run-created command ids absent from the baseline and whose
  name/kind still match; all other commands are preserved. Baseline comparison is reported
  before/after the proposed cleanup.
- Start `examples/music-bot-production -- live` with `MUSIC_BOT_RUN_SECONDS` bounded for the
  session (for example 600–1800 seconds, never exceeding `MUSIC_BOT_MAX_SESSION_SECONDS`) and a
  small `MUSIC_BOT_PUMP_MS` (default 20 ms). Confirm startup logs contain no token/private
  identifiers and the runtime reports provider availability and self-user resolution success.
  The production live validator rejects missing safety configuration, non-synthetic catalog
  entries, privileged intents and out-of-bounds volume/session values before provider/Gateway
  initialization.

### 3. Join and voice/DAVE negotiation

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
  3. Transport encryption readiness is reported with a selected supported mode.
  4. Official libdave provider initializes successfully (`available=true`,
     `integrity_verified=true`, `library_loaded=true`) with no custom cryptography or plaintext
     fallback.
  5. DAVE protocol negotiation occurs (protocol version > 0 when negotiated by the server).
  6. Required DAVE readiness is reached (`dave_required=true`, `dave_ready=true` when DAVE is
     required) with negotiated `dave_protocol_version` and selected mode recorded.
  7. Encrypted media transmission is evidenced by official libdave media encryption counters
     advancing and media frames sent while all readiness prerequisites are true; no media may be
     transmitted while unready.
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
- Confirm bounded reconnect attempts, RESUME where supported, failed-RESUME fallback to full
  reconnect when applicable, no duplicate loops, no obsolete/false `PlaybackResumed` events,
  no unauthorized media while unready, and clean recovery or predictable terminal failure.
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
- Use the manifest-based cleanup design: run `cleanup-plan` read-only first, confirm only
  run-created command ids are planned for deletion and baseline comparison matches after the
  proposed cleanup. Then remove only temporary interaction commands/channels/resources recorded
  in the local manifest that were created by this run and are absent from the baseline. Preserve
  all pre-existing commands, channels, roles, members and voice states.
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
- Provider diagnostics: availability, integrity booleans, library/version, protocol version,
  active session counts before/after cleanup.
- Voice lifecycle phases and readiness booleans, reconnect/resume counters, bounded retry
  counts, media frame counts, error/timeout counters and final active session/UDP/WebSocket
  counts.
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

## Current M7-A status

M7-A offline preparation is complete: remaining M6.1 review items are reconciled, safe guild
command deployment/preview/cleanup planning, production live safety guards, non-authenticated
offline preflight, owner setup guide and deterministic offline regressions are implemented and
verified offline. **No part of this M7 plan has been executed live.** No authenticated Discord
operation, command deployment, live voice connection, real audio transmission/reception, user
audio, publication, push, merge, tag or external contributor PR execution occurred. M7-B awaits
separate explicit owner authorization.
