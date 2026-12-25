# Maintenance record - 0.4.0 preview

Compiler: Blood 0.0.22 (blood.exe), Windows x86-64 (Git Bash). Date: 2026-12-25.

## Baseline reproduced before changes

    blood check apps/bdiscord apps/hello                          -> ok: check
    blood lint apps/bdiscord apps/hello                           -> ok: 0 lint findings
    blood test --engine native apps/bdiscord apps/hello           -> picked=51 passed=51 failed=0
    blood build --dev apps/bdiscord -o bdiscord                   -> ok
    blood build --dev apps/hello -o showcase                      -> ok
    ./showcase --demo                                             -> Components V2 panel JSON, exit 0

## Reviewed against the handoff list

1. Verify / Who / selections: `verify_click` returns one private acknowledgement (`flags: 64`) and
   changes no roles; `selected_member` reports the selected snowflake separately from `actor()`;
   `selected_user()` requires exactly one valid snowflake (empty, malformed and multi-value
   selections give `.None`). Wire JSON parsing through `event_from` is covered by tests.
2. Typed slash registration: duplicates, invalid names/descriptions, integer bounds (low > high,
   > 2^53-1), boolean `false` parsing, `default_member_permissions` and runtime denial are tested.
   **Defect found and fixed:** a required option after an optional one was accepted, although
   Discord requires required options first. `SlashBuilder.option_start` now marks the command
   invalid ("required option must come before optional options") and `Client.slash` refuses it.
   Purge: integer option 1..=100, single DELETE for one eligible id, no bulk request for zero,
   ids at or past 14 days excluded (`bulk_eligible`), thread permission `1<<35` registered and
   checked.
3. Gateway worker path: `respond` checks expiry and acknowledgement acceptance before a job is
   admitted to the delivery queue; `work` re-checks expiry and the queue deadline; a failed or
   rejected deferral schedules nothing (stub test). Duplicate interaction ids are tracked
   (bounded, 512, 5 min); queues are bounded at 64 with an explicit "queue full" path; heartbeat
   ACK loss reconnects; backoff is jittered and capped at 10 s; close codes 4007/4009 and a
   non-resumable op 9 clear session, resume URL and sequence so the next hello identifies fresh.
   These are offline fixtures and helper tests - live Gateway behaviour was not exercised.
4. Observers run in registration order before a permitted responder and append to `Event.notes`;
   denied routes return a private error before observers run; unmatched events still reach
   observers. One initial response per interaction is preserved.
5. Rest: cache is per instance (no global state), GET-only, TTL 60 s, cap 128, cleared before any
   write even if the write fails. Tested: reuse, write invalidation, per-instance isolation,
   TTL expiry with stubbed HTTP.
6. Public API addition: `Event.guild_ref()`, `Event.channel_ref()`, `Event.message_ref()` ->
   `Option<GuildRef | ChannelRef | MessageRef>` (listeners.blood), used by `/verify` and the new
   prefix command `!quote` in apps/hello, with invalid-id tests.

## Files changed

- apps/bdiscord/builders.blood - required-before-optional validation
- apps/bdiscord/listeners.blood - GuildRef, ChannelRef, MessageRef and accessors
- apps/bdiscord/client_tests.blood - 4 new tests
- apps/hello/main.blood - refs in verify_click, new `quote` prefix handler and test
- CHANGELOG.md, MIGRATION.md, API.md, PUBLIC-API.md, MAINTENANCE.md

## Final verification (after changes)

    blood check apps/bdiscord apps/hello                          -> ok: check
    blood lint apps/bdiscord apps/hello                           -> ok: 0 lint findings
    blood test --engine native apps/bdiscord apps/hello           -> picked=55 passed=55 failed=0
    blood build --dev apps/bdiscord -o bdiscord                   -> ok
    blood build --dev apps/hello -o showcase                      -> ok
    ./showcase --demo                                             -> exit 0

## Untested / remaining

- No live Discord connection (no tokens used, no network calls made).
- Windows only; Linux/macOS not run here.
- GitHub Actions not run (account billing lock reported earlier); workflow unchanged.
- Still no sharding, voice, presence, autocomplete, subcommand groups, per-bucket REST scheduler
  or event-driven cache invalidation (see REVIEW.md).
