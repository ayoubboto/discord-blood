# Gateway outbound pacing (v0.20.0-preview second batch)

This guide documents consistent outbound accounting and priority handling across Gateway paths.
Existing entry points and transport contracts remain compatible.

## Outbound classes

| Class | Examples | Pacing behavior |
| --- | --- | --- |
| Critical control | Heartbeat (op 1), IDENTIFY (op 2), RESUME (op 6) | Never delayed by pacing; counted against the shared 120/60s window via `record_critical` |
| Presence | Presence update (op 3) | Coalesced to latest pending update; enforces 120/60s and 5/20s windows |
| Application / bridge | Voice state update (op 4) queued through `GatewayBridge` | Drains in bounded slices, claims slots in the shared 120/60s window; queued when saturated |

## Changes

- `PresenceMetrics` and `GatewayPacer` distinguish pacing reservations
  (`application_reserved`), transport send attempts (`application_attempts`), successful
  transmissions (`application`) and failed/ambiguous attempts (`application_failed`), plus
  `outbound_blocked` (loop observations where a waiting application/bridge frame could not be
  sent because the shared send window was saturated). JSON diagnostics include all counters,
  and shard report aggregation merges them.
- `GatewayPacer.application_slots(now_ms)` reports remaining shared-window slots and
  `claim_application(now_ms)` atomically reserves one pacing slot or records a block without
  mutating the window. Callers then record `note_application_attempt()`,
  `note_application_sent()` or `note_application_failed()`. Critical control frames continue
  to use `record_critical` and are always sent immediately even when application slots are
  zero.
- `GatewayBridge.take_outbound_limited(max)` and the bridge service method drain at most `max`
  FIFO frames, leaving the remainder in the existing bounded bridge queue. Both Gateway loops
  call the shared `gateway_bridge_drain` path, which drains at most
  `GATEWAY_APPLICATION_BURST` (8) frames per slice after critical timer checks.
- Partial-failure safety: if a bridge send fails, that frame is counted in
  `GatewayBridge.ambiguous_outbound` and `PresenceMetrics.application_failed`, its delivery is
  treated as uncertain and it is never retried. Only never-attempted frames remaining in the
  drained batch are requeued at the front of the bounded bridge queue via
  `requeue_outbound_front`, preserving their FIFO order ahead of untouched queued frames
  (`requeued_outbound`). If concurrent traffic fills the queue, newer frames are dropped and
  explicitly counted in `dropped_outbound`; no frame is silently discarded. A claim failure
  requeues the unclaimed frame plus all following frames without counting an ambiguous send.
- Bridge frame sends claim shared outbound slots instead of bypassing `GatewayPacer`.
  Saturated windows leave queued frames in `GatewayBridge`; the bridge's existing bound
  (`GATEWAY_BRIDGE_MAX_OUTBOUND`) refuses overflow with an explicit error and increments
  `dropped_outbound` (unchanged explicit overflow behavior).
- Presence and bridge traffic both share the same 120/60s window and remain secondary to
  heartbeat/IDENTIFY/RESUME priority. The loop still updates its next wake deadline from
  heartbeat timers and bridge activity.

## Deterministic tests

- Pure pacer tests saturate a small 2-slot window, verify application admission blocks while
  control frames remain immediate, verify reservation/attempt/success/failure counters are
  distinct, verify rollover after 60 seconds, and verify presence shares the window and resumes
  after rollover.
- Bridge queue tests verify limited draining preserves FIFO order and remaining depth, zero
  limit is a no-op, bounded overflow is explicit, and front requeue preserves order and counts
  overflow drops.
- Partial-failure regression tests inject a send failure on the second frame of a drained batch
  and verify the failed frame is ambiguous and not retried, only unsent frames are requeued in
  order, and pacer/bridge accounting matches.
- Existing bridge integration tests assert outbound bridge frames are counted as
  `presence.application` while heartbeats remain counted as `presence.critical`.

## Limits

- Pacing is per connection and resets on reconnect, matching Discord's per-connection send
  limits; counters survive reconnects within a run.
- There is still no WebSocket compression negotiation in `http.WsConn`; this change does not
  affect payload encoding.
- The bridge's cap remains a compile-time constant; per-run configuration is not added in
  this batch.
