# Rolling shard restart execution (v0.20.0-preview second batch)

This guide documents runtime execution of rolling shard restarts integrated with the actual
single-process shard supervisor. It extends the planning primitives from
[SHARDING-SCALABILITY.md](SHARDING-SCALABILITY.md) without changing existing supervisor entry
points.

## New supervisor entry point

`rolling_supervisor.blood` adds:

- `Client.run_shards_rolling_restart_controlled_with_transport(bot, token, seconds, config, rolling, control)`
- `Client.run_shards_rolling_restart_controlled_with_transport_factory(...)`

Both launch all discovered shards through the existing `ShardClientFactory` and
`run_report_with_limits_transport` path, wait for all shards to confirm initial READY/RESUMED,
then restart each shard once in controlled batches while the remaining shards keep serving.
After the rolling cycle completes, shards continue serving until the requested run duration
or an external stop/fatal failure. The pure non-effectful runtime is implemented; an
effectful rolling variant is not added in this batch.

## Configuration

`RollingRestartExecutionConfig`:

- `batch_size` (1..=shard_count): shards restarted together.
- `max_unavailable` (1..=shard_count, must be >= batch_size): maximum shards that may be
  simultaneously unavailable/restarting. Before starting a batch the coordinator counts
  currently non-ready shards and waits rather than exceeding the bound.
- `stagger_ms` / `drain_ms`: passed to `RollingRestartState`; batch start spacing uses
  `max(stagger_ms, drain_ms)`.
- `readiness_timeout_ms`: bounded wait for a restarted batch to confirm READY/RESUMED.
- `operation_timeout_ms`: upper bound for the rolling phase.
- `max_restart_failures`: bounded retry count when a restarted batch does not confirm readiness
  (a retry re-requests the batch restart). Exhaustion fails closed and stops the supervisor.

`RollingRestartExecutionReport` is exposed as `ShardSupervisorReport.rolling` and included in
`diagnostics_json()`: planned/completed batches, restart requests, readiness confirmations,
readiness timeouts, failures, max unavailable observed, cancellation/timeout/failure flags and
error label. It contains no tokens, transcripts or identifiers.

## Readiness, cancellation and budget rules

- `RunControl` now carries per-shard restart and readiness bits (`request_shard_restart`,
  `clear_shard_restart`, `shard_restart_requested`, `mark_shard_ready`,
  `clear_shard_ready`, `shard_ready`, `ready_shard_count`, `is_stopping_for_shard`).
- The Gateway loop checks `is_stopping_for_shard` (global stop/deadline or that shard's restart
  bit), closes normally on an intentional restart, and marks the shard ready on READY/RESUMED.
- Only the targeted shard's socket exits for an individual restart; heartbeat/session control
  for other shards continues. Existing per-shard failure retry/fatal handling is retained.
- Before starting a replacement generation the task refreshes the shared IDENTIFY budget from
  discovery using the existing generation-safe `refresh_gate`; fresh IDENTIFY still consumes
  permits and respects 5100 ms per-bucket spacing. RESUME remains exempt. `acquire_identify`
  now sleeps in short slices so it re-checks the clock cooperatively during cooldown waits.
- Pre-cancelled controls stop before opening sockets; external cancellation during rolling
  stops shard tasks with bounded shutdown and reports `cancelled`. Operation timeout or
  readiness failure stops the control and reports `timed_out`/`failed` with an error label.
- Overlapping restart operations are prevented: one coordinator owns the rolling loop; a shard
  request bit is single-flight until cleared by the shard task; the next batch starts only after
  readiness confirmation (or bounded failure retry).

## Deterministic tests

`rolling_restart_tests.blood` covers config bounds and max-unavailable validation, RunControl
per-shard restart/readiness isolation, a two-shard controlled rolling restart with readiness
confirmation and budget refresh/generation accounting, readiness timeout fail-closed behavior
and pre-cancelled control. A test transport advances simulated time deterministically without
opening sockets.

## Limits

- Coordination remains single-process; cross-process shard ownership/coordinator leases are
  covered only by the in-memory shared-state provider foundation in this batch.
- Rolling restart launches fresh IDENTIFY sessions after graceful closes; the operator must
  provide sufficient session-start budget and allow the 5.1 s bucket cooldown.
- Effectful rolling restart integration is not included in this PR.
