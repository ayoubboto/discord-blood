# M7-C Owner Testing Checklist (single-owner live control session — prepared, not executed)

> **Status:** M7-C is **prepared but NOT executed or authorized**. M7-B minimal live
> verification is complete and passed at commit `ac2734b`: on an existing dedicated private test
> server the owner confirmed a generated synthetic tone was audible after the official libdave
> DAVE handshake (`dave_required=true`, `dave_ready=true`, protocol 1) and encrypted media
> transmission (`frames_encrypted=250`, `frames_sent=250`); shutdown/cleanup were clean and two
> CreateOnly manifests were cleaned with guarded cleanup, restoring all 14 pre-existing commands.
> Nothing broader was verified live. **The M7-B live record was executed with Blood 0.0.26; the
> Blood 0.0.28 migration branch has only offline verification and its preflight now requires
> Blood 0.0.28. No live operation has been performed under Blood 0.0.28.**
>
> M7-C is the **first broader control session**. It is single-owner (one human tester), uses
> only the existing dedicated test application/server/voice channel/interaction channel, and
> requires separate explicit owner authorization plus separate authorization for any command
> apply or deletion. Keep this checklist's filled copy, IDs, credentials and raw logs outside the
> public repository. Never paste the bot token into chat, source, logs, screenshots or commits.

## What M7-C covers

- All 17 implemented slash commands: `/join`, `/leave`, `/play`, `/pause`, `/resume`, `/skip`,
  `/stop`, `/queue`, `/nowplaying`, `/volume`, `/shuffle`, `/repeat`, `/remove`, `/move`,
  `/clear`, `/seek`, `/panel`.
- All 7 implemented panel buttons: **Pause/Resume** (same button contextually), **Skip**,
  **Stop**, **Shuffle**, **Repeat**, **Previous**, **Refresh**.
- Three default generated synthetic fixtures (quiet, distinct, longer than M7-B's 5 s tone):
  - `demo` — **Demo Tone**, 440 Hz, **30 s** (1,440,000 frames)
  - `ambient` — **Ambient Pad**, 330 Hz, **40 s** (1,920,000 frames)
  - `pulse` — **Pulse Loop**, 550 Hz, **25 s** (1,200,000 frames)
- Queue pagination/ordering, volume change, seek, pause/resume, repeat modes, shuffle, remove,
  move, clear confirmation, stop/skip, panel updates, refresh throttling and stale-panel
  rejection.

## Implemented behavior that is intentionally not a command / not in first session

Record these as **not implemented** or **UNVERIFIED** rather than inventing commands:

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
2. Bot permissions remain least privilege: View Channels, Send Messages, Use Application
   Commands, Connect, Speak; no Administrator. Privileged intents remain OFF. Required intents
   remain `GUILDS | GUILD_VOICE_STATES`.
3. Official libopus 1.6.1 and libdave 1.3.0 are installed in ignored vendor paths or configured by
   private environment variables; offline preflight verifies integrity.
4. Owner is the only human in the voice channel and is in that voice channel before `/join`.
   Confirm the interaction channel is the configured dedicated channel and the tester ID is the
   only configured authorized ID (never include the bot ID).
5. Fresh private baseline (commands/channels/roles/members/voice states) is recorded outside the
   repository before deployment; keep a **new** private manifest path for this session (do not
   overwrite the M7-B manifests).
6. Candidate checkout is clean at the authorized commit; offline check/lint/tests pass. Run
   non-authenticated preflight with the candidate commit and required Blood 0.0.28 path.
7. Settings for this session are conservative and bounded, for example:
   `MUSIC_BOT_INITIAL_VOLUME_PERCENT=25` (1..50 allowed), `MUSIC_BOT_RUN_SECONDS=600` or less,
   `MUSIC_BOT_MAX_SESSION_SECONDS=600` (or larger only if authorized; 1..3600),
   `MUSIC_BOT_PUMP_MS=20`, `MUSIC_BOT_DIAGNOSTICS=json`,
   `MUSIC_BOT_DIAGNOSTICS_INTERVAL_MS=5000`.
8. Keep credentials process-scoped only; capture private sanitized diagnostics to a private file
   outside the repository. Verify by inspection (without printing the token) that logs contain no
   token or private identifiers before sharing any sanitized summary.

## Exact offline and deployment/cleanup command shapes

Use placeholders locally; never commit real values. Preview/JSON output contains resource IDs and
is private operational output.

```sh
# Non-authenticated preflight (no credentials read):
M7_BLOOD_EXE=<path-to-blood-0.0.28> \
M7_EXPECTED_SDK_COMMIT=<authorized-commit> \
  blood run examples/music-bot-production -- preflight

# Read-only deployment preview (GET only):
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
  blood run examples/music-bot-production -- plan --mode create-only

# Apply only after explicit authorization of the exact preview:
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
  blood run examples/music-bot-production -- deploy --apply --mode create-only \
    --manifest <fresh-private-manifest-outside-repo>

# Bounded live run (owner's own kept-open PowerShell window):
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
MUSIC_BOT_VOICE_CHANNEL_ID=... MUSIC_BOT_INTERACTION_CHANNEL_ID=... \
MUSIC_BOT_AUTHORIZED_USER_IDS=... ...
  blood run examples/music-bot-production -- live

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

Expected deployment safety: `CreateOnly` creates only the 17 missing application commands,
never prunes/replaces pre-existing commands, captures the baseline first, and journals each
operation. Cleanup deletes only confirmed run-created commands absent from the baseline; the
pre-existing command baseline must match again afterwards.

## Live session checklist

Mark each item `PASS`, `FAIL`, or `UNVERIFIED` and note the observed reply/diagnostics/audio.
Start the live run, wait for startup diagnostics showing provider availability, self-user
resolution, `GUILD_CREATE` participant snapshot and ready voice state only after `/join`.

### A. Startup and voice join

| # | Action | Expected visible/audible result | Result |
| --- | --- | --- | --- |
| A1 | Owner joins the configured dedicated voice channel, then invokes `/join` (with no channel option; or `channel` pointing to the same dedicated channel) | Reply `Joined voice channel ... Voice handshake is in progress.`; bot joins; diagnostics reach `connection_phase=ready`, `transport_ready=true`, `transport_encryption_ready=true`, `dave_required=true`, `dave_ready=true`, `dave_protocol_version=1`, `selected_mode` set, `failure_category=none` | PASS / FAIL / UNVERIFIED |
| A2 | Before joining the voice channel (or after a later `/leave`), invoke `/join` while not present in the configured voice channel | Fail-closed rejection (no authorized participant in the dedicated channel); bot does not join and no playback starts | PASS / FAIL / UNVERIFIED |
| A3 | Invoke `/nowplaying` before any track | Reply `Nothing is playing.` | PASS / FAIL / UNVERIFIED |

### B. Playback, fixtures and volume/seek/pause/resume

| # | Action | Expected visible/audible result | Result |
| --- | --- | --- | --- |
| B1 | `/play query=demo` | Reply queued `Demo Tone [t-1] (30000 ms).`; audible 440 Hz quiet tone; diagnostics `frames_played`, `frames_encrypted`, `frames_sent` advance; `playback_state=playing` then `completed` if left to finish | PASS / FAIL / UNVERIFIED |
| B2 | `/nowplaying` while playing | Shows `Demo Tone`, state `playing`, position advancing within 0:00–0:30, duration 0:30, volume, repeat, queue count, requester | PASS / FAIL / UNVERIFIED |
| B3 | `/volume level=40`, then `/volume level=10`, then `/volume level=25` | Each reply `Volume set to ...%`; audible loudness changes accordingly; diagnostics/nowplaying report matching volume | PASS / FAIL / UNVERIFIED |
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
| D3 | `/play query=demo`, `/play query=ambient`, then `/clear` (without `confirm=true` if supported by invocation) | Clear is rejected or prompts confirmation (`ConfirmationRequired`/user validation) and does not clear playback; verify policy requires moderator permission (`MANAGE_MESSAGES`) as configured. Do not grant broad permissions just to pass this check | PASS / FAIL / UNVERIFIED |
| D4 | `/clear confirm=true` | Reply `Cleared N track(s) and stopped playback.`; audio stops and queue becomes empty | PASS / FAIL / UNVERIFIED |
| D5 | Queue/play again, then `/leave` | Reply `Left the voice channel and cleared the player.`; bot disconnects from voice; player/queue cleared; later `/nowplaying` shows nothing and voice is disconnected | PASS / FAIL / UNVERIFIED |

### E. Components V2 panel and buttons

| # | Action | Expected visible/audible result | Result |
| --- | --- | --- | --- |
| E1 | `/join`, `/play query=demo`, `/play query=ambient`, `/play query=pulse`, then `/panel` | Panel shows `Music Player`, voice state/channel/generation, playback state/volume/repeat/queue/history/upcoming, now playing with position/duration, upcoming list, and buttons Pause (or Resume when paused), Skip, Stop, Shuffle, Repeat, Previous, Refresh | PASS / FAIL / UNVERIFIED |
| E2 | Immediately invoke `/panel` again within 2000 ms | Ephemeral `Panel refresh is throttled; try again shortly.`; after waiting >2 s `/panel` works again | PASS / FAIL / UNVERIFIED |
| E3 | Click panel **Pause**, then **Resume** | Panel updates to paused state and shows Resume; audio stops/resumes from same position; panel message updates in place | PASS / FAIL / UNVERIFIED |
| E4 | Panel **Volume** is not a button; use `/volume` for volume (already covered B3). Confirm panel **Shuffle** and **Repeat** buttons update upcoming order and cycle repeat mode, with panel refreshed | Panel updates with changed order/repeat mode; audio continues | PASS / FAIL / UNVERIFIED |
| E5 | With history present after `/skip`, click panel **Previous** | Playback returns to previous track in history; panel updates; no `/previous` slash command exists | PASS / FAIL / UNVERIFIED |
| E6 | Click panel **Skip**; click panel **Stop** | Skip advances to next queued track; Stop stops playback/clears queue and updates panel | PASS / FAIL / UNVERIFIED |
| E7 | Wait >2 s, click panel **Refresh**; also click **Refresh** again within 2 s | First refresh updates panel; second is throttled | PASS / FAIL / UNVERIFIED |
| E8 | Keep an old panel message, then `/leave`, `/join`, `/play`, `/panel` for a new generation; click an old panel button (for example old Pause or Refresh) | Old-generation control is rejected with a stale/guard error and changes nothing; fresh panel control works | PASS / FAIL / UNVERIFIED |

### F. End-of-session safety and cleanup

| # | Action | Expected visible/audible result | Result |
| --- | --- | --- | --- |
| F1 | Stop live run gracefully with Ctrl+C after all checks (or let bounded run end) | Console summary shows completion, effect jobs accounted, `shutdown_ms` bounded; final diagnostics `event=final`, `cleanup_complete=true`, `shutdown_bounded=true`, zero active sessions/WebSockets/UDP sockets/players/contexts/DAVE sessions, `stop_reason=none`, safety counters show authorized present/0 unauthorized/0 blocked/0 denied | PASS / FAIL / UNVERIFIED |
| F2 | Run read-only `cleanup-plan` on the fresh manifest | Shows the run-created commands as planned deletions and all pre-existing commands preserved; baseline comparison before/after reported; no mutation | PASS / FAIL / UNVERIFIED |
| F3 | After separate explicit approval, run guarded `cleanup-apply --apply --confirm-deletions <count>` | `ok=true`, confirmed count matches preview, failed=0, ambiguous=0, baseline matches after; manifest `cleanup_status=completed`; no pre-existing command deleted | PASS / FAIL / UNVERIFIED |
| F4 | Re-run read-only `cleanup-plan` | `planned_deletions=0`, preserved baseline count intact, `baseline_matches_before=true`, `baseline_matches_after=true` | PASS / FAIL / UNVERIFIED |
| F5 | Inspect private sanitized diagnostics for token/private identifiers; verify no test-created commands/non-command resources remain | No token/private IDs/paths in shareable diagnostics; no leftover owned resources; only sanitized summary kept | PASS / FAIL / UNVERIFIED |

## Failure / immediate-stop / cleanup rules

Stop immediately if any safety violation occurs (unexpected participant enters voice, bot is seen
in another voice channel, authorized tester leaves, voice state becomes stale during
reconnect/resume, playback is blocked unexpectedly, DAVE/transport readiness is false while media
is attempted, a token/private identifier leaks, or any destructive/unsafe operation is proposed):

1. Prefer Ctrl+C / graceful shutdown; verify final diagnostics and zero active resources. Only if
   the process is hung, terminate only the recorded process identity (executable path + start
   time + PID); never kill by PID alone or terminate unrelated processes.
2. Record the failing checklist item and sanitized failure category/time; do not publish raw logs.
3. Run read-only `cleanup-plan`, then guarded `cleanup-apply` only with separate explicit approval
   of the exact deletion count; never delete ambiguous/unowned/pre-existing commands. Re-run
   `cleanup-plan` to confirm baseline restoration.
4. If a second participant test is desired, stop here; it requires separate authorization and
   its own plan. Do not expand permissions or grant Administrator to make a check pass.

## M7-C exit criteria

- All A–F items are `PASS`, or any `FAIL`/`UNVERIFIED` is recorded honestly with evidence and
  impact.
- The minimal M7-B live result remains a separate historical record; M7-C does not retroactively
  claim M7-B items as controls verified.
- Cleanup restored the pre-existing baseline and no owned resources remain.
- A sanitized report (no private IDs, credentials, personal paths or raw logs) is saved outside
  the public repository and a sanitized public summary is added only after review.
