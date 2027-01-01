# Shared-state runtime integration (v0.20.0-preview third batch)

This guide documents the opt-in integration between the shared-state provider foundation and
the shard supervisor. Existing single-process supervisor and rolling-restart entry points remain
unchanged and do not require a provider.

## Provider additions

`shared_state.blood` adds coordinator-fenced rolling-restart issuance:

- `rolling_restart_issue(lease_name, owner, fence, shard_id, shard_count,
  expected_generation, now_ms)`: requires a live coordinator-role lease whose owner and fence
  match, an exact current issuance generation, and a valid shard index. Generic and shard-role
  leases are rejected as `wrong_role`. It atomically increments the issuance generation and
  records the latest shard issuance only after all rejection checks. Faults, invalid roles,
  stale/expired leases, invalid shards, stale generations and capacity rejection leave the
  generation and records unchanged.
- `rolling_restart_issue_view(shard_id)`: identifier-free latest issuance snapshot or none.
- Diagnostics add `rolling_ops` (`generation`, `issued`, `denied`).

`identify_configure`/`identify_refresh` remain coordinator-role operations with exact
generation matching; `identify_reserve` requires a matching shard-role lease and shard
assignment. Cross-role and cross-shard calls are rejected without mutating budget state.

## Opt-in shared runtime APIs

`shared_runtime.blood` adds:

- `SharedRuntimeConfig` (`owner_id`, `lease_ttl_ms`, `renew_interval_ms`,
  `coordinator_lease_name`) with validation: `lease_ttl_ms` is at least 1,500 ms (two skew
  margins plus 1,000 ms) and `renew_interval_ms` is at most `lease_ttl_ms / 3`.
- Conservative local safe-until tracking using `SHARED_RUNTIME_SKEW_MARGIN_MS` (250 ms):
  `safe_until_ms = local_receive_ms + lease_ttl_ms - margin`. Provider-authoritative time still
  governs remote expiry.
- Shard ownership helpers: `shared_acquire_shard_lease`, `shared_renew_shard_lease`,
  `shared_renew_or_mark_lost`, `shared_release_shard_lease` using shard-role leases named
  `shard:<id>` with exact `(shard_id, shard_count)` assignment.
- Coordinator helpers: `shared_rolling_coordinator_acquire` (coordinator-role lease),
  `shared_renew_rolling_coordinator` and the `RollingIssuanceGate` service seam (`Local`
  default for existing supervisors; `Shared` requires a live, confirmed coordinator-role lease
  within its local safe-until deadline and delegates to provider `rolling_restart_issue` per
  restart batch).
- `Client.run_shards_shared_state_controlled_with_transport(...)`: opt-in pure supervisor that
  acquires one ownership lease per shard before launch, renews leases from a monitor task,
  releases them on shutdown and returns `SharedRuntimeReport` with lease/renewal/loss summaries
  plus the underlying supervisor report.
- `Client.run_shards_rolling_restart_shared_state_with_transport(...)`: opt-in rolling restart
  supervisor combining shard ownership leases with coordinator-fenced batch issuance. Its
  monitor task renews both shard leases and the coordinator lease throughout initial readiness,
  long-running batches and the remaining run duration. Any issuance denial fails the rolling
  report with `issuance_denied:<reason>`; rejected issuance never advances generation.
  `SharedRuntimeReport` exposes `coordinator_owned` and `coordinator_renewals`.
- Shared de-duplication: duplicate ownership (`held`), invalid shard leases, provider faults and
  stale or invalid-role coordinator leases fail closed before sockets/permits are consumed.

## Renewal, safe-until and lease-loss behavior

- **Transient provider failure:** a renewal failure that is not definitive (for example
  `unavailable`) keeps the existing local safe-until deadline and retries at the configured
  renewal interval. A shard remains active but unconfirmed and may continue serving only within
  its safe-until window. Coordinator renewal failure marks the coordinator unconfirmed
  immediately, so new restart issuance is blocked until a renewal succeeds.
- **Recovery:** if renewal succeeds before safe-until, the lease is confirmed again, its
  safe-until advances from the new renewal receipt time, and coordinator issuance may resume
  with the same fence/owner.
- **Definitive loss:** stale ownership/fencing (`stale_owner`), expired/missing/invalid leases,
  invalid role rejection, or reaching the local safe-until deadline immediately clears
  ownership. Shard loss marks `RunControl` lease loss and prevents further issuance; coordinator
  loss blocks issuance and leaves the rolling report failed.
- `RunControl` adds per-shard `lease_lost` bits and `mark_lease_lost`/`clear_lease_lost`/
  `lease_lost`. Genuine shard lease loss clears readiness and makes `is_stopping_for_shard`
  true. Both Gateway loops check `lease_lost` before a graceful stop:

  - the socket is aborted (no 1000/1001 normal close frame),
  - `GatewaySession.invalidate_local_session()` clears session id, resume URL, app id, sequence,
    heartbeat/timer state and marks stopping so no RESUME can be attempted,
  - the run reports failed `transport_exhausted` with `close: "aborted"`, and the supervisor does
    not retry the lost shard.

## Shared IDENTIFY runtime limitation

The opt-in shared supervisor and rolling supervisor still consume the process-local `StartGate`
and Gateway `acquire_identify` path for actual Gateway IDENTIFY permits. They do **not** call
`SharedStateProvider.identify_configure`, `identify_refresh` or `identify_reserve`. The shared
IDENTIFY budget provider contract is implemented and contract-tested in `shared_state.blood`,
but wiring it into Gateway permit consumption is deferred. Do not treat the shared runtime
entry points as cross-process IDENTIFY coordination today.

## Deterministic simulations

`shared_runtime_tests.blood` covers ownership acquisition/duplicate rejection/renew/expiry/
takeover/release, safe-until transient outage recovery and permanent outage loss at deadline,
local session invalidation, Gateway lease-loss abort/readiness clearing, coordinator renewal
through temporary outage recovery, stale-fencing and expired-ownership rejection, coordinator
issuance gate expiry denial, coordinator TTL shorter than rolling duration, long initial
readiness renewal, prevention of issuance after ownership loss, shared supervisor lease
acquisition/renewal/release, duplicate ownership/provider fault fail-closed behavior, and
shared rolling restart issuance through the coordinator fence.

## Limits

- `SharedStateStore`/`SharedStateProvider.Memory` is single-process deterministic simulation.
  No production cross-process operation is claimed; a real deployment needs an external
  provider package implementing the provider contract over shared durable storage.
- Lease renewal uses caller/injected clock time and a local 250 ms skew safety margin. The
  in-memory provider does not enforce broader provider/local clock-skew validation beyond
  caller-supplied `now_ms`.
- Lease-loss handling aborts and clears local session state rather than transferring resume
  credentials; a replacement owner starts a fresh IDENTIFY within the budget.
- The opt-in shared runtime APIs currently cover the pure non-effectful supervisor/rolling
  path and still use the local `StartGate` for IDENTIFY permits; effectful shared runtime
  integration and shared IDENTIFY permit wiring remain separate work.
