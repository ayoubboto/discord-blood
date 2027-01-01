# Persistent Gateway session recovery (v0.20.0-preview second batch)

This guide documents the optional, credential-safe session recovery support implemented on top of
the existing `StateBackend` state-provider architecture. It is additive: default Gateway runs
do not require a state backend, and no token, session identifier or resume URL is written to
logs, transcripts or diagnostics.

## Why checkpoint support is opt-in

Discord sessions are resumable only while valid and while the same bot token/application
context is used. Persisting resume metadata (session id, resume gateway host and sequence
number) across process restarts is sensitive: it is not a bot token, but it is still session
credential material that must be stored only in a private backend and never logged. Making it
mandatory would also force every existing pure Gateway entry point to depend on a state
backend. The SDK therefore provides explicit capture/save/load/apply helpers that a launcher
can call around controlled runs, while existing defaults remain unchanged.

## API

`session_recovery.blood` adds:

- `SessionCheckpoint`: shard id, session id, trusted resume base, application id, sequence
  flag/value and update time. `Show` redacts session id, resume base and application id.
- `session_checkpoint_from_session(shard_id, session, now_ms)`: captures only when a session id
  exists, `shard_id` matches the session's shard identity, and a supplied resume URL passes the
  existing `trusted_resume` TLS/authority check.
- `GatewaySession.apply_checkpoint(checkpoint)`: validates the checkpoint and requires its shard
  id to match the target session shard; restores resume state without touching tokens or network
  state and resets stale connection lifecycle/timer fields. Invalid, untrusted or cross-shard
  checkpoints leave the session unchanged.
- `save_session_checkpoint(checkpoint, now_ms, ttl_ms)` / `load_session_checkpoint(shard_id,
  now_ms)` / `clear_session_checkpoint(shard_id)` using the existing `StateBackend` service.
  Loads require all schema fields with exact JSON types, canonical unsigned decimal numbers,
  strict boolean fields, bounds, trusted resume authority and shard matching; missing,
  malformed or mismatched records fail closed with a redacted `StateError` and can never default
  to shard zero.
- `SessionCheckpoint.diagnostics_json()`: identifier-free fields only (`has_session`,
  `has_seq`, `resume_trusted`, shard id, timestamps/counts). It never emits session id, resume
  host or application id.

The storage encoding is deliberately separate from diagnostics (`storage_json` /
`from_storage_json`) and must only be passed to the private state backend. Do not log it.

## Safe usage pattern

1. Hydrate `StateBackend.Memory`/`File`/`Journal` explicitly at startup (existing contract).
2. Before a controlled Gateway run, load a checkpoint for the shard and call
   `GatewaySession.apply_checkpoint` on a prepared session, or use the checkpoint metadata as
   a resume hint when constructing a custom launcher. A loaded checkpoint is only a hint:
   Discord can still answer `INVALID_SESSION`; existing `GatewaySession.on_frame`/close-code
   handling clears session state and falls back to a fresh IDENTIFY.
3. After READY/RESUMED updates the session, capture and save a bounded-TTL checkpoint using a
   private backend. On an intentional fresh session, clear or overwrite the checkpoint.
4. Keep `StateBackend` file/journal permissions private (the existing file backend applies
   restricted modes on POSIX) and never include checkpoint storage JSON in transcripts or
   logs. `StateBackend` is single-owner for the file backend; concurrent processes need an
   external shared provider.

## What is not stored or claimed

- No bot token, Authorization header, voice credentials or interaction/webhook secrets are
  stored.
- No automatic resume replay across processes is wired into the default Gateway loop; the
  SDK does not claim seamless cross-process session handoff.
- A stale checkpoint does not bypass Discord session validation or the 24-hour resume window;
  invalid sessions still reconnect with fresh IDENTIFY and consume the shared session-start
  budget.
- Durable session checkpoints remain application-owned sensitive state; `StateBackend` is the
  existing state-provider architecture, not a new database or mandatory external service.

## Tests

`session_recovery_tests.blood` covers capture/redaction/restore/RESUME payload construction,
StateBackend save/load/TTL/clear round-trip, untrusted resume URL rejection, malformed/missing
storage fields and JSON types, canonical number and boolean validation, cross-shard capture and
apply rejection with unchanged target sessions, shard mismatch and secret-free
error/diagnostic output.
