> **Historical M7-B guide:** the M7-B live run used `MUSIC_BOT_INITIAL_VOLUME_PERCENT=25` and Blood 0.0.26. The prepared 0.18.0-preview release candidate now defaults to 30% with a controlled 50% runtime ceiling and requires Blood 0.0.30 (the published v0.17.0-preview used Blood 0.0.29; the prior 0.0.28 checkpoint is preserved on rollback branch `rollback/develop-0.17.0-blood-0.0.28`); see [MIGRATION-0.0.30.md](MIGRATION-0.0.30.md), [MIGRATION-0.0.29.md](MIGRATION-0.0.29.md), the separate private `m7c-0028-owner` preparation and [M7C-OWNER-TESTING-CHECKLIST.md](M7C-OWNER-TESTING-CHECKLIST.md). No live operation was performed under Blood 0.0.29 or Blood 0.0.30 and M7-C Phase D is paused. This historical record is otherwise preserved.

# M7-B Owner Setup Guide (beginner-friendly; M7-B minimal live verification passed)

> **Current status:** this setup guide was prepared for M7-B, and the **M7-B minimal live
> verification is now complete and passed** at commit `ac2734b` using an existing dedicated test
> server/application/bot/voice channel/interaction channel (DAVE negotiated and ready, encrypted
> outbound generated-tone media frames transmitted, owner confirmed the tone audible, clean
> bounded shutdown, both CreateOnly deployment manifests cleaned with guarded cleanup restoring
> 14 pre-existing commands). The guide remains the reference for dedicated resource setup,
> least-privilege permissions, preflight, guardrails and cleanup.
>
> **M7-C Phase C short encrypted playback smoke test passed under Blood 0.0.28 at `3709e5f`; broader single-owner control testing is prepared but NOT executed or authorized.**
> Use [M7C-OWNER-TESTING-CHECKLIST.md](M7C-OWNER-TESTING-CHECKLIST.md) for the next authorized
> session; it covers all 17 implemented slash commands and 7 panel buttons with the three longer
> quiet generated fixtures and explicitly separates missing functionality and second-participant
> tests. No live operation in M7-C is authorized by this guide.
>
> **Blood 0.0.28/0.0.29/0.0.30 migration note:** M7-B live evidence was recorded with Blood 0.0.26 and
> the accepted M7-C Phase C smoke test with Blood 0.0.28. The prepared `v0.18.0-preview`
> release candidate requires Blood 0.0.30 and an explicit `tls.Tls` provider (`tls.Unaudited` in
> CLI/tests/examples); **no live operation has been performed under Blood 0.0.29 or Blood 0.0.30**, and M7-C
> Phase D is paused. For a future explicitly authorized live session, use the separate private
> `m7c-0028-owner` preparation with the verified Blood 0.0.30 binary and update the private
> expected commit after the final candidate commit is approved for live work; do not resume live
> testing without fresh authorization.
>
> This guide does **not** authorize live Discord operations. Do not paste your Discord bot token
> into any AI conversation, issue, pull request, screenshot, log, fixture or repository file.
> Keep all private operational notes and IDs outside the public repository.

## Who does what

**You (the owner) must do personally:**

- Create/configure the dedicated Discord test application, bot user and private test server.
- Create the temporary test voice channel and interaction channel/category.
- Copy the bot token privately into your local process environment or an untracked local secret
  file outside the repository.
- Invite the bot with the minimal scopes/permissions listed below.
- Record the dedicated application, guild, voice-channel, interaction-channel and authorized
  tester IDs in a private local note outside the repository.
- Confirm the official native libraries are installed locally and hash-verified.
- Decide whether to use an optional second authorized participant; do not invite anyone else to
  the test voice channel.
- Give separate explicit written authorization before M7-B (and before any real command apply).

**Your agent (only after explicit M7-B authorization):**

- Re-run offline checks/preflight and verify the candidate commit.
- Review the read-only deployment preview with you and apply commands only after your explicit
  approval of the exact preview, using `CreateOnly`/explicitly authorized `UpdateOnly`.
- Run the minimal first bounded live test, then any separately approved broader checks, and
  collect sanitized diagnostics only.
- Stop immediately on any stop condition (including an unexpected participant or stale/reconnected
  voice state), perform graceful shutdown and verify cleanup against the baseline/manifest.
- Run read-only `cleanup-plan` first and `cleanup-apply` only after separate explicit approval of
  the exact deletion count; never delete unowned/ambiguous/pre-existing resources.
- Publish only sanitized results and mark anything not observed live as `UNVERIFIED`.

**Never:** share your token in chat, commit credentials, use a production/shared server, grant
Administrator, enable privileged intents, use personal/copyrighted/user audio, record/store/
process user audio, or claim live interoperability from offline tests.

## 1. Create the dedicated test application

1. Sign in to the [Discord Developer Portal](https://discord.com/developers/applications) in your
   browser.
2. Click **New Application**, name it clearly as a dedicated test bot (for example
   `M7 Test Music Bot - private`), and accept the terms.
3. Open **General Information** and copy the **Application ID**. Save it in your private local
   notes as `DISCORD_APPLICATION_ID` (never in the repository).
4. Open **Bot**, click **Add Bot** if needed, and confirm the bot user exists.
5. On the **Bot** page click **Reset Token** (or **Copy** if freshly created) and store the token
   securely in your local environment or untracked secret file outside the repository. Treat it
   like a password. Do not paste it into chat, source, logs or screenshots.

## 2. Configure the bot safely

1. In the **Bot** page, leave **Public Bot** off if you only need your own test server.
2. Leave **Requires OAuth2 Code Grant** off for a normal bot token setup.
3. Do **not** enable privileged intents:
   - **Message Content Intent** — leave OFF.
   - **Server Members Intent** — leave OFF.
   - **Presence Intent** — leave OFF.
4. The production music bot uses only the non-privileged Gateway intents `GUILDS` and
   `GUILD_VOICE_STATES`; the live validator rejects privileged/extra intents.
5. Leave **Administrator** and broad moderation permissions out of the invite (next steps).

## 3. Which Gateway intents are required

- **Required (non-privileged):** `GUILDS` and `GUILD_VOICE_STATES`.
- **Keep disabled (privileged):** `GUILD_MEMBERS` (Server Members), `GUILD_PRESENCES`
  (Presence), `MESSAGE_CONTENT` (Message Content).
- The production example sets these required intents and validates that no extra/privileged
  intents are configured for live runs.

## 4. Which privileged intents should remain disabled

Keep all three privileged intents disabled in the Developer Portal **Bot** page:

- Message Content Intent: OFF
- Server Members Intent: OFF
- Presence Intent: OFF

The test does not need to read ordinary messages or member presences; it only uses slash
commands/interactions and voice-state events.

## 5. Which OAuth2 scopes and bot permissions are required

Use the **OAuth2 → URL Generator** page:

- **Scopes:** `bot` and `applications.commands`.
- **Bot Permissions (least privilege):**
  - View Channels
  - Send Messages
  - Use Application Commands
  - Connect (for the temporary voice channel)
  - Speak (for the temporary voice channel)
- **Do not grant:** Administrator, Manage Server, Manage Roles, Manage Channels, Ban/Kick,
  Mention Everyone, or other broad moderation permissions.
- Recommended: deny `@everyone` access to the private test server/channels, then allow only
  yourself and the test bot as needed.

## 6. Create the private testing server and channels

1. In Discord, create a new private server dedicated only to this test (for example
   `M7 Private Voice Test`). Do not use a production, community or shared server.
2. Create a text channel for interactions, for example `#m7-test-commands`, and record its ID as
   `MUSIC_BOT_INTERACTION_CHANNEL_ID`.
3. Create a voice channel for the test, for example `M7 Voice Test`, and record its ID as
   `MUSIC_BOT_VOICE_CHANNEL_ID`.
4. Make the channels private/restricted so no unrelated members can join or see them.
5. Keep the voice and interaction channels distinct. The production live validator requires
   both IDs to be valid and different.
6. Optional temporary role/participant: only if you later approve a second authorized tester,
   create a temporary role/assignment and record its ID in your private local manifest for
   removal during cleanup. Otherwise skip multi-user checks and mark them `UNVERIFIED`.

## 7. How to obtain application, guild and channel IDs

1. In Discord, open **User Settings → Advanced** and enable **Developer Mode**.
2. Right-click the server name → **Copy Server ID** → save as `DISCORD_GUILD_ID`.
3. Right-click the interaction text channel → **Copy Channel ID** → save as
   `MUSIC_BOT_INTERACTION_CHANNEL_ID`.
4. Right-click the voice channel → **Copy Channel ID** → save as
   `MUSIC_BOT_VOICE_CHANNEL_ID`.
5. Right-click your own Discord user → **Copy User ID** → save as an entry in
   `MUSIC_BOT_AUTHORIZED_USER_IDS` (comma-separated if multiple separately authorized testers;
   never include the bot's own user ID).
6. Application ID: Developer Portal → your application → **General Information** → copy
   **Application ID** → save as `DISCORD_APPLICATION_ID`.

Keep these IDs in private local notes outside the repository. Do not include them in public
artifacts, screenshots or chat messages.

## 8. Configure credentials privately

Use process environment variables for the live process, or an untracked local secret file outside
the repository that your shell loads. Never put values in `package.blood`, source files, tracked
fixtures, logs, test JSON or chat.

PowerShell example with placeholders (replace `<...>` locally; do not paste your real token into
this conversation):

```powershell
$env:DISCORD_BOT_TOKEN = "<your-private-bot-token>"
$env:DISCORD_APPLICATION_ID = "<dedicated-application-id>"
$env:DISCORD_GUILD_ID = "<dedicated-private-guild-id>"
$env:MUSIC_BOT_VOICE_CHANNEL_ID = "<temporary-voice-channel-id>"
$env:MUSIC_BOT_INTERACTION_CHANNEL_ID = "<temporary-interaction-channel-id>"
$env:MUSIC_BOT_AUTHORIZED_USER_IDS = "<your-discord-user-id>"
$env:MUSIC_BOT_INITIAL_VOLUME_PERCENT = "25"
$env:MUSIC_BOT_MAX_SESSION_SECONDS = "1800"
$env:MUSIC_BOT_RUN_SECONDS = "600"
$env:MUSIC_BOT_DIAGNOSTICS = "json"
$env:MUSIC_BOT_DIAGNOSTICS_INTERVAL_MS = "5000"
$env:MUSIC_BOT_COMMAND_MANIFEST = "C:\Users\<you>\private-m7\command-manifest.json"
```

POSIX shell example with placeholders:

```sh
export DISCORD_BOT_TOKEN="<your-private-bot-token>"
export DISCORD_APPLICATION_ID="<dedicated-application-id>"
export DISCORD_GUILD_ID="<dedicated-private-guild-id>"
export MUSIC_BOT_VOICE_CHANNEL_ID="<temporary-voice-channel-id>"
export MUSIC_BOT_INTERACTION_CHANNEL_ID="<temporary-interaction-channel-id>"
export MUSIC_BOT_AUTHORIZED_USER_IDS="<your-discord-user-id>"
export MUSIC_BOT_INITIAL_VOLUME_PERCENT="25"
export MUSIC_BOT_MAX_SESSION_SECONDS="1800"
export MUSIC_BOT_RUN_SECONDS="600"
export MUSIC_BOT_DIAGNOSTICS="json"
export MUSIC_BOT_DIAGNOSTICS_INTERVAL_MS="5000"
export MUSIC_BOT_COMMAND_MANIFEST="/path/outside/repo/command-manifest.json"
```

Notes:

- `MUSIC_BOT_INITIAL_VOLUME_PERCENT` is conservative and bounded 1–50 (default 25).
- `MUSIC_BOT_MAX_SESSION_SECONDS` is bounded 1–3600 (default 1800); `MUSIC_BOT_RUN_SECONDS` must
  not exceed it.
- Keep the manifest path absolute, outside the repository and untracked, with an existing writable
  parent directory; the deployment engine rejects relative paths, `..`/`.git` segments, missing
  parents and non-regular destinations before any remote mutation.
- Never print the token or environment values in shared logs.

## 9. Verify native dependencies

Install the official libopus 1.6.1 and libdave 1.3.0 libraries locally using the existing
project scripts/docs (`scripts/install-libopus.*`, `scripts/install-libdave.*`) or your own
verified local copies. Do not install system-wide dependencies as part of automated checks.

If not using the default vendor paths, set non-secret local overrides:

```powershell
$env:BDISCORD_LIBOPUS_PATH = "<local-path-to-libopus.dll>"
$env:BDISCORD_LIBOPUS_SHA256 = "<expected-64-char-sha256>"
$env:BDISCORD_LIBDAVE_PATH = "<local-path-to-libdave.dll>"
$env:BDISCORD_LIBDAVE_SHA256 = "<expected-64-char-sha256>"
```

Then run the non-authenticated offline preflight from the repository root (it never reads
`DISCORD_BOT_TOKEN` or other credentials and makes no Discord network request):

```powershell
$env:M7_BLOOD_EXE = "<path-to-blood-0.0.28-executable>"
$env:M7_EXPECTED_SDK_COMMIT = "<candidate-commit-hash>"
& "<path-to-blood-0.0.28-executable>" run examples/music-bot-production -- preflight
```

The preflight checks Blood 0.0.28 compatibility, SDK versions/commit, production example check,
synthetic configuration schema, generated synthetic audio, diagnostic redaction, emergency
shutdown support, manifest format, and official libopus/libdave availability + integrity. If any
line says `FAILED`, fix the actionable message before M7-B.

## 10. Preview command deployment

Before any mutation, compare the read-only preview with your private baseline (existing guild
commands/channels/roles/members/voice states). The deployment mechanism is guild-scoped only and
never exposes global/replace/prune:

```powershell
& "<path-to-blood-0.0.28-executable>" run examples/music-bot-production -- plan --mode create-only
# Equivalent explicit preview:
& "<path-to-blood-0.0.28-executable>" run examples/music-bot-production -- deploy --preview --mode create-only
# Optional preview for an explicitly authorized update:
& "<path-to-blood-0.0.28-executable>" run examples/music-bot-production -- deploy --preview --mode update-only
# Add --json for structured private operational output (contains resource IDs):
& "<path-to-blood-0.0.28-executable>" run examples/music-bot-production -- plan --mode create-only --json
```

Read the table columns `NAME`, `TYPE`, `ACTION`, `EXISTING_ID`, `COLLISION`, `PRESERVATION`,
`CLEANUP`, `STATUS`, `RECOVERY` (or the equivalent `--json` rows/counts) and compare them with
your private baseline. Preview output is private operational output and contains resource IDs:
do not publish it unsanitized. It is separate from the sanitized `MUSIC_BOT_DIAGNOSTICS` stream.
Preview is read-only (GET only). Do not apply if unrelated commands would be affected, if any
collision/recovery status needs manual review, or if any ID does not match your dedicated test
application/guild.

**Only after separate explicit authorization to deploy** (future M7-B), apply conservatively and
write the untracked local manifest:

```powershell
# CreateOnly (preferred initial deployment):
& "<path-to-blood-0.0.28-executable>" run examples/music-bot-production -- deploy --apply --mode create-only --manifest "C:\Users\<you>\private-m7\command-manifest.json"
# UpdateOnly only when explicitly authorized:
& "<path-to-blood-0.0.28-executable>" run examples/music-bot-production -- deploy --apply --mode update-only --manifest "C:\Users\<you>\private-m7\command-manifest.json"
```

`deploy --apply` refuses to run without explicit `--mode create-only|update-only` and a manifest
path (or `MUSIC_BOT_COMMAND_MANIFEST`). The manifest destination is validated before any mutation
(absolute path outside the repository, no `..`/`.git`, existing writable parent, regular file if
present). The engine captures the original remote baseline and persists an initial journal before
mutating, writes durable/atomic updates after each result, and reconciles interrupted or ambiguous
operations on a later invocation. A definite 4xx failure is recorded failed; a 5xx/transport/
unparseable result is ambiguous and must be reconciled—never assume it succeeded. If an operation
is `ambiguous_present_unowned`, `ambiguous_present_mismatch` or otherwise needs attention, stop
and review with the owner; never delete or overwrite it by guess. `UpdateOnly` never creates or
deletes, and cleanup never reverts pre-existing commands updated by `UpdateOnly` (baseline schemas
are captured for separate explicit restoration if ever needed). Never use `Replace`, bulk
overwrite, or pruning.

## 11. How the future authorized live test will run

After M7-B is explicitly authorized, you have prepared the private environment and previewed
deployment, the agent will run the bounded live test from the repository root (example placeholders;
you supply the real environment privately):

```powershell
# Preflight first (no credentials read):
$env:M7_EXPECTED_SDK_COMMIT = "<candidate-commit-hash>"
& "<path-to-blood-0.0.28-executable>" run examples/music-bot-production -- preflight

# Bounded live run (only after explicit authorization and approved deployment):
$env:MUSIC_BOT_RUN_SECONDS = "600"
& "<path-to-blood-0.0.28-executable>" run examples/music-bot-production -- live
```

**Minimal first authorized live test:** use one dedicated application, one private server, one
authorized human tester, one temporary voice channel, one distinct interaction channel and one
short quiet generated synthetic tone. Before starting, join the temporary voice channel yourself
(the authorized tester), confirm the initial participant state is known and contains only
authorized testers, and keep the test voice channel private. During the run use slash commands
only in the configured interaction channel: `/join` targeting the configured voice channel, then
`/play query=demo` for the quiet generated tone. Confirm the tone is audible, then stop
gracefully and verify cleanup. Broader controls (`/pause`, `/resume`, `/volume`, queue, panel),
reconnect and multi-user checks are separate later checks and remain `UNVERIFIED` until observed.
No personal audio, copyrighted media, recordings or user audio are used; the runtime does not
record, store or process user audio.

Watch sanitized `MUSIC_BOT_DIAGNOSTICS {...}` JSON lines and the final safety summary. For the
live encryption check, observe `transport_encryption_ready=true`, `dave_provider_available=true`,
`dave_provider_integrity_verified=true`, `dave_provider_library_loaded=true`, negotiated
`dave_protocol_version`/`dave_ready=true` when DAVE is required, and `media.frames_encrypted` /
`media.frames_sent` advancing; `native_logs_discarded` comes from the single libdave counter.
If any unexpected participant joins the test voice channel, or voice state becomes stale during
reconnect/resume, the runtime stops playback, leaves safely and ends the run with a sticky
sanitized `stop_reason` (`participant_state_stale` for reconnect/resume); do not resume until the
owner confirms and a fresh run starts with known authorized participants only.

## 12. How to stop the test immediately

- **Graceful:** press `Ctrl+C` once in the terminal running `live` (or send SIGTERM/SIGINT). The
  signal watcher requests cooperative stop, joins the pump task, runs `MusicRuntime.shutdown`,
  prints sanitized final diagnostics/safety summary and exits. Do not press Ctrl+C repeatedly;
  wait for cleanup to finish.
- **Emergency fallback (only if graceful stop hangs):**
  1. Identify the process by **PID + executable path + recorded start time/process identity**
     (never PID alone). Record these before starting the run.
  2. Attempt one final cooperative signal first.
  3. If it still remains stuck, terminate only that verified test process; never terminate
     unrelated `music-bot-production` or system processes.
  4. Record the action in your private sanitized notes.

## 13. How to verify cleanup afterwards

1. Confirm the bot left the temporary voice channel and no `music-bot-production` test process
   remains (check PID + executable path + start time).
2. Run the read-only manifest cleanup preview (guild GET only; never deletes):

   ```powershell
   & "<path-to-blood-0.0.28-executable>" run examples/music-bot-production -- cleanup-plan --manifest "C:\Users\<you>\private-m7\command-manifest.json"
   # Add --json for structured private operational output (contains resource IDs):
   & "<path-to-blood-0.0.28-executable>" run examples/music-bot-production -- cleanup-plan --manifest "C:\Users\<you>\private-m7\command-manifest.json" --json
   ```

   Confirm the table/JSON shows only run-created command IDs absent from the baseline whose
   name/kind still match as planned deletions, all other commands are preserved, and
   `baseline_matches_after` is `true`. Review any `COLLISION`, `CLEANUP` or `RECOVERY` values that
   indicate ambiguity or ownership concerns before applying anything.
3. Only after a separate explicit authorization and confirmation of that exact preview count, run
   guarded cleanup apply:

   ```powershell
   & "<path-to-blood-0.0.28-executable>" run examples/music-bot-production -- cleanup-apply --apply --manifest "C:\Users\<you>\private-m7\command-manifest.json" --confirm-deletions <preview-count> [--json]
   ```

   It requires `--apply`, `--confirm-deletions` matching a fresh preview count, a valid manifest
   matching the configured application/guild, and confirmed run-created ownership absent from the
   baseline. It deletes only eligible owned-created commands, persists each confirmed deletion and
   `cleanup_deleted`/`cleanup_status` in the manifest, and never deletes pre-existing, ambiguous or
   unowned commands. A failed or ambiguous delete is not assumed deleted; re-run `cleanup-plan`
   and reconcile/review manually. `UpdateOnly` updates are not reverted by cleanup; restore any
   updated pre-existing command separately from the captured baseline schema only if explicitly
   authorized.
4. Remove only temporary non-command resources created by this run and recorded in your private
   manifest (temporary channels/category, temporary role/assignment). Never delete or edit
   pre-existing commands/channels/roles/members by name or guess.
5. Re-run `cleanup-plan` after cleanup (read-only) and compare post-cleanup
   commands/channels/roles/members/voice states with your private baseline; confirm they match
   for everything not created by the run.
6. Confirm final diagnostics report `cleanup_complete=true`, bounded shutdown, zero active
   sessions/UDP/WebSocket/player/contexts/DAVE sessions, and no token/private-ID hits in collected
   evidence. Delete or sanitize any accidental capture before sharing.
7. Publish only sanitized results with explicit `UNVERIFIED` items for anything not actually
   observed live. Never classify offline tests as verified live Discord interoperability.

## 14. Private checklist

- [ ] Dedicated test application created; application ID saved privately.
- [ ] Dedicated private test server created; guild ID saved privately.
- [ ] Temporary interaction channel and voice channel created (distinct); IDs saved privately.
- [ ] Bot token stored only in local process environment/untracked secret storage; never in chat
      or repository.
- [ ] Bot invited with `bot` + `applications.commands` and minimal permissions only; no
      Administrator; privileged intents disabled.
- [ ] Authorized tester allowlist contains only your (and any separately authorized) Discord
      user ID(s), not the bot ID.
- [ ] Official libopus 1.6.1 and libdave 1.3.0 installed locally and verified via preflight.
- [ ] Conservative initial volume configured (default 25%, max 50%) and bounded session duration
      configured (`MUSIC_BOT_MAX_SESSION_SECONDS` default 1800; `MUSIC_BOT_RUN_SECONDS` bounded).
- [ ] Read-only deployment preview (table/JSON) compared with baseline and explicitly approved
      before any apply; preview output kept private (contains resource IDs).
- [ ] Private untracked absolute manifest path outside the repo prepared for deployment/cleanup;
      parent directory exists and is writable.
- [ ] Interrupted/ambiguous deployment recovery and `UpdateOnly` non-reversion understood; no
      automatic deletion of ambiguous/unowned/pre-existing commands.
- [ ] Minimal first live test scope agreed (one app/server/tester/voice/interaction channel/short
      quiet synthetic tone, encryption evidence, graceful shutdown and cleanup).
- [ ] Process identity (PID + executable path + start time) recorded before live run.
- [ ] Immediate stop, reconnect stale fail-closed behavior and emergency fallback understood.
- [ ] Fresh read-only `cleanup-plan` preview explicitly approved before any `cleanup-apply`;
      exact `--confirm-deletions` count confirmed.
- [ ] Private operational notes kept outside the public repository.
