# Advanced sharding and graceful shutdown (v0.20.0-preview)

This guide documents the additive v0.20.0-preview sharding lifecycle, health reporting and
bounded shutdown work. It extends the existing single-process `StartGate`,
`ShardSupervisorConfig`, `Client.run_shards_controlled*` APIs and `RunControl` without
removing or renaming existing entry points.

## Shard lifecycle and health reporting

`sharding.blood` adds:

- `ShardLifecycleState`: `Pending`, `Starting`, `Identifying`, `Ready`, `Resumed`,
  `Restarting`, `Stopping`, `Stopped`, `Failed`.
- `ShardHealth`: identifier-free per-shard snapshot with state, health flag, established
  flag, attempts, restarts, stable completion and failure-class labels.
- `ShardHealthTracker`: validates lifecycle transitions and records finalized reports for
  custom launchers and tests.
- `shard_health_from_report`: derives a final health snapshot from an existing
  `RunReport`.

`ShardSupervisorReport.health` carries one health snapshot per supervised shard, and
`ShardSupervisorReport.diagnostics_json()` includes a `"health"` array plus
`"identify_budget"`. No transcripts, tokens, session IDs or guild identifiers are emitted.

## IDENTIFY concurrency and session-start budget

The shared `StartGate` remains the single in-process IDENTIFY coordinator. Additive reads:

- `StartGate.snapshot(index, now_ms)` returns an `IdentifyBudgetSnapshot` with remaining
  session starts, normalized `max_concurrency`, generation, next slot time and exhaustion.
- `gate_identify_snapshot(gate, index, now_ms)` reads the snapshot from a shared gate
  channel without consuming the gate.
- `ShardSupervisorReport.identify_budget` records the final shared budget after shard
  tasks finish, including generation and remaining permits.

The existing generation-safe refresh, 5100 ms per-bucket spacing, RESUME-exempt behavior
and bounded discovery validation are unchanged. Budget remains process-local; see the
second-batch shared-state proposal for cross-process coordination.

## Individual restart and rolling restarts

Existing per-shard retries remain bounded by `max_restarts`, retryable report
classification and remaining session budget. New additive controls:

- `ShardSupervisorConfig.restart_jitter_pct` (0-100, default 0) allows deterministic
  subtractive jitter on the per-shard retry backoff. `restart_backoff_wait_ms` exposes the
  calculation and guarantees positive waits stay within `restart_backoff_ms`. Both the
  pure and effectful supervisor retry paths apply it, seeding from the current monotonic
  clock and retry attempt; zero backoff still performs no wait.
- `RollingRestartPolicy` validates batch size, stagger and drain bounds.
- `rolling_restart_schedule(shard_count, policy, now_ms)` returns deterministic
  `ShardRestartWindow` values preserving shard order and spacing batches by
  `max(stagger_ms, drain_ms)`.
- `RollingRestartState` is a bounded stateful coordinator whose `due(now_ms)` returns at
  most one batch at a time and never reissues a shard. Its JSON diagnostics are
  identifier-free.

Rolling restart planning is additive and caller-driven: existing supervisors continue to
run shards independently and restart individual shards on retry. A launcher can use the
rolling schedule/coordinator to restart healthy shards in bounded batches without
dropping every shard simultaneously.

## Graceful shutdown

`RunControl` now supports bounded shutdown deadlines while remaining compatible with the
existing `stop()`/`is_stopping()` API:

- `configure_shutdown_grace(ms)` clamps to the SDK's 60-second bound and is configured
  from `ClientConfig.shutdown_grace_ms` at the start of controlled runs. It only changes
  grace before a stop/deadline transition; once a stop or deadline is recorded grace and
  the recorded start time are immutable.
- `stop_with_deadline(now_ns, grace_ms)` requests stop and atomically records the
  shutdown start time (`started_ns()`) and saturating absolute deadline. Repeated stop
  calls do not overwrite an existing deadline, grace or start time.
- `arm_shutdown(now_ns)` arms the deadline the first time a stopping control is observed
  and captures `started_ns()` at that moment.
- `deadline_ns()`, `started_ns()`, `is_expired(now_ns)`, `remaining_ms(now_ns)` and
  `is_stopping_or_expired(now_ns)` expose bounded state to loops and custom launchers.
  Deadlines saturate at `u64::MAX`; accounting never derives the start time by
  subtracting grace from a saturated deadline.

Cooperative Gateway, delivery, effect, autocomplete, background and scheduler loops stop
on the stop signal and cancel in-flight effect/background handler tokens. Pending queues
are reported in `RunReport.unfinished_*` fields; `RunReport.worker_failed` records a
delivery/callback worker failure folded in by `merge_worker_failure`.

`shutdown.blood` provides pure accounting helpers:

- `ShutdownPolicy` validation and saturating deadline/remaining/elapsed helpers.
- `ShutdownTracker` (`begin`, `is_expired`, `remaining_ms`, `finish`).
- `ShutdownReport` with secret-free JSON, pending counters for acks, jobs, effect jobs
  and background jobs, `worker_failed`, and `task_termination_guaranteed` (always
  `false`). `cleanup_complete` is true only when stop was requested, the deadline had
  not expired, no queues were reported unfinished and no worker failed.
- `shutdown_report_from_run(control, report, now_ns)` for controlled runs.

Cancellation is cooperative: stopping the control signals the loops and expires the
accounting deadline, but Blood tasks are not preemptively killed. A custom handler or
blocking HTTP call that ignores its cancellation token can still delay the enclosing
task join after the deadline; `ShutdownReport` records the observable state at `finish`
rather than guaranteeing process/task termination. The report is a caller-invoked helper
and is not embedded in `RunReport`.

Repeated start/stop runs remain isolated because each controlled run uses its own
`RunControl`, channels and worker scope. Existing tests for cooperative stop, unfinished
work and effect/background cancellation continue to pass.

## Limits

- Coordination is single-process only; there is no cross-process leader election, shared
  IDENTIFY budget or shared scheduler/rate-limit store.
- Shutdown deadlines bound cooperative loops and armed controls; task termination is not
  guaranteed (`ShutdownReport.task_termination_guaranteed` is always `false`). A custom
  handler or blocking call that ignores its cancellation token can still delay the
  enclosing task join and leave work unfinished at the deadline. Applications should
  honor `CommandContext.cancel`/handler cancellation tokens.
- No live Discord connection, credential access or external contributor code execution is
  used by these changes.
