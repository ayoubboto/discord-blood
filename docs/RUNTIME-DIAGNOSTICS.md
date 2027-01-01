# Unified runtime diagnostics (v0.20.0-preview second batch)

`observability.blood` provides one bounded, secret-free structured diagnostics API combining
the runtime signals added across the v0.20 batches. It is additive and does not replace
`RunReport.diagnostics_json()`, `ShardSupervisorReport.diagnostics_json()` or the stream/cache
diagnostic helpers.

## Public API

- `RuntimeObservability.new()`
- `RuntimeObservability.from_run(report, control, now_ns)`: combines a `RunReport` with
  cooperative shutdown state via `ShutdownReport`.
- `RuntimeObservability.from_supervisor(report, control, now_ns)`: aggregates per-shard
  reliability counters, sums unfinished work for shutdown diagnostics, and carries shard health,
  rolling-restart status and the final IDENTIFY budget snapshot.
- `attach_stream(state)`, `attach_event_queue(queue)`, `attach_cache_stats(stats)`: attach
  stream cache/queue metadata without exposing cached values or event payloads.
- `RuntimeObservability.json()`: bounded JSON document with schema
  `discord-blood-runtime-diagnostics-v1`.

`RuntimeQueueMetrics` / `GatewayCacheStats.json()` expose queue and cache sections directly
when needed.

## JSON sections

| Section | Contents |
| --- | --- |
| `gateway` | Existing Gateway connection/ready/ACK/resume counters |
| `reliability` | Heartbeat ACK/RTT aggregates, ready latency, duplicate events, reconnects/backoff and failure-class counts |
| `heartbeat` | Explicit heartbeat sent/acked/missed and RTT average/max/last |
| `delivery`, `tasks`, `effect`, `background`, `presence` | Existing bounded-worker counters plus saturation/overflow counters; `effect` includes event queue dropped/evicted/rejected/cancelled/discarded; `presence` includes application successful/reserved/attempted/failed and outbound-blocked counters |
| `handler` | Handler timing samples, slow-handler count, total/max milliseconds |
| `queues` | Delivery/effect/task/background saturation, handler queue dropped/evicted/rejected/cancelled/discarded and attached stream event queue capacity/depth/high-water/dropped/evicted/evicted-control/rejected |
| `shutdown` | Bounded shutdown request/deadline/expiry, elapsed, unfinished work, worker-failure, task-termination guarantee and cleanup flags |
| `identify_budget` / `rolling` | Shared IDENTIFY budget snapshot and rolling-restart execution status |
| `health` | Up to 64 secret-free `ShardHealth` records (plus `health_count`) |
| `stream` | REST cache epoch, cache generation, READY count |
| `cache` | Availability flag and cache policy/counter statistics (no cached values) |

## Safety and bounds

- No transcript, token, session id, resume URL, event payload, cached value or request path is
  ever serialized by `RuntimeObservability.json()`.
- Health output is capped at the SDK shard maximum (64); all other strings are fixed labels or
  redacted error labels from rolling/shutdown diagnostics.
- Counters are fixed-size integers; bounded queue/cache metadata is numeric only.

## Tests

`observability_tests.blood` verifies combined run diagnostics (heartbeat/reliability, queues,
cache stats, handler timing, shutdown unfinished/worker-failed state), new effect/presence/
stream/drain counters, supervisor aggregation (health, rolling, budget, aggregated reliability
with sampled latency preserved when empty shards follow, shutdown), secret-free output and
bounded JSON size for 64 shards. The JSON schema tag remains
`discord-blood-runtime-diagnostics-v1` with additive counter fields only.

## Limits

- This API reports process-local snapshots; cross-process aggregation requires a future
  external provider/consumer of shared state.
- RuntimeObservability is an assembly layer over existing snapshots; it does not add new live
  background telemetry exporters or services.
