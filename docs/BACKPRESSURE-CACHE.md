# Backpressure and cache management (v0.20.0-preview)

This guide covers the additive v0.20.0-preview bounded-queue and cache-management work. It
preserves the existing `Cache`, `GatewayCache`, `StreamState` APIs and the runtime's
existing bounded acknowledgement/delivery/effect/background queues and `DeliveryMetrics`.

## Cache policies

`cache.blood` adds `CachePolicy` (`cap`, `ttl_ms`, `eviction`) and
`CacheEviction`:

- `Oldest` — historical default; oldest inserted entry is evicted first.
- `ExpiringFirst` — earliest expiry is evicted first; entries without expiry are last.
- `Lru` — least-recently-used entry is evicted first. Recency is updated by
  `Cache.lookup`, `Cache.get_touch` and the public `StreamState.cached_*` Gateway cache
  read accessors. Each tracked access advances a logical monotonic access tick beyond any
  previously observed timestamp, so LRU stays effective even when reads supply the same
  or a zero `now_ms` (as `cached_*` does to preserve historical TTL semantics).

New additive helpers:

- `Cache.new_with_eviction(cap, ttl_ms, eviction)` and `Cache.configure(policy)`;
  `Cache.new`, `get`, `put`, `remove`, `clear`, `prune` remain compatible.
  `Cache.new_with_eviction` is an unchecked constructor: callers that need the
  `CachePolicy` bounds (`cap <= 65536`, `ttl_ms <= 86400000`) must validate or use
  `Cache.configure`, which ignores out-of-range policies with no changes.
- `Cache.configure` applies `ttl_ms` only to subsequent `Cache.put` writes. Entries
  already stored keep their original `expires_ms` (including 0 = never expire) until they
  expire, are removed or are rewritten; configure does not retroactively retag or prune.
- `Cache.lookup` / `Cache.get_touch` track hit/miss counters and LRU recency; the
  immutable `Cache.get` remains available for read-only borrows without counters or
  recency changes. `StreamState.cached_*` read accessors use the tracked lookup path
  (updating hits/misses and LRU recency) while still passing `now_ms = 0` so their
  historical no-wall-clock TTL behavior is unchanged.
- `Cache.stats()` returns a `CacheStats` snapshot (entry count, cap, TTL, eviction name,
  hits, misses, puts, evictions, expirations, removals, clears and invalidations) with
  identifier-free JSON.
- TTL uses the same monotonic millisecond clock as before; `ttl_ms == 0` means no expiry
  and `cap == 0` disables storage.

## Gateway cache configuration and diagnostics

`gateway_events.blood` adds:

- `GatewayCacheConfig` with per-resource `CachePolicy` for guilds, channels, threads, roles,
  members, messages, presences, voice states, scheduled events, automod rules, invites and
  command permissions. Defaults match the historical caps and zero-TTL policy.
- `GatewayCache.configure(config)` validates bounds (`cap <= 65536`,
  `ttl_ms <= 86400000`), applies each policy and trims excess entries using that cache's
  eviction strategy. `GatewayCache.policy_config()` returns the active configuration.
- `GatewayCache.stats()` and `GatewayCache.diagnostics_json()` with cache generation,
  full-reset count, per-resource bounds/counters and aggregate totals. No cached bodies,
  tokens, guild/channel/user identifiers or payloads are emitted.
- Cache invalidation helpers now record scoped invalidations (guild/channel/message/
  presence/voice cleanup, role stripping and full clears) alongside evictions and
  expirations.

Reconnect consistency is preserved: a fresh `READY` clears the Gateway snapshot and name
caches, increments `GatewayCache.generation`/`resets` and `StreamState.cache_generation`,
and advances `rest_epoch`; `RESUMED` keeps state for replay. `StreamState.configure_cache`,
`StreamState.cache_stats()` and `StreamState.cache_diagnostics_json()` configure and
report cache policy, generation and counters for one stream/session.

## Bounded event queues and overflow policies

`backpressure.blood` adds an opt-in `BoundedEventQueue` for custom dispatch pipelines:

- `EventQueueConfig` (`cap` 1-4096, default 256; `overflow` policy) is validated before use.
- `OverflowPolicy.DropNewest` drops the incoming reference; `DropOldest` evicts the
  lowest-priority non-control reference (Event before Interaction, oldest within the
  lowest-priority class) to make room; `Reject` refuses admission with an explicit
  `QueuePushOutcome`. If only control events are queued, non-control `DropOldest` traffic
  is dropped instead of evicting a control event.
- `EventPriority` (`Control`, `Interaction`, `Event`) gives control events priority on pop
  (FIFO within each class). When full, a control event evicts the lowest-priority
  non-control queued reference if present. Control events are never evicted by non-control
  traffic; if the queue is full of control events the configured overflow policy applies so
  memory stays strictly bounded by `cap`.
- `BoundedEventQueue.configure(new_config)` validates the new config and, when the capacity
  shrinks below the current depth, trims excess entries using the same protection policy:
  lowest-priority non-control entries first (lowest priority class, oldest within class).
  Control events are preserved while any non-control entry remains; only when control
  events alone exceed the requested capacity are the oldest control events evicted. That
  forced case is tracked by the explicit `evicted_control` counter.
- Retained `kind` and `key` strings are truncated (`64`/`128` character budget, with the
  existing ellipsis helper) and event payloads/tokens are not stored by the queue.
- `BoundedEventQueue.diagnostics_json()` reports capacity, depth, high-water mark,
  saturation flag/ratio, overflow policy, accepted/popped/dropped/evicted/rejected counts,
  `evicted_control`, and counts by priority class.
- `StreamState.configure_event_queue`, `StreamState.ingest_queued` (intent-filtered ingest
  plus bounded enqueue), `StreamState.queue_diagnostics_json` and `EventQueue.remove_kind`
  / `clear` provide integration and cleanup hooks.

Existing runtime delivery/effect/background queues remain bounded and report saturation
through `DeliveryMetrics.queue_saturated`, `EffectMetrics.queue_saturated`,
`TaskMetrics.saturated` and `BackgroundJobMetrics.saturated`.

## Slow-handler classification

`HandlerBudget` (`slow_ms`, `timeout_ms`) and `SlowHandlerStats` provide deterministic
slow/timeout classification and bounded counters for custom pipelines. The effectful
runtime continues to isolate each handler with its existing per-job timeout and
`CancelControl` cancellation token; no new process or native isolation is claimed.

## Limits

- The opt-in `BoundedEventQueue` is not wired into the default Gateway loop, which keeps
  its existing urgent-ack priority channel and bounded work queues for compatibility.
- Caches and queues remain process-local; no shared/Redis store is introduced.
- No live Discord connection, credential access or external contributor code execution is
  performed by the regression suite.
