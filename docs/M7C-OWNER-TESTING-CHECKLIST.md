# M7-C Owner Testing Checklist (single-owner live control session - broader controls prepared)

> **Blood 0.0.30 release-candidate note:** the prepared `v0.18.0-preview` release candidate
> requires **Blood 0.0.30**, and preflight now checks 0.0.30; the published `v0.17.0-preview`
> remains on Blood 0.0.29 and the M7-C preparation record remains on Blood 0.0.28.
> **No live Discord operation was performed under Blood 0.0.29 or Blood 0.0.30**; M7-C Phase D is paused and
> broader controls remain NOT executed or authorized. This checklist was prepared against the
> Blood 0.0.28 candidate; any future separately authorized live session must use the verified
> 0.0.30 binary, updated preflight/expected commit and a fresh authorization without altering the
> preserved private manifest, 17 deployed commands, 14 pre-existing commands or prior evidence.
>
> **Status:** the short encrypted playback **Phase C smoke test passed under Blood 0.0.28** at
> candidate commit `3709e5fb2370eef178eced3b9cfcbdee32aaef7c`: Gateway/voice readiness, official
> libdave integrity/readiness with negotiated protocol 1, transport encryption
> `aead_aes256_gcm_rtpsize`, owner-confirmed audible synthetic Demo Tone, equal 938
> frames played/encrypted/sent, manual `/stop` + `/nowplaying`, clean bounded shutdown/cleanup
> and preserved 17-command deployment manifest. Broader M7-C functional controls remain
> **prepared but NOT executed or authorized** pending explicit owner authorization on the
> updated candidate.
>
> The M7-B minimal live record was executed at `ac2734b` under Blood 0.0.26 and remains
> historical Blood 0.0.26 evidence (official libdave DAVE ready/protocol 1, encrypted outbound
> generated-tone media owner-confirmed audible, clean shutdown/cleanup). The 14 pre-existing
> commands were restored after M7-B; the M7-C Phase B deployment created 17 temporary guild
> commands while preserving those 14 pre-existing commands. Do not delete or redeploy them
> without separate explicit authorization.
>
> M7-C broader controls use the integrated Blood 0.0.28 candidate. It is single-owner (one
> human tester), uses only the existing dedicated test application/server/voice
> channel/interaction channel, and requires separate explicit owner authorization plus separate
> authorization for any command apply or deletion. Keep this checklist's filled copy, IDs,
> credentials and raw logs outside the public repository. Never paste the bot token into chat,
> source, logs, screenshots or commits.

## What this session covers

- The short encrypted playback smoke test **S** passed under Blood 0.0.28 before these broader
  controls; use it as the readiness/audio baseline.
- All 17 implemented slash commands: `/join`, `/leave`, `/play`, `/pause`, `/resume`, `/skip`,
  `/stop`, `/queue`, `/nowplaying`, `/volume`, `/shuffle`, `/repeat`, `/remove`, `/move`,
  `/clear`, `/seek`, `/panel`.
- All 7 implemented panel buttons: **Pause/Resume** (same button contextually), **Skip**,
  **Stop**, **Shuffle**, **Repeat**, **Previous**, **Refresh**.
- Three default generated synthetic fixtures (quiet, distinct, longer than M7-B's 5 s tone):
  - `demo` - **Demo Tone**, 440 Hz, **30 s** (1,440,000 frames)
  - `ambient` - **Ambient Pad**, 330 Hz, **40 s** (1,920,000 frames)
  - `pulse` - **Pulse Loop**, 550 Hz, **25 s** (1,200,000 frames)
- Queue pagination/ordering, volume change within the controlled 50% ceiling, seek,
  pause/resume, repeat modes, shuffle, remove, move, clear confirmation, stop/skip, panel updates,
  throttled Refresh private feedback with original-panel preservation, and stale-panel rejection
  with original-panel preservation.

## Corrected behavior and limits to record honestly

- **Join/leave expectations:** `/join` succeeds only in the configured interaction channel by an
  authorized tester (not the bot ID) when the authorized tester is already present in the
  configured dedicated voice channel and initial participant state is known; the bot joins that
  configured channel and enters `AwaitingGateway`/handshake/`Ready`. If the bot already has an
  active voice session for the guild, `/join` is rejected fail-closed (`AlreadyInVoice` mapped
  to the music validation error) and does not create a second session, reset state or create a
  panel; use `/leave` before testing a fresh join. `/leave` stops playback, clears the player
  and leaves the voice channel, but the bot process stays online and does not clear the known
  safety snapshot; the owner remains responsible for being in the configured voice channel
  before any later `/join`.
- **Owner leaving during an active session:** if the authorized tester leaves the configured
  dedicated voice channel while the bot has an active session (playing or idle), the
  `VOICE_STATE_UPDATE` safety guard sets the sticky `stop_reason=no_authorized_participant`,
  stops playback, leaves the voice channel and ends the live run. Do not try to continue or
  `/join` again in that same run; a later attempt requires fresh explicit authorization, a fresh
  process/run, fresh owner-only presence in the configured channel and fresh private manifest/
  log/identity paths. In a fresh known snapshot where the owner is not in the configured voice
  channel, `/join` fails closed with `denied_joins` incremented, no voice join, no playback and
  no new panel.
- **Slash `/panel` vs deferred component/Refresh behavior:** slash `/panel` is a normal slash
  response. If `/panel` is invoked within the 2-second guild panel refresh throttle, it returns
  an **immediate private ephemeral slash response** (`Panel refresh is throttled; try again
  shortly.`) — not a deferred component acknowledgement and not a follow-up/edit/replacement of
  an existing panel; after >2 seconds `/panel` works again and returns a fresh panel response.
  The slash `/panel` throttle and panel **Refresh** button share the same per-guild refresh
  timer. By contrast, panel button interactions use a deferred component update
  acknowledgement; a normal panel action updates the panel message in place. A throttled panel
  **Refresh** click receives the deferred acknowledgement plus one **ephemeral private
  follow-up** (`Panel refresh is throttled; try again shortly.`); the original music panel
  message must remain intact and must not be replaced or destroyed by the throttled response. A
  stale-panel click is rejected with private failure feedback after its deferred acknowledgement
  while preserving the message. Duplicate interaction delivery is ignored and must not produce
  duplicate acknowledgements or duplicate panel updates.
- **Controlled test volume:** default initial volume is **30%**; valid configured initial
  percentages are **1-50%**. This dedicated controlled live-testing wrapper enforces a hard
  **50% maximum** for `/volume` and panel controls: any `/volume` request above 50% (for example
  `75%`) is rejected privately with `Volume is limited to 0-50% in this controlled test bot.`
  and does not change volume. There is no panel Volume button. The general-purpose SDK /
  `MusicRuntime` volume range remains 0-200% and is not changed by this testing restriction.
- **Actor permissions:** the single human tester needs permission to use the application
  commands in the configured interaction channel. `/clear` is destructive and requires the
  invoking member to hold `MANAGE_MESSAGES` in the dedicated test guild (`moderator_permission`,
  with confirmation required for `clear`). Use only an isolated temporary role limited to
  `MANAGE_MESSAGES` in the test guild if needed (assign/remove only during this authorized test),
  or record `/clear` as `UNVERIFIED` if the owner does not hold it; never grant Administrator or
  broad moderation permissions just to make a check pass. The bot's own permissions remain least
  privilege (View Channels, Send Messages, Use Application Commands, Connect, Speak; no
  Administrator; privileged intents OFF).
- There is **no `/previous` or `/next` slash command**. `/skip` is next; **Previous** exists only
  as a panel button.
- Queue ordering is changed with `/move` and `/remove`; there is no drag or `/swap` command.
- Default command cooldown is **0** and the production environment has no cooldown override.
- No explicit expired-interaction feature is implemented.
- No URL/catalog service fetching, external media download, audio receive/recording, video or
  screen share exists; the production catalog is synthetic-only.
- Second-participant tests (unauthorized entry, second authorized tester, requester/non-requester
  ownership, moderator/DJ role flows) are **separate later checks** requiring their own explicit
  authorization. Do not invite a second person during this single-owner session.
- Multi-guild testing, reconnect/RESUME live testing, Linux/macOS and GitHub Actions remain
  separate/unverified.
- **Fresh restart after safety stops:** on any safety stop/violation (`stop_reason` becomes
  sticky and non-`none`, for example `unauthorized_participant`, `no_authorized_participant`,
  `unexpected_voice_channel`, `participant_state_stale`), the run stops playback, leaves voice and
  ends. Do not try to continue controls in the same process/run. Verify shutdown/cleanup, inspect
  sanitized diagnostics, restore the baseline as needed, and only after a new explicit
  authorization start a **fresh process/run** with fresh participant confirmation (owner again
  the only human in the configured voice channel) and a fresh private manifest/diagnostic file.
  The sticky stop state is not cleared by `/leave` or `/join`.

## Separate second-participant / other later checks (not part of this session)

Keep these `UNVERIFIED` and record them as follow-up candidates requiring separate authorization
and setup; do not attempt them in the first single-owner M7-C session:

- Second **unauthorized** participant enters the configured voice channel -> production safety
  sets sticky stop reason, stops playback, leaves voice and ends the run.
- Second **authorized** tester joins (configured allowlist includes them) -> requester ownership
  checks: current requester can pause/resume/stop/skip/seek; non-requester is rejected for
  requester-owned track controls; delete/clear moderator permission behavior.
- Moderator and DJ-role behaviors: `destructive_requires_moderator` with `MANAGE_MESSAGES` and a
  temporary DJ role assignment/removal in the dedicated guild, only if separately authorized and
  without granting Administrator or broad moderation permissions.
- Voice reconnect/RESUME and session replacement; stale `participant_state_stale` fail-closed
  path; multi-guild operation; expired interaction behavior (not implemented separately).

## Preconditions (owner, before asking for M7-C authorization)

1. Existing dedicated test application, private test server, existing temporary voice channel and
   distinct interaction text channel are present and private. Do **not** create new resources.
   Preserve the existing private server/application/channel workflow and M7-B artifacts.
2. Bot permissions remain least privilege: View Channels, Send Messages, Use Application
   Commands, Connect, Speak; no Administrator. Privileged intents remain OFF. Required intents
   remain `GUILDS | GUILD_VOICE_STATES`. Confirm the human tester's actor permissions as above
   (`MANAGE_MESSAGES` only if testing `/clear` with confirmation; otherwise record it honestly).
3. Official libopus 1.6.1 and libdave 1.3.0 are installed in ignored vendor paths or configured by
   private environment variables; offline preflight verifies integrity with Blood 0.0.28.
4. Owner is the only human in the configured voice channel and is in that voice channel before
   `/join`. Confirm the interaction channel is the configured dedicated channel and the tester ID
   is the only configured authorized ID (never include the bot ID).
5. **Fresh private baseline** (commands/channels/roles/members/voice states) is recorded outside
   the repository before deployment; keep a **new** private manifest path for this session (do not
   overwrite the M7-B manifests). Baseline command inventory can be captured read-only by the
   deployment preview: confirm the preview reports all 17 command creates and zero collisions
   with unrelated pre-existing commands (the existing private server had 14 pre-existing
   commands; record the actual number). If any of the 17 names collides with an unrelated
   existing command or the preview differs, stop and report instead of applying.
6. Candidate checkout is clean at the authorized integrated Blood 0.0.28 commit; offline
   check/lint/tests pass. Run non-authenticated preflight with the candidate commit and the
   verified Blood 0.0.28 executable (`M7_BLOOD_EXE`).
7. Settings for this session are conservative and bounded, for example:
   `MUSIC_BOT_INITIAL_VOLUME_PERCENT=30` (1..50 allowed but controlled runtime changes are capped
   at 50%), `MUSIC_BOT_RUN_SECONDS=600` or less, `MUSIC_BOT_MAX_SESSION_SECONDS=600` (or larger
   only if authorized; 1..3600), `MUSIC_BOT_PUMP_MS=20`, `MUSIC_BOT_DIAGNOSTICS=json`,
   `MUSIC_BOT_DIAGNOSTICS_INTERVAL_MS=5000`.
8. **Private sanitized diagnostics capture:** keep credentials process-scoped only (never save
   in a template/file/chat). Redirect the live process stdout+stderr to a fresh private file
   outside the repository (for example `private-output\m7c-0028-live-diagnostics.log`) using the
   owner's kept-open PowerShell window or the private launcher; do not publish raw logs, IDs or
   paths. Record the process identity (see next item). Before sharing anything, inspect the log
   without printing secrets to verify no token/private identifier/personal path appears; retain
   only a sanitized summary in the final report.
9. **Verified process identity capture:** before starting live, record in a fresh private file:
   process name, executable path, PID and start time/UTC timestamp for the launched process (for
   example from `Get-CimInstance Win32_Process` filtered to the exact launched `blood.exe`/
   `music-bot-production` child, or launcher-recorded PID plus start time). For emergency stop,
   verify all recorded fields match before stopping; never terminate by PID alone. Record the
   graceful/forced stop result in the checklist copy.

## Exact offline and deployment/cleanup command shapes

Use placeholders locally; never commit real values. Preview/JSON output contains resource IDs and
is private operational output. Run from the repository root with the verified Blood 0.0.28
executable (or set `M7_BLOOD_EXE`).

```sh
# Non-authenticated preflight (no credentials read):
M7_BLOOD_EXE=<path-to-verified-blood-0.0.28> \
M7_EXPECTED_SDK_COMMIT=<authorized-integrated-commit> \
  blood run examples/music-bot-production -- preflight

# Fresh baseline + read-only deployment preview (GET only):
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
  blood run examples/music-bot-production -- plan --mode create-only

# Apply only after explicit authorization of the exact preview and fresh baseline record:
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
  blood run examples/music-bot-production -- deploy --apply --mode create-only \
    --manifest <fresh-private-manifest-outside-repo>

# Bounded live run in the owner's own kept-open window, diagnostics redirected privately:
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
MUSIC_BOT_VOICE_CHANNEL_ID=... MUSIC_BOT_INTERACTION_CHANNEL_ID=... \
MUSIC_BOT_AUTHORIZED_USER_IDS=... \
MUSIC_BOT_INITIAL_VOLUME_PERCENT=30 MUSIC_BOT_MAX_SESSION_SECONDS=600 MUSIC_BOT_RUN_SECONDS=600 \
MUSIC_BOT_PUMP_MS=20 MUSIC_BOT_DIAGNOSTICS=json MUSIC_BOT_DIAGNOSTICS_INTERVAL_MS=5000 \
  blood run examples/music-bot-production -- live 2>&1 | Tee-Object -FilePath <fresh-private-diagnostics-log>

# After the live run (or any stop), read-only cleanup preview first:
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
  blood run examples/music-bot-production -- cleanup-plan \
    --manifest <fresh-private-manifest-outside-repo>

# Only after separate explicit approval of the exact preview deletion count:
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
  blood run examples/music-bot-production -- cleanup-apply --apply \
    --manifest <fresh-private-manifest-outside-repo> \
    --confirm-deletions <preview-count>

# Final read-only verification: planned_deletions=0, baseline restored.
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
  blood run examples/music-bot-production -- cleanup-plan \
    --manifest <fresh-private-manifest-outside-repo>
```

Expected deployment safety: the fresh review shows **CreateOnly** will create only missing
commands (17 expected with a clean baseline), never prune/replace pre-existing commands, captures
the baseline first, and journals each operation. Cleanup deletes only confirmed run-created
commands absent from the baseline; the pre-existing command baseline must match again afterwards.
Do not reuse M7-B manifests, logs, or launcher defaults without fresh M7-C paths.

## Live session checklist

Mark each item `PASS`, `FAIL`, or `UNVERIFIED` and note the observed reply/diagnostics/audio.
Start the live run, wait for startup diagnostics showing provider availability, self-user
resolution, `GUILD_CREATE` participant snapshot, and ready voice state only after `/join`. Record
the process identity and fresh diagnostics log path privately before controls begin.

### S. Short encrypted playback smoke test (run FIRST under Blood 0.0.28)

| # | Action | Expected visible/audible result | Result |
| --- | --- | --- | --- |
| S1 | With owner already in the configured dedicated voice channel, invoke `/join` (no channel option) | Reply `Joined voice channel ... Voice handshake is in progress.`; diagnostics reach `connection_phase=ready`, `transport_ready=true`, `transport_encryption_ready=true`, `dave_required=true`, `dave_ready=true`, `dave_protocol_version=1`, `selected_mode` set, `failure_category=none` | PASS / FAIL / UNVERIFIED |
| S2 | Invoke `/play query=demo`; listen for a few seconds (do not wait for full 30 s) | Reply `Queued Demo Tone [t-1] (30000 ms).`; quiet 440 Hz tone is audibly heard; diagnostics `frames_played`, `frames_encrypted`, `frames_sent` advance and `playback_state=playing` | PASS / FAIL / UNVERIFIED |
| S3 | Invoke `/stop` | Reply `Stopped playback and cleared the queue.`; audio stops; bot remains in voice | PASS / FAIL / UNVERIFIED |
| S4 | Invoke `/nowplaying` | Reply `Nothing is playing.` | PASS / FAIL / UNVERIFIED |

If any smoke-test item fails, stop and record `FAIL`/`UNVERIFIED`; do not broaden to full controls
until the issue is investigated (separate authorization needed for a new run).

### A. Startup and voice join/leave expectations

| # | Action | Expected visible/audible result | Result |
| --- | --- | --- | --- |
| A1 | With the bot already connected in the configured channel (for example immediately after S), invoke `/join` with no option or `channel` pointing to the same configured channel | Fail-closed rejection (record the actual sanitized already-in-voice/validation reply); no duplicate voice session, state reset or new panel; existing session/panel remains unchanged | PASS / FAIL / UNVERIFIED |
| A1b | With no active voice session (fresh run or after `/leave`), owner present in the configured dedicated voice channel; invoke `/join` | Reply `Joined voice channel ... Voice handshake is in progress.`; bot joins configured channel; diagnostics readiness/DAVE as in S1 | PASS / FAIL / UNVERIFIED |
| A2 | While the bot has an active session (playing or idle), have the owner leave the configured dedicated voice channel | Sticky safety `stop_reason=no_authorized_participant`; playback stops, bot leaves voice, live run ends; no continuation or rejoin in the same run; final diagnostics report the stop reason and cleanup; retry requires fresh explicit authorization/process/run | PASS / FAIL / UNVERIFIED |
| A2b | In a fresh run with known participant state where owner is not in the configured voice channel (or invoke `/join` for a different channel), attempt `/join` | Fail-closed guard rejection; `denied_joins` increments; bot does not join; no playback starts and no new panel is created | PASS / FAIL / UNVERIFIED |
| A3 | `/nowplaying` before any track (or after `/stop`/`/leave`) | Reply `Nothing is playing.` | PASS / FAIL / UNVERIFIED |
| A4 | After a normal `/leave` (with owner still/again present in the configured channel) invoke `/join` again; do not use this after an A2 sticky safety stop | Bot joins cleanly; no stale participant authorization; diagnostics ready/DAVE as in S1; after an A2 safety stop a fresh authorized process/run is required instead | PASS / FAIL / UNVERIFIED |

### B. Playback, fixtures and controlled volume/seek/pause/resume

| # | Action | Expected visible/audible result | Result |
| --- | --- | --- | --- |
| B1 | `/play query=demo` | Reply queued `Demo Tone [t-1] (30000 ms).`; audible 440 Hz quiet tone; diagnostics `frames_played`, `frames_encrypted`, `frames_sent` advance; `playback_state=playing` then `completed` if left to finish | PASS / FAIL / UNVERIFIED |
| B2 | `/nowplaying` while playing | Shows `Demo Tone`, state `playing`, position advancing within 0:00-0:30, duration 0:30, volume (30% initial), repeat, queue count, requester | PASS / FAIL / UNVERIFIED |
| B3 | `/volume level=40`, then `/volume level=10`, then `/volume level=30` | Each reply `Volume set to ...%`; audible loudness changes accordingly; diagnostics/nowplaying report matching volume <=50% | PASS / FAIL / UNVERIFIED |
| B3a | `/volume level=75` (above controlled ceiling) | Fail-closed private rejection `Volume is limited to 0-50% in this controlled test bot.`; volume stays at its previous value <=50%; no audible loudness jump | PASS / FAIL / UNVERIFIED |
| B4 | `/pause`, observe silence, then `/resume` | Replies `Paused playback.` / `Resumed playback.`; tone stops and resumes from the paused position, not restarted | PASS / FAIL / UNVERIFIED |
| B5 | `/seek seconds=10` while playing | Reply `Seeked to 10 seconds.`; nowplaying jumps to about 0:10; audio remains audible from there | PASS / FAIL / UNVERIFIED |
| B6 | `/queue` with current track only | Queue output reports the current `Demo Tone [t-1]` and total count; no stale entries | PASS / FAIL / UNVERIFIED |

### C. Queue controls, pagination, shuffle, repeat

| # | Action | Expected visible/audible result | Result |
| --- | --- | --- | --- |
| C1 | `/play query=ambient` then `/play query=pulse` while `demo` plays | Replies queue `Ambient Pad [t-2] (40000 ms).` and `Pulse Loop [t-3] (25000 ms).`; audio continues uninterrupted | PASS / FAIL / UNVERIFIED |
| C2 | `/queue page=1 limit=1`, then `/queue page=2 limit=1`, `/queue page=3 limit=1` | Page 1 lists `t-1` with `Next page: /queue page 2`; page 2 lists `t-2`; page 3 lists `t-3`; pagination is one-based and bounded (limit 1..25) | PASS / FAIL / UNVERIFIED |
| C3 | `/move from=1 to=2` (upcoming positions) | Reply `Moved upcoming track 1 to 2.`; re-running `/queue` shows `t-3` before `t-2` | PASS / FAIL / UNVERIFIED |
| C4 | `/remove id=t-2` (or whichever stable id is now upcoming) | Reply `Removed [t-2] Ambient Pad.`; removed track disappears from `/queue`; current playback continues | PASS / FAIL / UNVERIFIED |
| C5 | `/shuffle` with at least two upcoming tracks | Reply `Shuffled the upcoming queue.`; upcoming order changes or remains a valid permutation; no duplicate/lost tracks | PASS / FAIL / UNVERIFIED |
| C6 | `/repeat mode=one`, `/repeat mode=all`, `/repeat`, `/repeat mode=off` | Every reply reports the resulting mode (`Repeat mode set to one/all/off.`; omitted mode cycles); `/nowplaying` reflects repeat mode. Optionally seek near end (for example `/seek seconds=28` on 30 s `demo`) to observe modest auto-end/repeat behavior without waiting long | PASS / FAIL / UNVERIFIED |
| C7 | Queue `ambient` and seek near the end of `demo` (e.g. 27 s) while `repeat=off` | At track end playback advances to the next queued track audibly/visibly (`Ambient Pad`); no gap/error beyond normal track switch | PASS / FAIL / UNVERIFIED |

### D. Skip, stop, clear confirmation, leave

| # | Action | Expected visible/audible result | Result |
| --- | --- | --- | --- |
| D1 | `/skip` while a next track is queued | Reply `Skipped to <next title> [id].`; audible/visible transition to next track | PASS / FAIL / UNVERIFIED |
| D2 | `/stop` while playing/queued | Reply `Stopped playback and cleared the queue.`; audio stops; `/queue` and `/nowplaying` show empty/nothing; bot remains in voice | PASS / FAIL / UNVERIFIED |
| D3 | `/play query=demo`, `/play query=ambient`, then `/clear` without `confirm=true` | With actor `MANAGE_MESSAGES`: rejected/confirmation required and does not clear playback; without actor `MANAGE_MESSAGES`: permission rejection (record actual actor permission setup; do not grant Administrator/broad permissions) | PASS / FAIL / UNVERIFIED |
| D4 | `/clear confirm=true` (only if actor has `MANAGE_MESSAGES`, otherwise record permission-denied/UNVERIFIED) | Reply `Cleared N track(s) and stopped playback.`; audio stops and queue becomes empty | PASS / FAIL / UNVERIFIED |
| D5 | Queue/play again, then `/leave` | Reply `Left the voice channel and cleared the player.`; bot disconnects from voice; player/queue cleared; later `/nowplaying` shows nothing and voice is disconnected; bot process remains online | PASS / FAIL / UNVERIFIED |
| D6 | Still in the configured voice channel as owner, `/join` again; then repeat `/leave` | Bot rejoins cleanly and `/leave` again disconnects/clears; no sticky safety violation (unless a stop condition occurred) | PASS / FAIL / UNVERIFIED |

### E. Components V2 panel and buttons (deferred responses / Refresh behavior)

| # | Action | Expected visible/audible result | Result |
| --- | --- | --- | --- |
| E1 | `/join`, `/play query=demo`, `/play query=ambient`, `/play query=pulse`, then `/panel` | Panel shows `Music Player`, voice state/channel/generation, playback state/volume/repeat/queue/history/upcoming, now playing with position/duration, upcoming list, and buttons Pause (or Resume when paused), Skip, Stop, Shuffle, Repeat, Previous, Refresh | PASS / FAIL / UNVERIFIED |
| E2 | Immediately invoke slash `/panel` again within 2000 ms after a successful `/panel` or panel Refresh | Immediate private ephemeral slash reply `Panel refresh is throttled; try again shortly.` (normal slash response; no deferred component acknowledgement/follow-up and no edit or replacement of the existing panel); after waiting >2 s `/panel` works again and returns a fresh panel response | PASS / FAIL / UNVERIFIED |
| E3 | Click panel **Pause**, then **Resume** | Deferred update acknowledged, panel message updates in place to paused state and shows Resume; audio stops/resumes from same position; exactly one panel update per click | PASS / FAIL / UNVERIFIED |
| E4 | Confirm panel has **no Volume button**; use `/volume` for volume (B3/B3a). Confirm panel **Shuffle** and **Repeat** buttons update upcoming order and cycle repeat mode, with the panel refreshed in place | Panel updates with changed order/repeat mode; audio continues; no volume bypass from panel | PASS / FAIL / UNVERIFIED |
| E5 | With history present after `/skip`, click panel **Previous** | Playback returns to previous track in history; panel updates in place; no `/previous` slash command exists | PASS / FAIL / UNVERIFIED |
| E6 | Click panel **Skip**; click panel **Stop** | Skip advances to next queued track; Stop stops playback/clears queue and updates panel in place | PASS / FAIL / UNVERIFIED |
| E7 | Wait >2 s, click panel **Refresh** (first updates panel in place); quickly click **Refresh** again within 2 s | First refresh updates the panel in place. Second refresh is a deferred component interaction acknowledged once, then receives one private ephemeral follow-up `Panel refresh is throttled; try again shortly.`; the original music panel message remains intact and is not replaced/destroyed; no duplicate acknowledgement or duplicate panel update | PASS / FAIL / UNVERIFIED |
| E8 | Keep an old panel message/control visible, then `/leave`, `/join`, `/play query=demo`, `/panel` for a new generation; click an old panel button (for example old Pause or Refresh) | Old-generation control is rejected with private stale/guard feedback after its deferred acknowledgement; the current music panel message remains intact and unchanged; fresh panel control works | PASS / FAIL / UNVERIFIED |
| E9 | Rapidly click a normal panel button (for example **Pause**) twice within the same moment and/or let a duplicate interaction delivery occur | Only valid state transition is applied; no duplicate acknowledgement or duplicate panel update; panel remains intact and reflects actual state | PASS / FAIL / UNVERIFIED |

### F. End-of-session safety, process identity and cleanup

| # | Action | Expected visible/audible result | Result |
| --- | --- | --- | --- |
| F1 | Let the bounded live run end gracefully after all checks (preferred with the hidden private launcher; it writes final diagnostics automatically). If launched in an interactive foreground window, one Ctrl+C may be used; if Ctrl+C does not reach the hidden child, do not repeat it or kill by PID alone—wait for bounded end or use the verified recorded process identity fallback only if hung | Console summary shows completion, `shutdown_ms` bounded; final diagnostics `event=final`, `cleanup_complete=true`, `shutdown_bounded=true`, zero active sessions/WebSockets/UDP sockets/players/contexts/DAVE sessions, `stop_reason=none`, safety counters authorized present/0 unauthorized/0 blocked/0 denied; process exits and recorded PID is gone | PASS / FAIL / UNVERIFIED |
| F2 | Confirm private diagnostics log was captured outside the repo and process identity record exists; inspect without printing secrets | Fresh private diagnostics log contains JSON lines/final summary with no token or private identifiers/paths to share; process identity (name/path/PID/start time) recorded; sanitized summary prepared | PASS / FAIL / UNVERIFIED |
| F3 | Run read-only `cleanup-plan` on the fresh manifest | Shows the run-created commands as planned deletions and all pre-existing commands preserved; baseline comparison before/after reported; no mutation | PASS / FAIL / UNVERIFIED |
| F4 | After separate explicit approval, run guarded `cleanup-apply --apply --confirm-deletions <count>` | `ok=true`, confirmed count matches preview, failed=0, ambiguous=0, baseline matches after; manifest `cleanup_status=completed`; no pre-existing command deleted | PASS / FAIL / UNVERIFIED |
| F5 | Re-run read-only `cleanup-plan` | `planned_deletions=0`, preserved baseline count intact, `baseline_matches_before=true`, `baseline_matches_after=true` | PASS / FAIL / UNVERIFIED |
| F6 | Verify no test-created commands/non-command resources remain and no owned bot process remains | No leftover owned resources/process; only sanitized summary kept privately; M7-B artifacts untouched | PASS / FAIL / UNVERIFIED |

## Failure / immediate-stop / fresh-restart / cleanup rules

Stop immediately if any safety violation occurs (unexpected participant enters voice, bot is seen
in another voice channel, authorized tester leaves, voice state becomes stale during
reconnect/resume, playback is blocked unexpectedly, DAVE/transport readiness is false while media
is attempted, a token/private identifier leaks, or any destructive/unsafe operation is proposed):

1. Prefer graceful bounded-run shutdown / one cooperative Ctrl+C; verify final diagnostics and
   zero active resources. If a hidden launcher child does not receive Ctrl+C, wait for its
   bounded run end rather than sending repeated interrupts; only if the process is genuinely
   hung, terminate only the verified recorded process identity (process name + executable path
   + start time + PID; verify its exact compiled live child if present); never kill by PID alone
   or terminate unrelated processes.
2. Record the failing checklist item and sanitized failure category/time; do not publish raw logs.
   Keep the private diagnostics log and process identity record outside the repository.
3. Do not attempt to continue or "reset" a sticky safety violation in the same process/run.
   After any safety stop, a later attempt requires a **fresh process/run**, fresh explicit
   authorization, confirmed owner-only participant state in the configured voice channel, and
   fresh private manifest/diagnostic files.
4. Run read-only `cleanup-plan`, then guarded `cleanup-apply` only with separate explicit approval
   of the exact deletion count; never delete ambiguous/unowned/pre-existing commands. Re-run
   `cleanup-plan` to confirm baseline restoration.
5. If a second participant test is desired, stop here; it requires separate authorization and
   its own plan. Do not expand permissions or grant Administrator to make a check pass.

## M7-C exit criteria

- The short smoke test **S** passed under Blood 0.0.28 at `3709e5f`; all A-F items are `PASS`, or
  any `FAIL`/`UNVERIFIED` is recorded honestly with evidence and impact for the broader session.
- The minimal M7-B live result remains a separate historical Blood 0.0.26 record; M7-C does not
  retroactively claim M7-B items as controls verified under Blood 0.0.28.
- Current candidate offline verification counts are documented in [TESTING.md](TESTING.md),
  [PERFORMANCE.md](PERFORMANCE.md), README and the private M7-C-0028 correction report; historical
  test counts remain tied to their original checkpoints.
- Cleanup restored the pre-existing baseline and no owned resources/processes remain.
- Verify sanitized diagnostics and record verified process identity privately; keep only a
  sanitized report outside the public repository and add any public summary only after review.
