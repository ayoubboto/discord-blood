# Shared-state provider foundation (v0.20.0-preview second and third batches)

This guide documents the in-memory reference foundation for the shared-state direction proposed
in [V020-SHARED-STATE-PROPOSAL.md](V020-SHARED-STATE-PROPOSAL.md). It adds no external
service, native dependency or cross-process transport. The reference provider is deterministic
single-process simulation used for contract tests and future adapter integration.

## Service contract

`shared_state.blood` defines `SharedStateProvider`, an optional service seam with:

- **Leases:** generic `lease_acquire`, role-specific `lease_acquire_coordinator` and
  `lease_acquire_shard`, plus `lease_renew`, `lease_release`, `lease_view`.
- **Shared IDENTIFY budget:** `identify_configure`, `identify_refresh`,
  `identify_reserve`, `identify_view` (configure/refresh are coordinator-lease-gated;
  reserve is shard-lease-gated).
- **Rolling-restart issuance:** coordinator-fenced `rolling_restart_issue` and
  `rolling_restart_issue_view`.
- **Scheduler leadership:** `scheduler_acquire`, `scheduler_renew`,
  `scheduler_release`, `scheduler_leader` (dedicated lease name internally).
- **Bounded key/value state:** `state_put`, `state_get`, `state_cas`, `state_delete`.
- **Diagnostics:** identifier-free JSON counters and provider status.

Existing single-process entry points do not require this service and remain unchanged.

## Fencing and stale-owner rejection

Every lease acquisition creates a monotonic fencing token (`LeaseGrant.fence`). Renewal and
release must present both the owner and current fence. A live lease cannot be acquired by
another owner (`reason: "held"`). Expired leases allow a new acquisition with a higher fence;
the previous owner's renewal or release is then rejected as `stale_owner`. Renewals after
expiry are rejected as `expired`. Allocation failures fail closed without mutating state.

Leases carry an explicit role. Generic `lease_acquire` leases are untyped and cannot exercise
IDENTIFY control or reservation operations. `lease_acquire_coordinator` records the
`coordinator` role; `lease_acquire_shard(shard_id, shard_count, ...)` records the `shard`
role and binds lease name `shard:<shard_id>` to the exact `(shard_id, shard_count)` assignment.
`lease_view` exposes the role and assignment fields. Cross-role and cross-shard use is rejected
by the provider before any budget state can change.

## Shared IDENTIFY budget

`identify_configure(lease_name, owner, fence, expected_generation, shard_count,
max_concurrency, remaining, reset_after_ms, now_ms)` and
`identify_refresh(lease_name, owner, fence, remaining, reset_after_ms,
expected_generation, now_ms)` are coordinator-role operations. Both require a live
coordinator-role lease whose owner and fence exactly match the presented token, exact expected
discovery/configuration generation matching, and fail closed on provider faults, invalid
bounds, stale ownership, generic/shard-role leases or stale generations without mutating the
budget, slots or generation.
`identify_configure` stores shard count, normalized concurrency width (1-64), remaining
session starts, reset timing and one next-slot timestamp per bucket. `identify_refresh`
preserves per-bucket slots and successful refresh increments the discovery generation.
Reservations do not change the discovery generation. Diagnostic `identify_ops` counters
report `configured`, `refreshed`, `reserved`, `denied` and `control_denied`.

`identify_reserve(lease_name, owner, fence, shard_index, expected_generation, now_ms)`
atomically:

- requires a live shard-role lease record whose owner and fence exactly match the presented
  `(lease_name, owner, fence)`; missing, stale-owner and expired leases are rejected without
  consuming permit budget;
- requires the lease's recorded assignment to match `(shard_index, shard_count)`; coordinator
  and generic leases are rejected as `wrong_role`, and another shard's lease or a lease for a
  different shard count is rejected as `wrong_shard`;
- requires `shard_index < shard_count` and an exact `expected_generation` match (0 is never a
  wildcard);
- enforces the remaining session-start budget,
- spaces reservations in the same bucket by 5100 ms,
- returns `bucket_wait` with a deterministic wait time when a bucket is busy,
- returns `exhausted` when remaining is zero; passing `reset_at_ms` does not automatically
  restore remaining, so callers must call `identify_refresh` with the exact current generation.

All rejected reservations leave remaining permits, bucket slots and generation unchanged.
RESUME remains exempt from consuming permits at the Gateway layer.

`rolling_restart_issue(lease_name, owner, fence, shard_id, shard_count,
expected_generation, now_ms)` requires a live coordinator-role lease whose owner and fence match
and whose exact issuance generation matches. Generic and shard-role leases are rejected as
`wrong_role`; faults, stale/expired leases, invalid shards, stale generations and capacity
rejections fail closed without advancing the issuance generation or changing records.

## In-memory reference provider

`SharedStateStore` is a bounded, mutex-protected in-memory store with:

- At most `SHARED_LEASE_MAX_RECORDS` (256) distinct lease records; expired records are
  reclaimed on acquisition and diagnostics, and new distinct acquisitions fail closed with
  `capacity` when live records fill the bound.
- A single IDENTIFY budget record and at most 256 bounded key/value entries (128-byte keys,
  16 KiB values) with TTL and compare-and-swap versions. `state_delete` requires a nonzero
  matching `expected_version`; version 0 is not an unconditional delete.
- `SharedStateProvider.Memory(store)` layer delegating the service contract to a store handle.
- `set_fault` deterministic injection (`unavailable` and similar labels) for contract tests;
  operations fail closed and diagnostics report the fault. Clearing the fault restores access
  to unchanged state.
- Secret-free diagnostics: provider kind, fault label, fencing counter, lease counters,
  IDENTIFY budget view and key/value counters. Values, keys, owners, session identifiers and
  tokens are never emitted.

**Important distinction:** sharing a `SharedStateStore` handle coordinates tasks within one
process only (a deterministic simulation of multiple logical workers). It is **not** actual
cross-process coordination. A real deployment needs an external provider package implementing
`SharedStateProvider` with durable/network shared storage; core `bdiscord` does not require or
bundle such a package. The optional in-memory shared rate-limit provider foundation is documented
in [SHARED-RATE-LIMITS.md](SHARED-RATE-LIMITS.md); production cross-process rate-limit adapters
remain deferred, with semantics and failure defaults derived from our own SDK
(`rate_limits.blood`, `limits.blood`, `ratelimit.blood`) in
[V020-SHARED-STATE-PROPOSAL.md](V020-SHARED-STATE-PROPOSAL.md).

**Deferred production distributed features:** the in-memory store and reference rate-limit
provider do not enforce clock-skew bounds beyond caller-supplied `now_ms`, and core contains no
real network/durable cross-process provider package. See
[SHARED-STATE-RUNTIME.md](SHARED-STATE-RUNTIME.md) for the opt-in lease-loss, renewal and
coordinator-fenced runtime integration.

## Deterministic contract tests

`shared_state_tests.blood` covers lease ownership, expiry, stale fencing, role and shard
assignment binding, cross-role configure/refresh rejection, cross-shard reservation rejection,
the bounded lease record cap and expired-record reclamation, scheduler leadership, lease-gated
IDENTIFY configure/refresh/reserve with stale-generation and fault rejection, generation/refresh/
exhaustion semantics, invalid shard rejection, coordinator-fenced rolling-restart issuance with
role/stale-fence/generation preservation, bounded expiring CAS state with versioned deletes,
fault injection, secret-free diagnostics and the in-memory service layer.
