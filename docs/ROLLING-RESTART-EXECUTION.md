# Rolling shard restart execution (v0.20.0-preview second and third batches)

This guide documents runtime execution of rolling shard restarts integrated with the actual
single-process shard supervisor. It extends the planning primitives from
[SHARDING-SCALABILITY.md](SHARDING-SCALABILITY.md) without changing existing supervisor entry
points.

## Supervisor entry points

`rolling_supervisor.blood` adds the non-effectful supervisor entry points:

- `Client.run_shards_rolling_restart_controlled_with_transport(bot, token, seconds, config, rolling, control)`
- `Client.run_shards_rolling_restart_controlled_with_transport_factory(...)`

`rolling_effectful.blood` adds the effectful supervisor entry points:

- `Client.run_shards_rolling_restart_controlled_effectful_with_transport(...)`
- `Client.run_shards_rolling_restart_controlled_effectful_with_transport_factory(...)`
- `Client.run_shards_rolling_restart_controlled_effectful_jobs_with_transport(...)`
- `Client.run_shards_rolling_restart_controlled_effectful_jobs_with_transport_factory(...)`

All variants launch all discovered shards through the existing `ShardClientFactory` and
per-shard Gateway runner path, wait for all shards to confirm initial READY/RESUMED, then
restart each shard once in controlled batches while remaining shards keep serving. The
effectful variants use `run_report_with_limits_effectful` with a per-shard
`HandlerRuntime.Live`, preserving shard identity/configuration, isolated event/effect/ack
workers, per-generation worker shutdown/join and handler lifecycle. After the rolling cycle
completes, shards continue serving until the requested run duration or an external
stop/fatal failure.

## Configuration

`RollingRestartExecutionConfig`:

- `batch_size` (1..=shard_count): shards restarted together.
- `max_unavailable` (1..=shard_count, must be >= batch_size): maximum shards that may be
  simultaneously unavailable/restarting. Before starting a batch the coordinator counts
  currently non-ready shards and waits rather than exceeding the bound.
- `stagger_ms` / `drain_ms`: passed to `RollingRestartState`; batch start spacing uses
  `max(stagger_ms, drain_ms)` measured from the rolling phase readiness checkpoint.
- `readiness_timeout_ms`: base wait for a restarted batch to confirm READY/RESUMED. Effective
  initial readiness timeout is derived by adding legitimate IDENTIFY bucket spacing waits
  `(ceil(shard_count / max_concurrency) - 1) * 5100 ms`; effective batch readiness timeout adds
  `ceil(batch_size / max_concurrency) * 5100 ms` (including the cooldown armed by the previous
  generation). These derived bounds prevent default runs with narrow concurrency from timing
  out on legitimate session-start spacing.
- `operation_timeout_ms`: upper bound for the rolling phase, starting at the initial readiness
  checkpoint rather than supervisor launch; initial startup/readiness time does not consume it.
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
- The Gateway loops check `is_stopping_for_shard` (global stop/deadline or that shard's restart
  bit), close normally on an intentional restart, and mark the shard ready on READY/RESUMED.
- Readiness bits are cleared on disconnect, reconnect backoff, failed attempts and when a shard
  task starts/finishes a generation. `mark_shard_ready` refuses to set readiness while a
  restart request is pending, and the coordinator requests the restart before clearing the
  ready bit, so stale-generation READY frames cannot satisfy a newer restart.
- `max_unavailable` is enforced against the live ready mask, so unexpected disconnects (which
  clear readiness) prevent the coordinator from starting another batch until shards recover.
- Only the targeted shard's socket exits for an individual restart; heartbeat/session control
  for other shards continues. Existing per-shard failure retry/fatal handling is retained.
- Before issuing a restart batch the coordinator refreshes the shared IDENTIFY budget once from
  discovery using the existing generation-safe `refresh_gate`; the batch's shards then start
  replacement generations and consume fresh permits with 5100 ms per-bucket spacing. A single
  coordinator refresh avoids concurrent per-shard gate refresh generation races that could
  abandon a restarted shard without a replacement session; refresh failure fails closed with
  `identify_refresh_failed`. RESUME remains exempt. `acquire_identify` now sleeps in short
  slices so it re-checks the clock cooperatively during cooldown waits.
- Pre-cancelled controls stop before opening sockets; external cancellation during rolling
  stops shard tasks with bounded shutdown and reports `cancelled`. Operation timeout or
  readiness failure stops the control and reports `timed_out`/`failed` with an error label.
- Overlapping restart operations are prevented: one coordinator owns the rolling loop; a shard
  request bit is single-flight until cleared by the shard task; the next batch starts only after
  readiness confirmation (or bounded failure retry). Rolling schedule and operation timeout both
  start from the readiness checkpoint after initial launch, preserving configured stagger/drain
  spacing even when initial readiness was slow.

## Deterministic tests

`rolling_restart_tests.blood` covers config bounds, max-unavailable validation and derived
readiness timeout calculations, RunControl per-shard restart/readiness isolation and stale
readiness gating, a two-shard controlled rolling restart with readiness confirmation and budget
refresh/generation accounting, default readiness with narrow concurrency, delayed initial
readiness with stagger/drain and rolling-phase operation timeout checks, disconnect readiness
clearing, readiness timeout fail-closed behavior and pre-cancelled control. It also covers a
four-shard `batch_size = 2`, `max_unavailable = 2` rolling restart with constrained
`max_concurrency = 2`, verifying every targeted shard restarts exactly once, readiness is
re-established, availability stays bounded, per-shard IDENTIFY counts are exact and the batch
budget refresh/generation accounting is consistent. A test transport advances simulated time
deterministically without opening sockets.

`rolling_effectful_tests.blood` covers effectful rolling restart execution with per-shard
HandlerRuntime instances, readiness/budget accounting, factory entry point, worker cleanup
counters, fail-closed readiness timeout, pre-cancelled control and shard-0
BackgroundScheduler restart behavior with duplicate-worker prevention and background worker
cleanup. It also covers an eight-shard `batch_size = 4`, `max_unavailable = 4` effectful rolling
restart with constrained `max_concurrency = 2`, verifying every targeted shard restarts exactly
once, readiness is re-established, availability stays bounded, all per-generation worker queues
and counters clean up, per-shard IDENTIFY counts are exact and batch budget refresh/generation
accounting is consistent. Both multi-shard regressions reproduce the concurrent per-shard
`refresh_gate` generation race that the coordinator's single batch refresh fixes.

## Limits

- Coordination remains single-process; opt-in shard ownership/coordinator lease integration is
  documented in [SHARED-STATE-RUNTIME.md](SHARED-STATE-RUNTIME.md) and uses only the in-memory
  reference provider. No production cross-process coordinator or provider package is bundled.
- Rolling restart launches fresh IDENTIFY sessions after graceful closes; the operator must
  provide sufficient session-start budget and allow the 5.1 s bucket cooldown.
- Effectful rolling restart uses the pure Gateway/worker lifecycle per generation and does not
  add shared cross-process coordination; the opt-in shared-state rolling supervisor currently
  covers the pure/non-effectful path.
