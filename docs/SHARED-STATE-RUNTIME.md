# Shared-state runtime integration (v0.20.0-preview third batch)

This guide documents the opt-in integration between the shared-state provider foundation and
the shard supervisor. Existing single-process supervisor and rolling-restart entry points remain
unchanged and do not require a provider.

## Provider additions

`shared_state.blood` adds coordinator-fenced rolling-restart issuance:

- `rolling_restart_issue(lease_name, owner, fence, shard_id, shard_count,
  expected_generation, now_ms)`: requires a live coordinator lease whose owner and fence match,
  an exact current issuance generation, and a valid shard index. It atomically increments the
  issuance generation and records the latest shard issuance. Faults, stale/expired leases,
  invalid shards and stale generations fail closed without consuming generation/records.
- `rolling_restart_issue_view(shard_id)`: identifier-free latest issuance snapshot or none.
- Diagnostics add `rolling_ops` (`generation`, `issued`, `denied`).

`identify_configure`/`identify_refresh` remain lease-gated coordinator operations with exact
generation matching; `identify_reserve` remains shard-lease fenced.

## opt-in shared runtime APIs

`shared_runtime.blood` adds:

- `SharedRuntimeConfig` (`owner_id`, `lease_ttl_ms`, `renew_interval_ms`,
  `coordinator_lease_name`) with validation.
- Shard ownership helpers: `shared_acquire_shard_lease`, `shared_renew_shard_lease`,
  `shared_renew_or_mark_lost`, `shared_release_shard_lease` using lease names `shard:<id>`.
- Coordinator helpers: `shared_rolling_coordinator_acquire` and the `RollingIssuanceGate`
  service seam (`Local` default for existing supervisors; `Shared` requires a live coordinator
  lease fence and delegates to provider `rolling_restart_issue` per restart batch).
- `Client.run_shards_shared_state_controlled_with_transport(...)`: opt-in pure supervisor that
  acquires one ownership lease per shard before launch, renews leases from a monitor task,
  releases them on shutdown and returns `SharedRuntimeReport` with lease/renewal/loss summaries
  plus the underlying supervisor report.
- `Client.run_shards_rolling_restart_shared_state_with_transport(...)`: opt-in rolling restart
  supervisor combining shard ownership leases with coordinator-fenced batch issuance. Any
  issuance denial fails the rolling report with `issuance_denied:<reason>`.
- Shared de-duplication: duplicate ownership (`held`), invalid shard leases, provider faults and
  stale coordinator leases fail closed before sockets/permits are consumed.

## Lease-loss behavior

`RunControl` adds per-shard `lease_lost` bits and `mark_lease_lost`/`clear_lease_lost`/
`lease_lost`. When lease renewal fails (fault, expiry or takeover), the monitor marks the shard
lease lost, which clears readiness and makes `is_stopping_for_shard` true. Both Gateway loops
check `lease_lost` before a graceful stop:

- the socket is aborted (no 1000/1001 normal close frame),
- `GatewaySession.invalidate_local_session()` clears session id, resume URL, app id, sequence,
  heartbeat/timer state and marks stopping so no RESUME can be attempted,
- the run reports failed `transport_exhausted` with `close: "aborted"`, and the supervisor does
  not retry the lost shard.

## Deterministic simulations

`shared_runtime_tests.blood` covers ownership acquisition/duplicate rejection/renew/expiry/
takeover/release, local session invalidation, Gateway lease-loss abort/readiness clearing,
coordinator issuance gate expiry denial, shared supervisor lease acquisition/renewal/release,
duplicate ownership/provider fault fail-closed behavior, and shared rolling restart issuance
through the coordinator fence.

## Limits

- `SharedStateStore`/`SharedStateProvider.Memory` is single-process deterministic simulation.
  No production cross-process operation is claimed; a real deployment needs an external
  provider package implementing the provider contract over shared durable storage.
- Lease renewal uses caller/injected clock time; clock-skew enforcement beyond `now_ms` bounds is
  not implemented in the in-memory provider.
- Lease-loss handling aborts and clears local session state rather than transferring resume
  credentials; a replacement owner starts a fresh IDENTIFY within the shared budget.
- The opt-in shared runtime APIs currently cover the pure non-effectful supervisor/rolling
  path; effectful shared runtime integration remains separate work.
