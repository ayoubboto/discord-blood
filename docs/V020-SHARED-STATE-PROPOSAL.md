# v0.20 second batch: shared-state and multi-process architecture proposal

Status: architecture proposal only. No shared-state, Redis, database or native dependency is
introduced by the first v0.20.0-preview batch or by this document. The default SDK remains
Blood-only and in-process.

## Goals and constraints

- Allow several bot processes (one or more shard workers per process) to coordinate
  safely without changing existing single-process APIs or requiring external services.
- Keep every external store/coordinator behind an optional provider seam. Core `bdiscord`
  ships only interfaces, deterministic in-memory providers and contract fixtures.
- Preserve contributor PR #21 work on rate-limit scopes. This proposal deliberately does
  not modify `apps/bdiscord/limits.blood`, `apps/bdiscord/ratelimit.blood` or
  `apps/bdiscord/limits_tests.blood`; shared rate limiting must layer over PR #21's
  global/shared/user/webhook-route and reservation-refund semantics rather than duplicate
  them.
- No live Discord operation, credential access or external-store integration test is part
  of the first batch.

## Existing extension points

| Area | Existing in-process seam | Proposed shared layer |
| --- | --- | --- |
| IDENTIFY budget | `StartGate` channel, `gate_identify_snapshot` | Lease-fenced shared budget service |
| Shard supervision | `ShardSupervisorConfig`, `ShardClientFactory`, per-shard tasks | Shard ownership leases and assignment table |
| Shard health | `ShardHealthTracker`, `ShardSupervisorReport.health` | Heartbeat publication and stale-owner detection |
| Rolling restart | `RollingRestartState`, `rolling_restart_schedule` | Leader-owned restart windows with fencing |
| REST rate limits | `RateLimits` service and shared in-process book | Shared reservation/refund store adapter |
| Scheduler | `BackgroundScheduler` and `StateBackend` | Optional leader lease for shard-zero-equivalent jobs |
| Cache/state | `GatewayCache`, `StreamState`, `StateBackend` | Optional versioned shared cache/state provider |
| Transport | `GatewayTransport` service, `GatewayEvent.Text` | Compression-capable transport only if available |

## 1. Cross-process shard coordination

### Provider contract

Introduce an optional service interface in core (no network implementation):

- `SharedLeaseStore` with `try_acquire(name, owner, ttl_ms, now_ms)`, `renew`, `release`,
  `get(name, now_ms)` returning an owner/fencing-token/expiry record.
- Compare-and-swap is required for lease acquisition/renewal; a stale owner must never
  renew after expiry (fencing token increases on each acquisition).
- Clock source is injected; stores that use wall clocks must return server/authoritative
  time or expose a skew bound. Local monotonic time is used for sleep/backoff.

### Coordination model

1. **Coordinator lease:** one process holds a bounded leader lease for assignment and
   rolling-restart decisions. Shard workers never assume leadership from local state alone.
2. **Shard ownership:** a shard assignment row maps `shard_id -> owner_id, lease_token,
   gateway_session_hint, updated_ms`. A worker starts a shard only with a valid lease; lease
   loss triggers cooperative shutdown via `RunControl.stop_with_deadline`.
3. **Shared IDENTIFY budget:** a `SharedIdentifyBudget` tracks remaining session starts,
   reset window, max concurrency buckets and per-bucket next-slot timestamps. Reservation is
   a CAS operation returning a grant + fencing generation, or a wait-until timestamp. A
   refresh from `GET /gateway/bot` applies only if its captured generation still matches
   (preserving `StartGate` generation safety). RESUME consumes no permit.
4. **Health and rolling restart:** workers publish `ShardHealth` heartbeats; the leader
   derives stale/restarting/failed states from expiry. `RollingRestartState` batches are
   executed one batch at a time using leases; a lost leader stops issuing windows while
   workers finish their current bounded shutdown.
5. **Fallback:** when no provider is supplied, existing process-local `StartGate`,
   supervisor and `RollingRestartState` behavior is unchanged (single process, no
   election).

### Failure behavior

- Lease loss is treated like cooperative stop with a bounded grace deadline.
- Duplicate shard starts are suppressed by lease ownership; if a split-brain attempt is
  detected, the lower fencing token loses and closes its socket without RESUME credentials.
- No exactly-once event processing is claimed; cache replay/dedupe remains bounded and
  process-local unless a provider explicitly supports durable idempotency.

## 2. Shared rate-limit coordination

PR #21 (`fix/ratelimit-scope`, head `1aaf71b1...`) already improves the in-process REST
book: `X-RateLimit-Scope` global/shared handling, webhook route keys by id, and
reservation-epoch refund behavior. Shared coordination must preserve those semantics.

### Adapter design

- Keep the existing `RateLimits` service as the call-site API. Add an optional backing
  adapter (for example `RateLimits.Provider`) that implements atomic
  `reserve(method, path, now_ms, timeout_ms)`, `complete(reservation, reply, now_ms)`,
  `complete_ambiguous`, `cancel`, `observe`, `wait` and a diagnostics snapshot.
- Route keys and categories must come from the same helper PR #21 establishes (global,
  shared, user, interaction, webhook by id). Do not fork a second route-key normalizer.
- Reservations carry an epoch/generation so a delayed 429/refund cannot restore a permit
  after a newer global/shared reset (PR #21's reservation-epoch behavior extended across
  processes).
- Store **deadlines/blocked-until timestamps and remaining-bucket counters**, not response
  bodies, tokens, request paths containing webhook secrets, or user identifiers. Webhook
  routes use the same sanitized route key as the local book.
- Fail policy is explicit per deployment: fail-open for read-only waits or fail-closed with
  a bounded local fallback; ambiguity after a transport failure follows existing
  `complete_ambiguous` no-auto-retry rules.
- Clock skew: callers pass an injected now/fence; providers that use server time should
  return it. A wait is always clamped to the request deadline and handler cancellation.

### Integration order with PR #21

1. Review/freeze PR #21's in-process scope and route-key behavior without modifying its
   branch.
2. Add provider interface and in-memory provider behind feature-neutral `RateLimits`
   wrapper in a separate PR.
3. Add an adapter over PR #21's logic only after its semantics are accepted; contract tests
   cover global/shared/user/webhook route keys and stale-refund rejection across simulated
   processes.
4. No Redis/database client is added to core; concrete store packages are optional.

## 3. Pluggable shared-state providers

Proposed optional provider packages (outside core dependencies):

- **Shared key/value contract:** `get(key, now_ms)`, `put(key, value, ttl_ms, cas_token)`,
  `delete`, `cas`, `scan_prefix` if needed, plus bounded size/value limits.
- **State domains:** shard leases/assignments, IDENTIFY budget, rate-limit buckets,
  leader election/scheduler leases, optional bounded cache snapshots and durable
  interaction/webhook dedupe. All values are JSON with bounded byte limits and explicit
  schema/version fields.
- **No mandatory dependency rule:** core compiles and passes tests with only an in-memory
  provider. Store packages (for example file-backed, Redis-compatible HTTP/TCP, or managed
  database adapters) are separately versioned optional packages and must not alter core
  package caps or lockfile requirements for existing users.
- **Contract test kit:** synthetic multi-process simulation using in-memory CAS with
  injected failures (timeouts, stale reads, lease expiry, clock skew, partial writes),
  secret-scanning diagnostics and bounded-memory assertions. Providers must pass the same
  suite before being documented as supported.
- **Security/operations:** credentials remain provider-configured and redacted; diagnostics
  expose counters and capabilities only; no live operations in core tests.

## 4. Gateway compression feasibility

Current status: not technically available in core. `http.WsConn` exposes no WebSocket
compression negotiation, the SDK sends `?v=10&encoding=json` without a `compress`
parameter, and `GatewayTransport` maps only text messages to `GatewayEvent.Text` while
ignoring binary frames as `Other`. Discord's Gateway supports payload compression
(`zlib-stream` and zstd-stream variants where offered), which requires negotiation and a
stream decoder.

Feasible path:

1. **Upstream capability request:** transport/compiler support for negotiated
   permessage-deflate or explicit stream compression and binary WebSocket frames.
2. **Transport seam:** add a backward-compatible `GatewayEvent.Binary { bytes }` (or a
   compression capability query) and an injectable decoder interface so tests can use
   synthetic compressed frames offline.
3. **SDK decoder:** bounded zlib/zstd stream decoding with maximum decompressed frame size,
   per-connection reset, partial-frame handling and explicit failure classification
   (`Protocol`/`Transport`, reconnect with fresh/resume rules matching existing session
   logic). Query `compress=zlib-stream` only after negotiation is observed.
4. **Rollout:** opt-in, default remains `encoding=json` until transport support and tests
   exist; no compression claim is made before then. Zstd is only proposed if the
   transport exposes it; no native dependency is added to core.

## Proposed integration order and gates

1. First batch PRs (#50 gateway reliability, #51 sharding/shutdown, #52 cache/backpressure)
   reviewed independently and consolidated at milestone time.
2. Core shared-state/lease interfaces plus deterministic in-memory provider and fault
   injection tests (no external dependency).
3. PR #21 scope semantics reviewed/landed; then shared rate-limit adapter layered over the
   accepted route-key/scope behavior with stale-refund and multi-process contract tests.
4. Shared shard coordinator/election and shared IDENTIFY budget integrated behind the
   existing single-process fallback; rolling restart and health use leash fencing.
5. Optional store provider packages and documentation/contract suite.
6. Compression only after transport/compiler capability exists; otherwise remains an
   explicitly documented limitation.

## Open questions

- Lease TTL and heartbeat budgets for large shard counts (tens of shards per process) and
  behavior when a provider is temporarily unavailable.
- Whether durable cache snapshots are worth the consistency cost versus rebuilding from
  Gateway READY/resume.
- Provider security model and allowed optional transport dependencies (no decision to add
  native code or mandatory services to core).
