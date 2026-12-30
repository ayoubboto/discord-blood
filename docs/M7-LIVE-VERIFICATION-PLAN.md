# Proposed M7 live Discord verification plan (not executed)

> **Status:** Proposal only. M6 performs offline verification only and stops before any live
> Discord connection, authenticated REST request, voice/audio transmission, interaction delivery,
> account/billing/security-setting change, push, merge, tag or publication. This plan is not
> authorization to run live operations; it requires explicit owner approval, a dedicated test
> application/server and separate authorization for any second participant.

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
   files, copyrighted music, voice recordings, user uploads or real member audio.
7. **Baseline snapshot:** before changing anything, record existing guild commands, channels,
   roles, members and voice states to a local untracked baseline outside the repository. Record
   any resources created during the test by explicit ID in a local manifest; delete only IDs
   created by this run and absent from the baseline.

## Proposed execution sequence

### 1. Preflight (read-only)

- Run `blood check`, `blood lint` and the offline verification suite for the candidate commit.
- Run the production example help/negative configuration checks (`examples/music-bot-production
  -- help`, missing-env and invalid-env startup failures) to confirm fail-closed startup before
  live execution.
- Confirm `DISCORD_BOT_TOKEN`, `DISCORD_APPLICATION_ID`, `DISCORD_GUILD_ID`, `BDISCORD_LIBOPUS_PATH`
  and `BDISCORD_LIBDAVE_PATH` are present without printing values. Confirm the target IDs match
  the approved dedicated test resources and are not production IDs.
- Confirm the official provider hashes and protocol version through the existing diagnostics;
  stop if unavailable or mismatched.
- Verify no other bot process is using the test token; record the planned process identity
  (executable path, start time) so cleanup stops only that process.

### 2. Initialize and register temporary interactions

- Start `examples/music-bot-production -- plan` in read-only mode against the dedicated guild to
  inspect planned command operations; compare with the baseline and do not prune unrelated
  commands.
- Only if the baseline has no conflicting commands (or after explicit approval), deploy the
  production example's commands to the dedicated guild. Record created command IDs/names in the
  local manifest. Never bulk-replace or prune existing unrelated commands.
- Start `examples/music-bot-production -- live` with `MUSIC_BOT_RUN_SECONDS` bounded for the
  session (for example 600–1800 seconds) and a small `MUSIC_BOT_PUMP_MS` (default 20 ms).
  Confirm startup logs contain no token/private identifiers and the runtime reports provider
  availability and self-user resolution success.

### 3. Join and voice/DAVE negotiation

- From the temporary interaction channel, invoke `/join` targeting the temporary voice channel
  (or join the channel first and omit the channel option).
- Confirm the bot joins the temporary voice channel, the voice WebSocket handshake reaches
  transport readiness, UDP discovery/Select Protocol succeeds, and official libdave negotiation
  reaches DAVE readiness when required by the server. Record sanitized diagnostics only
  (phase names, readiness booleans, selected mode, protocol version, active counts).
- **Explicit DAVE/encrypted-media acceptance gate:** transport readiness alone is **not** proof
  of encrypted audio readiness. For any scenario where Discord negotiates DAVE (protocol
  version > 0), the scenario passes only when sanitized diagnostics show `dave_required=true`,
  `dave_ready=true`, the negotiated `dave_protocol_version` and selected transport encryption
  mode, official libdave media encryption counters advance, and an authorized participant in the
  temporary channel confirms the generated tone is audible. Preserve official libdave
  integration and fail-closed behavior; do not use custom cryptography, plaintext fallbacks or
  encryption bypasses. If live evidence for DAVE negotiation or encrypted media cannot be
  captured, classify that live check explicitly as **UNVERIFIED** rather than passing it from
  transport readiness alone.
- Stop if the bot joins a non-approved channel, fails closed with unexpected provider errors,
  reports false readiness, transmits media while DAVE-required/not ready, or logs
  credentials/private identifiers.

### 4. Generated-tone playback and controls

- Invoke `/play query=demo` (or the configured generated-tone catalog entry) and confirm
  official libopus encoding, DAVE media encryption and media transport transmit frames while
  a separately authorized test participant in the same temporary voice channel confirms
  generated tone playback is audible.
- Invoke `/pause`, `/resume` and `/volume level=50` (then restore an appropriate level) and
  confirm state transitions, no false/duplicate `PlaybackResumed` events, and expected volume
  change. Confirm the player does not transmit while paused.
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
- Remove only temporary interaction commands/channels/resources recorded in the local manifest
  that were created by this run and are absent from the baseline. Preserve all pre-existing
  commands, channels, roles, members and voice states.
- Confirm the bot left the temporary voice channel, no bot-owned process remains, and the
  baseline matches post-cleanup state for everything not created by the run.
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
- Cleanup baseline comparison, process exit code/graceful-shutdown confirmation and credential
  hit count (must be zero).
- Explicit list of skipped checks (for example multi-user transitions if no authorized second
  participant) and any failed checks with sanitized error kinds only.

## Explicit stop conditions

Stop immediately and perform graceful cleanup if any of the following occurs:

- Any credential/token/private identifier appears in logs, screenshots, command output or
  evidence, or configuration does not match the approved dedicated application/guild.
- The bot targets a production/shared guild, a non-approved channel, a real member or an
  unauthorized participant, or attempts privileged intents/permissions outside the approval.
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

## Current M6 status

No part of this M7 plan has been executed. M6 performed only offline tests, fake/controlled
transports, localhost sockets for offline interoperability tests, generated synthetic audio and
real wall-clock offline soak/workload runs. No authenticated Discord operation, live voice
connection, real audio transmission/reception, user audio, publication, push, tag or external
contributor PR execution occurred.
