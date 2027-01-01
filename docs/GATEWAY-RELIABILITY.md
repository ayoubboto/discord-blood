# Gateway reliability and observability (v0.20.0-preview)

This guide covers the additive Gateway reliability work in the v0.20.0-preview line. It
builds on the existing `GatewaySession` state machine, injectable `GatewayTransport`,
heartbeat-priority loop, RESUME/invalid-session handling and cooperative `RunControl`.
Existing public entry points and `RunReport` fields remain compatible.

## Failure classification

`gateway_reliability.blood` adds `GatewayFailureClass` with stable labels:

| Class | Meaning | Retryable |
| --- | --- | --- |
| `Fatal` | Discord fatal close codes 4004 and 4010-4014 (authentication, sharding or intents) and fatal transport errors | No |
| `InvalidSession` | Fresh-session closes 4007/4009 and normal closes 1000/1001, invalid-session `d: false`, or a closed socket | Reconnect with IDENTIFY |
| `ServerReconnect` | Opcode 7 reconnect request or close 4008 rate-limit reconnect | Yes |
| `Heartbeat` | Missed heartbeat ACK | Yes |
| `Transport` | Socket/dial/write failure | Yes |
| `Protocol` | WebSocket protocol failure or protocol close codes 4001/4002/4003/4005 | Yes |
| `Timeout` | Ordinary read timeout (does not force a reconnect) | Keep reading |
| `Graceful` | Intentional cooperative shutdown close | No |

`classify_close_failure`, `classify_transport_failure` and `classify_disconnect_reason`
are pure and deterministic and are wired into the live Gateway paths:

- The socket loop calls `classify_transport_failure` for every non-timeout transport error.
  Protocol errors set the protocol disconnect path and increment `failures_protocol`; fatal
  errors set fatal state; other transport/closed-socket errors increment transport failure
  counters. Ordinary read timeouts continue without counting a disconnect.
- Close frames are classified through `classify_close_failure` when disconnect counters are
  recorded: fatal codes increment `failures_fatal`, protocol close codes 4001/4002/4003/4005
  use the protocol disconnect path and increment `failures_protocol`, and fresh-session
  closes (4007/4009/1000/1001) increment `failures_invalid_session`. Existing close-reason and
  session-clearing behavior is preserved.
- `GatewaySession.note_disconnect` records the class in the run's reliability snapshot
  without storing peer text, URLs, tokens or identifiers.

## Heartbeat scheduling and acknowledgements

The existing jittered initial heartbeat and missed-ACK reconnect behavior are preserved.
Every heartbeat sent through `GatewaySession.beat` (or a server-requested opcode 1 frame)
records its monotonic send time. A matching opcode 11 ACK records:

- `heartbeat_acks` and `heartbeat_rtt_samples`
- `heartbeat_rtt_total_ns`, `heartbeat_rtt_max_ns` and `last_heartbeat_rtt_ns`

When the loop detects that a due heartbeat was not acknowledged, it calls
`GatewaySession.note_missed_ack`; the pending heartbeat timer is cleared and the existing
abnormal-close reconnect path resumes the session where Discord permits. A failed dial
increments `connect_failures` and the transport failure counter.

`heartbeats_sent` counts heartbeat send attempts (including a send that later fails in the
transport), and RTT samples pair an ACK with the most recently sent outstanding heartbeat. A
server-requested immediate opcode-1 heartbeat while another ACK is outstanding updates the
pending send time; `heartbeat_acks` still counts every received ACK, while RTT reflects the
latest send/ACK pair rather than a queue of concurrent sends.

`GatewayReliabilityMetrics.merge` adds counters and takes maxima for peak values, but only
replaces `last_heartbeat_rtt_ns` / `last_ready_latency_ns` when the incoming snapshot has at
least one heartbeat RTT / ready-latency sample, so aggregating an empty shard does not erase a
valid last value from another shard.

## Reconnection backoff with jitter

`ReconnectBackoffPolicy` provides bounded exponential backoff (`base_ms` 1 s, cap 10 s by
default) with deterministic caller-seeded jitter modes:

- `Quarter` (historical default): `raw - random(0..raw/4)` — 75%-100% of the base delay
- `Equal`: half fixed plus random over the remaining half
- `Full`: random over the full delay, at least 1 ms
- `None`: deterministic raw delay

`reconnect_wait_ms(backoff_ms, seed)` preserves the historical loop timing while exposing
it as a tested pure function.

**Runtime integration note:** the live Gateway loop uses the historical `next_backoff`
curve (1 s -> 2 s -> 4 s -> 8 s -> 10 s cap) and `reconnect_wait_ms` (25% subtractive
jitter, equivalent to `ReconnectBackoffPolicy` `Quarter`). `ReconnectBackoffPolicy` modes
(`None`/`Equal`/`Full`) are pure opt-in helpers for custom launchers and are not currently
selectable through `ClientConfig`; the loop does not silently switch policies. The loop
records every scheduled retry in `reconnects`, `backoff_sleeps` and `backoff_total_ms`.
`GatewaySession.clear_session` and the existing close-code table continue to drop resumable
state only for 4007/4009 and 1000/1001.

## Session lifecycle and duplicates

`GatewaySession.begin` resets per-connection timers and captures the connection start time
used for READY/RESUMED latency. `READY` and `RESUMED` dispatches record latency samples;
duplicate or older-sequence DISPATCH frames are still ignored and now increment
`duplicate_events`. RESUME keeps the session, cache and sequence state; fresh-session
recovery clears them via the existing invalid-session path.

## Runtime observability

`RunReport.reliability` is a `GatewayReliabilityMetrics` snapshot surfaced in
`RunReport.diagnostics_json()` under `"reliability"`, including heartbeat RTT aggregates,
ready/resume latency, duplicate events, reconnect/backoff counters and failure counts by
class. It is identifier-free and secret-free by construction. `merge_worker_failure`
preserves the reliability snapshot, and `GatewayReliabilityMetrics.merge` aggregates
counters for shard supervisors and custom telemetry pipelines.

`GatewayReliabilityMetrics.json()` is available standalone for structured logging.

## Limits

- Compression remains unavailable because `http.WsConn` exposes no WebSocket
  compression negotiation; no compression is claimed.
- Reliability counters are process-local. Cross-process shard coordination is proposed
  separately for the second batch and is not part of this change.
- The loop still uses the existing transport deadlines and cooperative stop checks; no
  live Discord connection is required by the regression suite.
