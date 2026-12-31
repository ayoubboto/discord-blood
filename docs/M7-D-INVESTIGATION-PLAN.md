# M7-D multi-guild polling scalability investigation plan

> **Status:** prepared offline plan only. No M7-C, M7-D or M8 live operation is authorized or
> performed. No live multi-guild Discord measurement exists yet.

## Current implementation (verified offline)

`VoiceManager.pump_at_with_dave` processes every active voice session on each pump for timers,
heartbeats, outbound queues and UDP discovery/media handling, but limits inbound WebSocket polling
to a shared budget of **`MAX_WS_POLL_SESSIONS_PER_PUMP = 4` sessions per pump**:

- Sessions are visited from a persisted `pump_cursor` in wrap-around order. For each visited
  session, timers/outbound work runs unconditionally; a session with a live WebSocket is polled
  only while the shared `polls < 4` budget remains.
- The cursor advances by the number of polled sessions (or by one when no session is pollable).
  With `N` pollable sessions, every session is therefore visited for a WebSocket poll at least
  once every `ceil(N / 4)` pumps, avoiding starvation. At the production 20 ms pump interval,
  the nominal worst-case poll opportunity delay is roughly `ceil(N / 4) * 20 ms` (for example,
  20 ms at 1-4 guilds, 40 ms at 5-8, 80 ms at 13-16 and 160 ms at 29-31), excluding pump work,
  the bounded idle-poll wait and scheduling overhead.
- Each polled session drains at most **`MAX_EVENTS_PER_PUMP = 64` inbound WebSocket events** per
  pump. Excess queued events wait for that session's next poll opportunity, so a burst larger than
  64 events adds another poll interval plus processing time. A live transport idle poll may wait
  up to 1 ms; with four polled sessions that is a bounded ~4 ms per pump before other work.
- Incoming Discord voice events are delivered only when their session is polled; there is no
  separate event-driven wake-up per voice session in this design. Gateway bridge events are
  drained before the per-session loop and are not subject to the four-session budget.

These are implementation bounds, not measured live Discord latencies. No broad scheduling
redesign is justified without demonstrating a correctness or safety failure (for example
heartbeat/ACK deadlines, event backlog starvation, reconnect failure or audio underruns) that
cannot be addressed within this bounded budget.

## Synthetic measurements already available (not live network evidence)

`apps/bdiscord-voice-workload` (`run_poll_budget_case`) models 1/3/5/10/16/31 guilds with a
controlled fake transport whose idle `next_event` waits 1 ms on a real clock. It measures shared
poll counts (`poll_count_min/max`), pump busy time/tick distribution, playback fairness over a
200 ms window, delivery gaps and drift, and resource cleanup. It records
`model = "synthetic_1ms_live_ws_poll"`. It does **not** open Discord sockets, hit real DNS/TLS,
simulate Discord server-side event ordering or network jitter, or measure real Gateway/Voice event
arrival latency. Results from this runner are synthetic scheduling measurements and must never be
reported as live multi-guild behavior.

## M7-D investigation plan (future, explicitly authorized only)

1. **Preconditions and scope:** separate explicit owner authorization; dedicated test
   application/guild(s), least-privilege permissions, synthetic audio only, bounded duration and
   fresh baseline/cleanup records. No production guild or credentials. Use the M7-C live
   checklist foundation and preserve M7-B/M7-C evidence.
2. **Instrumentation:** record monotonic timestamps when the Gateway emits each voice-related
   event and when the VoiceManager first polls/handles the corresponding per-session event, plus
   pump cursor position, poll budget usage, per-session poll gaps, events drained per poll,
   heartbeat/ACK round-trip, reconnect count and audio underruns/drift. Keep diagnostics sanitized
   and owned outside the repository.
3. **Controlled scenarios:** start with 1, 2, 4, 5, 8, 16 and (only if resources permit) 31
   guilds, each with one synthetic playback session in a dedicated voice channel. Measure steady
   idle event latency, voice-state/session-description event latency, heartbeat ACK latency, and
   playback drift/underruns at the production 20 ms pump and `max_frames_per_pump = 4`.
4. **Failure/load probes:** bounded event bursts above 64 events, simultaneous joins/leaves,
   heartbeat delay/jitter, scheduled reconnect/resume, and one participant change per guild where
   authorized. Compare against synthetic predictions (`ceil(N/4) * pump_interval`).
5. **Decision gates:** if measured event latency or any heartbeat/reconnect/audio correctness gate
   fails, isolate whether the cause is poll-budget rotation, event burst limit, transport read
   behavior, or host load; only then propose a focused correction (for example adaptive budget
   or wake-up strategy) with deterministic regressions and no unrelated redesign. If all gates
   pass, record the live envelope and keep the current bounded budget.
6. **Reporting:** publish sanitized summaries only, clearly labeled live vs synthetic, with raw
   logs kept private outside the public tree. M7-D is not started by this plan.
