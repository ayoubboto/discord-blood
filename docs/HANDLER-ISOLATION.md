# Handler isolation and backpressure (v0.20.0-preview second batch)

This guide documents integration of a bounded handler queue into the effectful runtime's
non-interaction user event path. Existing pure dispatch, interaction queues, acknowledgement
workers and defaults remain compatible.

## What changed

- New `handler_isolation.blood` provides a bounded `HandlerQueueState` with:
  - `handler_queue_new(config)` (returns `Result` and validates `EventQueueConfig`; invalid
    capacities such as 0 or >4096 are rejected) / `handler_queue_push` / `handler_queue_pop` /
    `handler_queue_len` / `handler_queue_clear` / `handler_queue_diagnostics_json`.
  - `EventQueueConfig` capacity (1-1024 for runtime events) and explicit `OverflowPolicy`
    (`DropNewest`, `DropOldest`, `Reject`).
  - `EventPriority` ordering (FIFO within priority); control priority is protected from
    lower-priority eviction. `DropOldest` evicts the lowest-priority non-control entry (Event
    before Interaction, oldest within a class) rather than merely the oldest entry; control
    events are evicted only when control entries alone exceed capacity and are counted by
    `evicted_control`.
  - Counters for enqueued, popped, dropped-newest, evicted-oldest, priority evictions,
    forced control evictions (`evicted_control`) and rejections with identifier-free JSON
    diagnostics.
- `RuntimeConfig` adds:
  - `event_queue_capacity` (default 64; 1-1024).
  - `event_workers` (default 1; 1-4). The default single worker preserves FIFO ordering for
    non-interaction events; higher values opt into bounded concurrent event execution (cross-
    event ordering is then not guaranteed).
  - `event_overflow` (default `DropNewest`, matching the previous drop-on-full behavior).
  - `handler_slow_ms` (default 1000; 1-60000) for slow-handler metrics.
- `workers.blood` spawns bounded event workers alongside (but separate from) the existing
  interaction effect/autocomplete/ack/delivery/background worker pools. Event workers poll the
  bounded queue with a short non-virtual bounded pause and drain queued events on graceful run
  completion; external cancellation stops them promptly. No unbounded task spawning is added:
  concurrency is bounded by `event_workers` and each worker executes one handler at a time.
- `enqueue_effectful` routes `effectful_events` non-interaction jobs through the handler queue
  instead of the shared interaction `effect_jobs` channel. Slow user event handlers therefore
  cannot occupy interaction workers, acknowledgement workers or the Gateway heartbeat/session
  loop. Existing interaction/autocomplete paths are unchanged.
- `EffectMetrics` adds event queue overflow counters (`event_queue_dropped`,
  `event_queue_evicted`, `event_queue_rejected`), drain accounting counters
  (`event_queue_cancelled`, `event_queue_discarded`) and handler timing counters
  (`handler_samples`, `handlers_slow`, `handler_total_ms`, `handler_max_ms`), merged by the
  shard supervisor and included in `RunReport.diagnostics_json()` / supervisor diagnostics.
- Graceful-completion draining is bounded by the configured `shutdown_grace_ms`: when the
  Gateway loop completes, `event_stop` is stopped with that deadline. Workers may dispatch
  queued events only until expiry, then stop dispatching, cancel cooperative in-flight work,
  and discard/account remaining queued events (`event_queue_discarded`) and unfinished work
  (`RunReport.unfinished_effect_jobs`). External cancellation stops dispatch immediately.
- Each handler execution is timed around the handler call; cancellation/timeout behavior uses
  the existing per-job `CancelSource`, timeout loop and cooperative cancellation checks.

## Deterministic tests

`handler_isolation_tests.blood` covers validated queue construction and invalid capacity
rejection, queue capacity/overflow/priority/FIFO behavior and diagnostics, RuntimeConfig
validation and metric merging, an effectful scripted Gateway run with `effectful_events=true`
proving three MESSAGE_CREATE events are enqueued/completed through the isolated queue, and a
slow-handler drain regression proving shutdown grace bounds dispatch, cancels cooperative work
and accounts cancelled/discarded/unfinished events. Existing effectful and background test
filters also pass.

## Blood runtime limitations

- Handler code remains cooperative: a handler that ignores its cancellation token can delay its
  own event worker's join at shutdown, though it cannot block Gateway heartbeat processing or
  interaction/ack workers while running.
- Event processing is asynchronous and polled; a short bounded pause (5 ms) adds idle latency
  to event dispatch, while queued events drain on graceful completion.
- Event concurrency above one intentionally trades strict cross-event ordering for throughput;
  use the default `event_workers=1` when strict FIFO order is required.
- Queue state is process-local; no cross-process handler distribution or shared queue is
  implemented in core.
