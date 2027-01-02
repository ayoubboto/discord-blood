# v0.20 second batch: shared-state and multi-process architecture proposal

Status: architecture proposal only. No shared-state, Redis, database or native dependency is
introduced by the first v0.20.0-preview batch or by this document. The default SDK remains
Blood-only and in-process. The second-batch foundation is a deterministic single-process
simulation of the provider contract, not cross-process coordination.

## Goals and constraints

- Allow several bot processes (one or more shard workers per process) to coordinate safely
  without changing existing single-process APIs or requiring external services.
- Keep every external store/coordinator behind an optional provider seam. Core `bdiscord`
  ships only interfaces, deterministic in-memory providers and contract fixtures.
- Base all shared rate-limit and coordination semantics solely on our own SDK source
  (`apps/bdiscord/rate_limits.blood`, `apps/bdiscord/limits.blood`,
  `apps/bdiscord/ratelimit.blood`), our own milestone plan and official Discord API
  documentation. Core work depends only on our own SDK source, our own milestone plan and
  those official docs. Any missing rate-limit scope, webhook-route or global-429 behavior
  is tracked as our own work (see section 2).
- No live Discord operation, credential access or external-store integration test is part
  of this proposal.

## Existing extension points

| Area | Existing in-process seam | Proposed shared layer |
| --- | --- | --- |
| IDENTIFY budget | `StartGate` channel, `gate_identify_snapshot` | Lease-fenced shared budget service (reserve/refresh require a live lease owner + fence) |
| Shard supervision | `ShardSupervisorConfig`, `ShardClientFactory`, per-shard tasks | Shard ownership leases and assignment table |
| Shard health | `ShardHealthTracker`, `ShardSupervisorReport.health` | Heartbeat publication and stale-owner detection |
| Rolling restart | `RollingRestartState`, `rolling_restart_schedule` | Coordinator-lease-fenced restart windows with ownership checks |
| REST rate limits | `RateLimits` service and shared in-process book | Shared reservation/refund store adapter over the same semantics |
| Scheduler | `BackgroundScheduler` and `StateBackend` | Optional leader lease for shard-zero-equivalent jobs |
| Cache/state | `GatewayCache`, `StreamState`, `StateBackend` | Optional versioned shared cache/state provider |
| Transport | `GatewayTransport` service, `GatewayEvent.Text` | Compression-capable transport only if available |

## 1. Cross-process shard coordination

### Provider contract

Introduce an optional service interface in core (no network implementation):

- `SharedLeaseStore` with `try_acquire(name, owner, ttl_ms, now_ms)`, `renew`,
  `release`, `get(name, now_ms)` returning an owner/fencing-token/expiry record.
- Compare-and-swap is required for lease acquisition/renewal; a stale owner must never
  renew after expiry. Every successful acquisition returns a new monotonic fencing token;
  renewal and release must present both the current owner and current fence.
- Lease names, owners and TTLs are bounded (proposed: name/owner 128 bytes, TTL 1 ms to
  1 hour, default lease TTL 15,000 ms with renewal at least every 5,000 ms).
- Clock source is injected. Shared expiry, bucket spacing and cooldown calculations use
  authoritative provider time (`now_ms` supplied by or returned from the provider); local
  monotonic time is used for sleep/backoff and local safety margins. The concrete
  clock-skew bound and fail-closed behavior are specified below.

### Coordination model

1. **Coordinator lease:** one process holds a bounded leader lease for assignment and
   rolling-restart decisions. Shard workers never assume leadership from local state alone.
   Leadership is proven by the live coordinator lease `(owner, fence)` at authoritative
   provider time.
2. **Shard ownership:** a shard assignment row maps
   `shard_id -> owner_id, lease_name, lease_fence, updated_ms` and may carry a non-secret
   `gateway_session_hint` only. Raw session credentials, resume tokens and session IDs are
   never stored in shared state. A worker starts a shard only with a live shard lease whose
   fence matches the assignment row.
3. **Shared IDENTIFY budget:** a `SharedIdentifyBudget` tracks remaining session starts,
   reset window, max concurrency buckets and per-bucket next-slot timestamps (5100 ms
   spacing). Reservation is a single atomic provider operation that:
   - requires the caller's live shard ownership lease `(owner, lease_name, lease_fence)`
     for the target `shard_index`, verified against the current lease record and assignment
     at authoritative time;
   - rejects missing, expired or stale-fence callers (`stale_owner`, `expired`,
     `missing_lease`) without consuming a permit or incrementing the budget generation;
   - checks the captured expected budget generation, remaining permits and bucket slot;
   - on success consumes one permit, advances the bucket slot by 5100 ms, increments the
     generated permit/budget generation and returns the grant with `fence`, `generation`
     and `at_ms`.

   A refresh from `GET /gateway/bot` requires a live coordinator lease `(owner, fence)` and
   applies only when the caller's expected budget generation still matches (preserving
   `StartGate` generation safety). A stale coordinator or stale generation cannot overwrite
   the budget. RESUME consumes no IDENTIFY permit and does not call the reservation
   operation.
4. **Health and rolling restart:** workers publish `ShardHealth` heartbeats; the leader
   derives stale/restarting/failed states from expiry. `RollingRestartState` batches are
   executed one batch at a time. Every restart-issuance call must present the live
   coordinator lease `(owner, fence)` and is accepted only if that fence is still current
   and unexpired at authoritative time; a stale or expired coordinator cannot issue new
   windows. Each restarted shard must also hold its live shard ownership lease (or acquire
   it through the coordinated handoff) before starting. A lost leader stops issuing windows
   immediately while workers finish their current bounded shutdown.
5. **Fallback:** when no provider is supplied, existing process-local `StartGate`,
   supervisor and `RollingRestartState` behavior is unchanged (single process, no
   election).

### Failure behavior, lease loss and clock skew

- **Renewal failure before local expiry:** if a renewal call times out or the provider is
  temporarily unavailable while the lease is still safely unexpired locally, retry renewal
  with bounded backoff no slower than every `ttl/3`. The worker stops starting new shards,
  stops issuing new rolling-restart windows and stops requesting new IDENTIFY permits
  immediately, because those operations require a confirmed live lease. An already-open
  Gateway socket may continue serving only within the unexpired lease window (bounded by
  the skew safety margin below) so a brief provider blip does not cause unnecessary
  disruption. At the local safe-until deadline it is treated as lease loss. Completion
  updates for operations already reserved or sent are best-effort and must remain
  fenced/idempotent.
- **Explicit loss:** a renewal/release rejection (`expired`, `stale_owner`, `missing`), a
  lease view showing another owner/fence, or reaching the local safe-until deadline enters
  lease-loss shutdown immediately.
- **Lease-loss socket behavior (default):** on lease loss, the stale owner aborts its
  Gateway socket via `GatewayTransport.abort` and does **not** send a normal close frame
  (1000/1001), because a normal close invalidates the Discord session. It must not send
  RESUME. It clears its local session state (`session_id`, sequence, resume URL and local
  resume hints) so the stale worker cannot resume or reuse credentials, cancels in-flight
  effect/background work, and stops new REST sends except best-effort completion updates
  for requests already reserved/sent. Because resume credentials are never written to
  shared state or transferred, the next owner defaults to a fresh IDENTIFY (consuming the
  shared budget); aborting without credentials preserves Discord's session without letting
  the stale owner use it. A planned rolling restart or cooperative stop while the lease is
  still valid may use the existing graceful close path (1000), releasing the lease only
  after the socket is closed or aborted. Any lease loss uses abort + local clear.
- **Split brain:** the lower/smaller fencing token loses. If it detects a newer fence, or
  the provider detects its stale fence, it follows the lease-loss behavior above; the
  provider rejects its renew, release, reservation, refresh and restart-issuance attempts.
- **Clock-skew bounds:** default `max_clock_skew_ms = 250` (configurable, validated to at
  most 5,000 ms; a lease TTL must be at least `2 * max_clock_skew_ms + 1,000` ms). A worker
  computes its local safe-until as `monotonic_receive_time + ttl_ms - max_clock_skew_ms`
  and renews well before it. Provider-authoritative time governs lease expiry, IDENTIFY
  bucket spacing, reset windows and rate-limit deadlines so local skew cannot shorten the
  5100 ms spacing or extend a lease. If the provider reports time that disagrees with the
  local clock by more than the bounded margin, or time moves backwards, new reservations
  and restart issuance fail closed and the lease is treated as untrusted at safe-until.
  All waits sleep outside provider locks using local monotonic time and are clamped to the
  request deadline and cancellation signal.
- **Identifier-free diagnostics:** lease/identify/restart diagnostics expose counters,
  fences/tokens only where needed for a caller's own grant, and provider status. Owners,
  session identifiers, tokens and cached values are never emitted.
- **Completion semantics:** no exactly-once event processing is claimed; cache
  replay/dedupe remains bounded and process-local unless a provider explicitly supports
  durable idempotency. State CAS carries versions/fences; stale writes are rejected.
  Already-consumed IDENTIFY permits remain consumed, and `complete`/`complete_ambiguous`
  never refund REST capacity.

## 2. Shared rate-limit coordination

All shared rate-limit behavior is derived from our own SDK and official Discord API
documentation.

### Current SDK semantics to preserve

`rate_limits.blood`, `limits.blood` and `ratelimit.blood` already define the local model:

- **Separate books:** `RateLimitState` holds independent `bot`, `interactions` and
  `webhooks` `RateBook`s so a bot-wide pause never blocks interaction callbacks and webhook
  edits never consume interaction-callback capacity. `rate_limit_category(path)` selects
  `interaction` for `/interactions/...`, `webhook` for `/webhooks/...` and `bot`
  otherwise.
- **Bounded state:** each `RateBook` keeps `global_until`, a bounded route-to-bucket cache
  (cap 256, TTL 600,000 ms), a bounded deadline cache (cap 256, TTL 0 with the deadline in
  the value), at most `RATE_BUCKET_CAP` (256) `RateBucket` records and at most
  `RATE_IN_FLIGHT_CAP` (1,024) `RateInFlight` records. A fixed 1,000 ms global pacing
  window defaults to 50 requests per second (`global_limit`). Every bucket and reservation
  carries an epoch.
- **Sanitized route keys:** the local `route_key(method, path)` helpers strip query
  strings, collapse interaction/webhook prefixes, replace numeric IDs after path position
  2 with `:id` and stop at `reactions`. `major_key` extracts `guilds/<id>` or
  `channels/<id>`. Bucket mappings use `${major_key}#${r.bucket}`. Tokens, query strings
  and request bodies are never stored in keys. `RateLimit` parses `X-RateLimit-Bucket`,
  `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset-After`, `Retry-After`,
  `X-RateLimit-Global` and `X-RateLimit-Scope`; wait selection prefers `Retry-After`, then
  body `retry_after`, then 1,000 ms.
- **Reservation/refund rules:** `RateBook.reserve(method, path, now_ms, deadline_ms)`
  atomically checks legacy route/global waits, the global pacing window, bucket
  known/remaining/reset state, one-probe-in-flight for unknown routes/buckets and the
  in-flight cap. A grant decrements known remaining, increments in-flight, and records a
  reservation ID, route key, bucket key, epoch, window start and deadline. Callers must
  not send HTTP unless granted. `complete` never refunds capacity; it reconciles headers
  with minimum remaining and epoch guards so late replies cannot restore capacity, and
  records 429/global or exhaustion deadlines. `complete_ambiguous` never refunds and only
  releases in-flight state. `cancel` is the only refund path and is valid only before any
  HTTP request is sent (same bucket epoch and global window). `observe` remains the
  legacy header-only update path. `diagnostics_json` exposes counts and global-wait flags,
  never route keys, tokens or payloads.
- **Known gaps tracked as our own work:** the current `RateLimit.scope` header is parsed
  but `RateBook` does not yet branch on `user`/`global`/`shared` scopes; interaction and
  webhook paths currently collapse to `METHOD/callback` without per-webhook-ID identity;
  and global/shared 429 expiry handling can be tightened. These must be specified against
  official Discord documentation and implemented in our SDK with regression tests before or
  alongside the shared adapter. They are not dependencies on any external branch.

### Adapter design

- Keep the existing `RateLimits` service and `rate_limit_acquire` as the call-site API.
  Add an optional backing adapter (for example `RateLimits.Provider`) implementing atomic
  `reserve(method, path, now_ms, deadline_ms)`, `complete(reservation, reply, now_ms)`,
  `complete_ambiguous`, `cancel`, `observe`, `wait` and a diagnostics snapshot. The
  provider returns the same `RateReservation` shape plus provider-owned reservation
  ID/epoch/fence context.
- Route keys and categories must come from the same own-SDK helper (`rate_limit_category`,
  `route_key`, `major_key`, extended for any webhook/scope work we add); do not fork a
  second route-key normalizer. Any future per-webhook-ID key must still omit tokens and
  query strings.
- Store only **deadlines/blocked-until timestamps, remaining bucket counters, global
  pacing state and in-flight reservation IDs/epochs**. Never store response bodies,
  tokens, request paths containing webhook secrets, query strings or user identifiers.
- Preserve per-category separation, sanitized keys, global pacing/429 handling, in-flight
  limits, epoch-protected completion and the complete/ambiguous/cancel refund rules above
  across processes. A delayed 429 or completion from an older epoch cannot restore a
  permit after a newer reset; provider operations must be atomic (CAS/transaction).
- The adapter must expose provider error/degraded state as explicit results so callers
  apply the fail-closed table below instead of silently sending without coordination.

### Failure defaults and deadline/cancellation

These are the default behaviors; explicit per-deployment overrides are allowed only where
marked and must be documented and bounded.

| Operation | Provider unavailable / error default | Deadline / cancellation behavior |
| --- | --- | --- |
| Lease acquire | Fail-closed: no lease, no shard start | Return failure at deadline; no state mutation |
| Lease renew | Retry bounded until local safe-until; stop new permits/restarts; at safe-until lease-loss abort + local session clear | Cancellation enters cooperative shutdown immediately |
| Lease release | Best-effort bounded retry; otherwise rely on expiry; never block shutdown | Stop waiting at grace deadline |
| IDENTIFY configure/refresh/reserve | Fail-closed: no permit, no refresh, no configure; stale owner/fence or stale generation rejected without consuming budget | Wait loops clamp to caller deadline/cancellation; a granted-but-unsent permit is conservatively consumed (no automatic refund) |
| Rolling-restart issuance | Fail-closed: no new window issued | Stop issuing immediately on cancel/lease loss |
| Rate-limit reserve/wait | Fail-closed: do not send HTTP when coordination cannot be confirmed or the wait cannot fit. Optional bounded local fallback is off by default and, if enabled, only for explicitly configured non-critical/read paths with a bounded window | Sleeps outside locks; wait clamped to request deadline and handler cancellation; cancellation before send calls `cancel` if possible, otherwise leaves capacity conservatively consumed |
| Rate-limit complete | Best-effort idempotent update; failure never refunds capacity and never triggers automatic retry of a possibly-sent mutation | Ambiguous transport outcomes use `complete_ambiguous` semantics |
| Rate-limit cancel | Best-effort idempotent; failure leaves capacity conservatively consumed | Bounded by shutdown grace |
| Observe / snapshot / diagnostics | Fail-open for observability (return degraded counters/local snapshot); never block sending/serving | Never stores or emits secrets |

Sleeping waits must not hold a provider lock. Shutdown, cancellation and request
deadlines always bound coordination waits. Automatic retries of possibly-sent mutating HTTP
requests remain prohibited.

## 3. Pluggable shared-state providers

Proposed optional provider packages (outside core dependencies):

- **Shared key/value contract:** `get(key, now_ms)`, `put(key, value, ttl_ms, cas_token)`,
  `delete`, `cas`, `scan_prefix` if needed, plus bounded size/value limits.
- **State domains:** shard leases/assignments, shared IDENTIFY budget and rolling-restart
  issuance records, rate-limit buckets/deadlines/in-flight epochs, leader election/scheduler
  leases, optional bounded cache snapshots and durable interaction/webhook dedupe. All
  values are JSON with bounded byte limits and explicit schema/version fields.
- **No mandatory dependency rule:** core compiles and passes tests with only an in-memory
  provider. Store packages (for example file-backed, Redis-compatible HTTP/TCP, or managed
  database adapters) are separately versioned optional packages and must not alter core
  package caps or lockfile requirements for existing users.
- **Contract test kit:** synthetic multi-process simulation using in-memory CAS with
  injected failures (timeouts, stale reads, lease expiry, clock skew, partial writes), stale
  fence/owner attempts, idempotent completion, secret-scanning diagnostics and
  bounded-memory assertions. Providers must pass the same suite before being documented as
  supported.
- **Security/operations:** credentials remain provider-configured and redacted;
  diagnostics expose counters and capabilities only; no live operations in core tests.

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

## Relationship to the implemented second-batch foundation

**Third-batch status note:** this section preserves the second-batch foundation gaps as
architectural history. The lease-gated IDENTIFY configure/refresh/reserve operations,
coordinator-fenced rolling-restart issuance, opt-in shared-state runtime integration and
in-memory shared rate-limit provider foundation are now implemented and documented in
[SHARED-STATE-FOUNDATION.md](SHARED-STATE-FOUNDATION.md),
[SHARED-STATE-RUNTIME.md](SHARED-STATE-RUNTIME.md) and
[SHARED-RATE-LIMITS.md](SHARED-RATE-LIMITS.md). Production cross-process providers, clock-skew
enforcement beyond caller-supplied time, effectful shared runtime integration and compression
are deferred.

The second-batch foundation (`apps/bdiscord/shared_state.blood`,
`apps/bdiscord/shared_state_tests.blood`, `docs/SHARED-STATE-FOUNDATION.md`) implements the
single-process reference contract:

- `SharedStateProvider` service with fenced `lease_acquire`/`lease_renew`/`lease_release`/
  `lease_view`, `identify_configure`/`identify_refresh`/`identify_reserve`/`identify_view`,
  dedicated scheduler-leadership leases, bounded versioned TTL key/value state and
  identifier-free diagnostics.
- `SharedStateStore` is a bounded, mutex-protected in-memory store with monotonic fencing
  tokens, owner+fence renewal/release checks, stale-owner rejection, 5100 ms IDENTIFY bucket
  spacing, generation-checked refresh, fail-closed fault injection and `provider:
  "in_memory_simulation"` diagnostics. Core remains Blood-only.

**In-memory simulation versus a real distributed provider:** sharing one
`SharedStateStore` handle coordinates tasks within a single process only. It is a
deterministic simulation of multiple logical workers for contract tests, not actual
cross-process locking, durability or network coordination. A real multi-process deployment
requires an external provider package implementing `SharedStateProvider` over shared
storage; core does not bundle or require that package.

**Gaps to close as our own work (no external dependency):**

1. `identify_reserve(shard_index, expected_generation, now_ms)` and
   `identify_refresh(remaining, reset_after_ms, expected_generation, now_ms)` do not yet
   accept or verify a lease owner/name/fence. They must be extended so reserve requires a
   live shard ownership lease and refresh requires a live coordinator lease; stale or
   expired callers must be rejected without consuming permits or changing budget.
2. `identify_configure` is not yet coordinator-lease-gated; bootstrap/configuration should
   require a live coordinator lease fence so stale processes cannot reset the shared budget.
3. The foundation has no rolling-restart issuance operation; add one that atomically checks
   the live coordinator lease fence at authoritative time and rejects stale issuers.
4. There is no shared rate-limit provider or adapter yet; `RateLimitState`/`RateBook`
   remain process-local. The own-SDK semantics and failure defaults above guide that work.
5. The in-memory store does not enforce clock-skew bounds beyond caller-supplied `now_ms`,
   has no cross-process transport/durability and does not wire lease-loss socket
   abort/session-clear behavior into existing `run_shards_*` APIs. Those integration
   changes must preserve the unchanged single-process fallback.
6. Scheduler leadership uses a dedicated fenced lease; coordinator/leader authority for
   assignment and rolling restarts must be explicit and fenced, not inferred from scheduler
   state or local ownership.

## Proposed integration order and gates

1. Complete independent review and corrections of the first-batch work (gateway
   reliability, sharding/shutdown, cache/backpressure) and this updated proposal; keep the
   consolidated candidate separate from publication.
2. Shared-state/lease foundation with deterministic in-memory simulation and contract tests
   (second batch); close the gaps above: lease-fenced IDENTIFY reserve/refresh/configure,
   coordinator-fenced rolling-restart issuance, outage/skew/split-brain tests.
3. Own rate-limit baseline in the SDK: complete and test scope/global-429/webhook-route
   behavior against official Discord documentation, then add the optional provider seam and
   deterministic in-memory multi-worker simulation preserving own `RateBook` rules.
4. Integrate shared coordinator lease, shard ownership leases, shared IDENTIFY budget and
   fenced rolling restarts behind the existing single-process fallback; implement lease-loss
   abort + local session clear and the failure-default table in Gateway/supervisor paths.
5. Optional external store provider packages and the shared contract suite (outside core
   dependencies); no mandatory service or native dependency in core.
6. Compression only after transport/compiler capability exists; otherwise remains an
   explicitly documented limitation.

## Open questions

- Lease TTL/renewal tuning for large shard counts (tens of shards per process); any tuning
  must keep TTL >= `2 * max_clock_skew_ms + 1,000` ms and renew at least every `ttl/3`.
- Whether durable cache snapshots are worth the consistency cost versus rebuilding from
  Gateway READY/resume.
- Provider security model and allowed optional transport dependencies (no decision to add
  native code or mandatory services to core).
- Whether an explicit secure session-handoff design is worth adding later for planned
  transfers; raw resume credentials remain memory-local and are never stored in shared
  state.
