# Production music-bot example (official libopus + libdave)

This optional package composes the reusable `music_bot` app/config from
[`examples/music-bot-core`](../music-bot-core) with the official `bdiscord_voice_opus.LibOpus.Live`
and `bdiscord_voice_dave.LibDave.Live` providers. It uses the real `VoiceManager`, `MusicRuntime`,
`VoiceTransport.Live`, `VoiceUdp.Live`, effectful command dispatch, periodic pumping, bot self-user
resolution and graceful shutdown. It never uses the offline demo PCM encoder or
`DaveProvider.Unavailable`.

The example is optional: core `bdiscord`, pure `bdiscord_voice` and the offline simulator package
do not link native libraries. The official DLL/SO/dylib files remain ignored local dependencies,
not committed binaries.

**Live status:** M7-B minimal live verification passed at `ac2734b` on existing dedicated test
resources: DAVE negotiated and ready (`dave_required=true`, `dave_ready=true`, protocol 1),
encrypted outbound generated-tone media transmitted (`frames_played=250`,
`frames_encrypted=250`, `frames_sent=250`, `bytes_sent=71613`), the owner confirmed the tone was
audible, shutdown was bounded/clean with zero active resources, and guarded cleanup restored the
14 pre-existing commands after both CreateOnly deployment cycles. **M7-C broader single-owner
control testing is prepared but NOT executed or authorized**; use
[`docs/M7C-OWNER-TESTING-CHECKLIST.md`](../../docs/M7C-OWNER-TESTING-CHECKLIST.md). Broader live
slash/panel controls, reconnect/RESUME, second-participant/authorization cases, moderator/DJ
roles, multi-guild live operation, audio receive, Linux/macOS and GitHub Actions remain
unverified/separate.

**Default generated fixtures (M7-C preparation):** `demo` Demo Tone 440 Hz **30 s**, `ambient`
Ambient Pad 330 Hz **40 s**, `pulse` Pulse Loop 550 Hz **25 s** — quiet, audibly distinct, long
enough to exercise pause/resume/seek/volume/queue controls in one bounded session. Production
pump cadence is anchored to `MUSIC_BOT_PUMP_MS` (default 20 ms) and playback allows a bounded
`max_frames_per_pump=4` catch-up burst so scheduler jitter does not stretch cadence; the validated `MusicBotConfig.player` settings are propagated to the production runtime and only the initial volume is overridden by the controlled 30% safety ratio. Recognized
protocol participants are remembered and re-seeded across DAVE recreation/reconnect; production
authorization policy remains fail-closed and separate, with `GUILD_CREATE` and safety state
refreshing recognized users before `/join`.

## Build and test offline

```sh
blood check examples/music-bot-production
blood lint examples/music-bot-production
blood test --engine native examples/music-bot-production
```

Pure tests cover configuration/env validation, `/users/@me` self-user resolution, diagnostic
redaction/error categories and encrypted-media/provider fields, cooperative shutdown, production
live safety validation and participant policy (including stale/pre-snapshot voice state),
journaled deployment/destination validation/recovery, preview table/JSON, guarded cleanup apply
and preflight checks. The `@tag("native")` offline composition test requires the
official vendor libraries and Node for the test-only MLS external-sender fixture. It drives real
effectful slash dispatch through the real `Client` dispatch path with controlled fake
Gateway/voice/UDP/HTTP transports, establishes a real libdave MLS group between the bot session
and a peer session, plays locally generated synthetic audio through official libopus, verifies
pause/resume/completion/cleanup, and decrypts the outgoing UDP packet with the peer libdave
session and decodes it with libopus. A second pure composition regression verifies unknown/
unauthorized participant playback blocking and immediate stop/leave on an unexpected participant.
No Discord connection or real network traffic is made.

## Non-authenticated offline preflight

`preflight` never reads `DISCORD_BOT_TOKEN` or other credentials and makes no Discord network
request. It checks Blood 0.0.30 compatibility on the v0.21.0-preview release-candidate tree (previous published v0.20.0-preview, v0.19.0-preview and v0.18.0-preview remain on Blood 0.0.30),
SDK package versions (`bdiscord` 0.21.0, voice/production 0.21.0), an explicitly supplied expected commit
(`M7_EXPECTED_SDK_COMMIT`), `blood check examples/music-bot-production`, required config schema
using synthetic fixtures, generated synthetic audio, diagnostic redaction, emergency shutdown
support, manifest format, and official libopus 1.6.1/libdave 1.3.0 availability and integrity:

```sh
M7_BLOOD_EXE=<path-to-blood-0.0.30> M7_EXPECTED_SDK_COMMIT=<candidate-commit> \
  blood run examples/music-bot-production -- preflight
```

The `v0.21.0-preview` release candidate and previous published `v0.20.0-preview`, `v0.19.0-preview` and `v0.18.0-preview` require Blood 0.0.30; the previous published `v0.17.0-preview` release remains built with Blood 0.0.29.

It prints one `PREFLIGHT <name> ok|FAILED: <actionable detail>` line per check and a
`PREFLIGHT_RESULT {...}` JSON summary; exit 0 only when all checks pass.

## Safe guild command deployment

Deployment uses existing SDK guild deployment infrastructure and is always guild-scoped (an empty
or global guild is rejected). Preview is read-only; mutation requires explicit `--apply` and an
explicit conservative `--mode create-only` or `--mode update-only` plus a local untracked manifest
path. Replace/bulk-replace and pruning are never exposed.

```sh
# Read-only preview (default create-only; human table or structured JSON):
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
  blood run examples/music-bot-production -- plan --mode create-only
# or: -- deploy --preview --mode create-only
# add --json for structured private operational output (contains resource IDs)

# Only after separate explicit authorization to mutate:
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
  blood run examples/music-bot-production -- deploy --apply --mode create-only \
    --manifest <untracked-local-manifest-path>

# Read-only manifest cleanup preview (GET only, never deletes):
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
  blood run examples/music-bot-production -- cleanup-plan --manifest <untracked-local-manifest-path> [--json]

# Guarded cleanup apply only after a fresh cleanup-plan preview and explicit authorization:
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
  blood run examples/music-bot-production -- cleanup-apply --apply \
    --manifest <untracked-local-manifest-path> --confirm-deletions <preview-count> [--json]
```

**Preview output:** the human table reports `NAME`, `TYPE`, `ACTION`, `EXISTING_ID`,
`COLLISION`, `PRESERVATION`, `CLEANUP`, `STATUS` and `RECOVERY`; `--json` reports the same rows
plus counts/flags with `"private_operational":true` and `"contains_resource_ids":true`. Preview
output is private operational output and must not be published unsanitized; the separate
`MUSIC_BOT_DIAGNOSTICS` stream remains sanitized and contains no IDs.

**Private manifest destination:** `deploy --apply` and cleanup commands validate the destination
before any remote mutation: it must be an absolute path outside the repository, contain no `..`
or `.git` segment, have an existing writable parent directory, and be a regular file if it already
exists. A temporary probe write verifies parent writability.

**Journaled apply and recovery:** the manifest is JSON `format_version: 2` (v1 manifests are still
accepted) and records `status`, `operations`, `cleanup_status`, `cleanup_deleted`, `cleanup_error`,
baseline entries with captured pre-existing schemas, confirmed run-created entries, confirmed
updated entries and per-operation status/reason/error/cleanup eligibility. Before any mutation the
engine captures the original remote baseline and persists an initial journal; it then writes
`in_flight` before each remote call and durably/atomically updates the journal after every
confirmed, failed or ambiguous result. If the process is interrupted or a manifest write fails,
re-running the same apply reconciles against remote state instead of assuming success/failure:

- an ambiguous/interrupted create present with matching desired schema but unverified ownership is
  marked `ambiguous_present_unowned` (never automatically deleted);
- a present create with a baseline ID or mismatched schema is marked as a collision/conflict;
- an absent create is marked `failed_not_applied` and may be retried;
- an ambiguous update matching desired schema is reconciled confirmed; otherwise it stays pending
  retry or reports a missing/identity mismatch.

Definite 4xx/validation/rate-limit failures are recorded failed; 5xx, transport errors and
unparseable responses are recorded ambiguous and require reconciliation. Repeated completed
invocations are idempotent and preserve ownership history. Ambiguous/unowned/pre-existing commands
are never auto-deleted.

**Cleanup safety:** `cleanup-plan` only GETs and plans deletion of run-created command IDs that
are absent from the baseline and whose name/kind still match; all other commands are preserved and
baseline comparison before/after is reported. `cleanup-apply` requires the explicit `--apply` flag,
`--confirm-deletions` matching a fresh preview count, a valid manifest matching the configured
application/guild, and confirmed run-created ownership absent from the baseline. It persists each
confirmed deletion and records `cleanup_deleted`/`cleanup_status`; a failed or ambiguous delete is
not assumed deleted and remains for reconciliation/manual review. Never delete pre-existing or
ambiguous commands.

**`UpdateOnly` does not revert:** `UpdateOnly` patches existing commands only and never creates or
deletes. Cleanup deletes only run-created commands; it never reverts or deletes pre-existing
commands updated by `UpdateOnly`. Pre-existing schemas are captured in the manifest baseline for
separate, explicit restoration if needed.

## Run live (guarded, explicit, M7-B authorization required)

Live execution is explicit and opt-in. It requires a dedicated authorized test application/guild,
explicit dedicated voice and interaction channels, an authorized tester allowlist, the official
libraries installed locally, and environment configuration. The live validator rejects missing
safety configuration, non-synthetic catalog entries, privileged intents, out-of-range volume or
unbounded session duration before provider/Gateway initialization:

```sh
DISCORD_BOT_TOKEN=... DISCORD_APPLICATION_ID=... DISCORD_GUILD_ID=... \
MUSIC_BOT_VOICE_CHANNEL_ID=... MUSIC_BOT_INTERACTION_CHANNEL_ID=... \
MUSIC_BOT_AUTHORIZED_USER_IDS=... \
  blood run examples/music-bot-production -- live
```

Environment variables:

| Variable | Meaning |
| --- | --- |
| `DISCORD_BOT_TOKEN` | Dedicated test bot token (never logged; do not commit) |
| `DISCORD_APPLICATION_ID` / `DISCORD_GUILD_ID` | Explicit dedicated test application and guild ids |
| `MUSIC_BOT_VOICE_CHANNEL_ID` | Explicit dedicated test voice channel id (must differ from interaction channel) |
| `MUSIC_BOT_INTERACTION_CHANNEL_ID` | Explicit dedicated interaction channel id |
| `MUSIC_BOT_AUTHORIZED_USER_IDS` | Comma-separated authorized human tester ids (never the bot id) |
| `MUSIC_BOT_INITIAL_VOLUME_PERCENT` | Conservative initial volume 1..50 (default `30`); dedicated testing `/volume` and panel controls enforce a **50% maximum** |
| `MUSIC_BOT_MAX_SESSION_SECONDS` | Bounded session limit 1..3600 (default `1800`) |
| `MUSIC_BOT_RUN_SECONDS` | Bounded live run duration in seconds (default `1800`, must not exceed max session) |
| `MUSIC_BOT_PUMP_MS` | Periodic runtime pump interval in milliseconds (default `20`) |
| `MUSIC_BOT_COMMAND_MANIFEST` | Optional default untracked local manifest path for deploy/cleanup |
| `BDISCORD_LIBOPUS_PATH` | Override the official libopus shared-library path |
| `BDISCORD_LIBOPUS_SHA256` | Expected SHA-256 for a locally built/non-Windows libopus |
| `BDISCORD_LIBDAVE_PATH` | Override the official libdave shared-library path |
| `BDISCORD_LIBDAVE_SHA256` | Expected SHA-256 for libdave (defaults to the pinned official hash) |

Production/test-specific safety restrictions (kept outside the general SDK):

- Only interactions in the configured dedicated guild/interaction channel from allowlisted human
  testers are accepted; the SDK interaction scope is also set to the configured guild/channel.
- `/join` is restricted to the configured voice channel with an authorized tester present and a
  known initial participant snapshot.
- Playback cannot start while initial participant state is unknown, when any unauthorized
  participant is present, or when the bot is not in the configured voice channel.
- If an unauthorized participant enters the configured test voice channel, or the bot is observed
  in another voice channel, or the authorized tester leaves, the runtime sets a sticky safety
  `stop_reason`, stops playback, leaves the voice channel safely and ends the live run.
- The initial `GUILD_CREATE` snapshot initializes both safety state and the reusable
  `MusicPresence` map from the same authoritative voice-state list; pre-snapshot voice-state
  updates are ignored.
- Voice reconnect/resume marks participant state stale (clears known presence and sets
  `stop_reason=participant_state_stale`), so the pump stops playback, leaves safely and ends the
  run rather than trusting stale participant state.
- Generated synthetic catalog entries only; no personal/copyrighted/user audio and no recording,
  storage or processing of user audio.

**Minimal M7-B live test (completed at `ac2734b`; recorded historically):** one dedicated
application, private server, authorized human tester, existing voice channel and distinct
interaction channel were used with one generated synthetic tone. `/join` reached
`transport_encryption_ready=true`, official libdave available/integrity-verified/loaded,
negotiated protocol and `dave_ready=true`; `media.frames_encrypted`/`frames_sent` advanced; the
owner confirmed the tone was audible; final diagnostics showed `cleanup_complete=true` and zero
active resources; guarded cleanup restored the baseline. **M7-C** now covers all 17 implemented
slash commands and 7 panel buttons in a single-owner session using the longer fixtures, with
missing functionality noted explicitly and second-participant/reconnect/moderator/DJ checks kept
separate and `UNVERIFIED` until observed under separate authorization.

Before connecting, `live` validates the full live safety configuration, initializes both official
providers and verifies their availability, then calls `GET /users/@me` to resolve the bot's own
user id. That id is passed as `VoiceConfig.self_user_id`, so voice-state filtering and DAVE session
initialization use the correct self user. The token is never logged. The pump task and
`MusicRuntime.shutdown` are always joined/executed before the process returns, and the runtime is
bounded by `MUSIC_BOT_RUN_SECONDS` plus cooperative `RunControl` cancellation.

Use only in a dedicated authorized test environment; no live Discord operation is part of the
automated verification. See [docs/M7B-OWNER-SETUP-GUIDE.md](../../docs/M7B-OWNER-SETUP-GUIDE.md)
for dedicated resource setup/guardrails and
[docs/M7C-OWNER-TESTING-CHECKLIST.md](../../docs/M7C-OWNER-TESTING-CHECKLIST.md) for the prepared
single-owner M7-C control checklist. Current offline verification: production **26/26** tests,
full suite **918** tests (896 pure + 22 strict native), 0 lint findings; M7-C live is not executed
or authorized.

## Opt-in sanitized diagnostics

Diagnostics are disabled by default. Enable with `MUSIC_BOT_DIAGNOSTICS=json` (or `on`/`1`) and
optionally set `MUSIC_BOT_DIAGNOSTICS_INTERVAL_MS` (1000..600000, default 10000). Each line is
strict machine-readable JSON prefixed with `MUSIC_BOT_DIAGNOSTICS ` (current-track timing under
`timing`, persistent session counters under `lifetime`; records are parsed as complete JSON in
the production tests). Periodic snapshots report connection
phase, transport/DAVE/audio/playback/media readiness, `transport_encryption_ready`, negotiated
DAVE protocol version, DAVE provider metadata (`dave_provider_available`,
`dave_provider_integrity_verified`, `dave_provider_library_loaded`,
`dave_provider_max_protocol_version`, allowlisted `dave_provider_error`), selected transport
encryption mode, actual media counters in `media` (`frames_encrypted`, `frames_decrypted`,
`encrypt_failures`, `frames_sent`, `frames_blocked`, `send_failures`, `bytes_sent`), playback
state/queue depth, audio timing metrics (original deadline lateness, post-recovery drift, jitter,
late/missed frames, catch-up bursts, delivery gap), reconnection counters, whitelisted failure
categories (including stable official DAVE provider/manager categories), active
resource/context/session counts, `native_logs_discarded` from the libdave diagnostics counter
(not double-counted), final cleanup status and sanitized safety participant counters/`stop_reason`
(including `participant_state_stale`). The builder accepts only fixed status labels and numeric
counters; tokens, session credentials, keys, raw payloads, private server/channel/user
identifiers, personal paths and user audio are never emitted. Unknown status labels are replaced
with `unknown`/`other`.

## Graceful and emergency shutdown

`live` handles SIGINT/SIGTERM cooperatively through `RunControl`: the signal watcher requests a
graceful stop, the Gateway loop stops, the pump task is joined, `MusicRuntime.shutdown` destroys
players/streams, clears Speaking, disconnects voice, closes WebSocket/UDP handles, closes native
codec/DAVE contexts and prints a sanitized final diagnostics summary (including measured
shutdown duration and `shutdown_bounded`). FFmpeg is only used by explicit local-file conversion
paths and its bounded child process is cancelled/cleaned up by that path.

If the process cannot stop gracefully, use the documented emergency fallback: identify the
process by **PID + executable path + recorded start time/process identity** (never PID alone),
confirm it is the exact test bot process from this run, attempt one final cooperative signal
first, and terminate only that verified process if it remains stuck. Never terminate unrelated
`music-bot-production` or system processes; record the action in the sanitized test notes.

## Files

| File | Purpose |
| --- | --- |
| `package.blood` | Optional package depending on `music_bot` (core app/config), `bdiscord`, `bdiscord_voice`, `bdiscord_voice_opus` and `bdiscord_voice_dave` with FFI only on the optional provider deps |
| `config.blood` | `ProductionConfig` validation, env loading, official provider configs and `resolve_self_user_id` |
| `live.blood` | Provider initialization, self-user resolution, guarded live runtime composition, periodic pump task, safety stop/leave, cooperative cancellation and graceful shutdown |
| `safety.blood` | Production/test-specific live safety config validation, allowlist/channel/participant policy, violation tracking and conservative defaults |
| `app_guards.blood` | Production-specific `AppHandlers` wrapper enforcing safety rules around reusable music-bot handlers |
| `deploy.blood` | Safe guild-scoped preview/apply deployment, private destination validation, journaled manifest v2/recovery, preview table/JSON, cleanup plan and guarded cleanup apply |
| `preflight.blood` | Non-authenticated offline preflight checks and report |
| `main.blood` | Entry dispatch for `live`, `plan`, `deploy`, `cleanup-plan`, `cleanup-apply`, `preflight` and `help` |
| `tests.blood` | Pure tests for config/env validation, self-user resolution, opt-in diagnostics redaction/bounds/new provider/media fields, cooperative signal watcher and shutdown cleanup predicates |
| `safety_tests.blood` | Pure tests for live safety validation, environment loading, participant/allowlist policy and stale/pre-snapshot voice-state handling |
| `deploy_tests.blood` | Pure fake-REST deployment preview/apply, destination validation, journal/write-failure/interruption/ambiguity recovery, preview table/JSON and guarded cleanup apply tests |
| `preflight_tests.blood` | Pure preflight check tests |
| `diagnostics.blood` | Opt-in bounded sanitized JSON diagnostics builder (including sanitized safety status) and configuration validation |
| `composition_tests.blood` | Native offline end-to-end composition test with real official providers and fake network transports, plus pure unexpected-participant stop/leave regression |

## Native dependencies and failure behavior

- Missing/invalid official libopus or libdave libraries fail closed with a clear error before the
  Gateway connects; there is no fallback to the demo encoder or unavailable DAVE provider.
- DAVE-required sessions require the official provider; playback and media transmission require
  transport readiness, DAVE readiness when negotiated, audio/playback readiness and opt-in
  `media_transport_enabled`.
- Missing codec/context capacity returns predictable `MissingDependency`/`BufferFull`/`Capacity`
  errors rather than silently transmitting.
- The production example requires Node only for the offline native test fixture; live execution
  does not use Node.

Verified offline on Windows x86-64 with Blood 0.0.30 for the v0.21.0-preview release candidate
(see
[`docs/release-notes-0.21.0-preview.md`](../../docs/release-notes-0.21.0-preview.md) and
[`docs/MIGRATION.md`](../../docs/MIGRATION.md)): production **27 pure + 1 strict native**,
**1133/1133 unique tests passed** = **1111/1111 pure/offline** + **22/22 strict native**
(33 new pure/offline regression tests, 0 baseline tests removed), **87/87 benchmark availability**
plus same-host measured comparison vs v0.20 (median -0.03%, host variance, no speedup claim),
CLI/showcase/tours/simulator, scaffold/deploy fixtures, fresh core/voice/legacy-Command/Opus/DAVE/FFmpeg
consumers, isolated private standalone bot copy 76/76 bot-owned tests, production preflight **11/11 positive**
with fail-closed negatives using hash-verified official libdave 1.3.0 and libopus 1.6.1 in an
isolated temporary environment plus FFmpeg 9.0.1 (providers not bundled), and 0 lint findings.
Previous published v0.20.0-preview, v0.19.0-preview and v0.18.0-preview evidence remains preserved in its release notes.
Historical published v0.17.0-preview on Blood 0.0.29: **932 unique tests** (910 pure/offline + 22
strict native; historical reports of **942** executions included 10 repeated `music-bot-core`
tests), 87 benchmarks, workload/poll-budget `ok=true`, preflight 11/11 positive.
Live coverage is the recorded M7-B minimal verification at `ac2734b` under **Blood 0.0.26** and
the accepted M7-C Phase C short encrypted playback smoke test at `3709e5f` under **Blood 0.0.28**;
**no live operation has been performed under Blood 0.0.29 or Blood 0.0.30**, M7-C Phase D is paused and broader
controls are prepared but not executed/authorized, and Linux/macOS execution and GitHub Actions
execution are not claimed. Production live/CLI use the explicit pure-Blood `tls.Unaudited`
provider at root (optional official `tls.awslc` remains opt-in). See [`docs/MUSIC.md`](../../docs/MUSIC.md),
[`docs/VOICE.md`](../../docs/VOICE.md) and [`docs/TESTING.md`](../../docs/TESTING.md).
