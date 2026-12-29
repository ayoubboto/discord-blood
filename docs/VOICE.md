# Optional voice lifecycle and transport (0.17.0 M1–M2 checkpoint)

> **Status:** unreleased development checkpoint on `develop/0.17.0` (M1 + M2 offline implementation). It provides optional connection lifecycle and voice transport/session management. It does **not** implement DAVE/MLS encryption or audio playback, does not send audio, and has not been verified against live Discord voice. `v0.16.0-preview` remains the current published pre-release.

The optional package `apps/bdiscord-voice/` (`bdiscord_voice`) is separate from core `apps/bdiscord/` (`bdiscord`). Ordinary bots that do not depend on it require no voice code, native library, FFI grant or additional capability. Core changes are additive: a generic Gateway bridge and optional bridge-aware run entry points; existing public signatures and non-voice consumers are unchanged.

## What M1 and M2 provide

| Area | Delivered |
| --- | --- |
| Connection management | `VoiceManager`, per-guild sessions, explicit `ConnectionPhase` states, join/move/leave/disconnect/cancel/shutdown, duplicate-join prevention, channel/guild/intent/CONNECT-permission validation, self-mute/self-deafen, multi-guild isolation, timeouts, cooperative cancellation and deterministic cleanup |
| Gateway integration | `bdiscord.GatewayBridge` / `GatewayBridgeService` deliver raw `VOICE_STATE_UPDATE` and `VOICE_SERVER_UPDATE` signals (including the voice token) only inside the in-process bridge, and drain bounded outbound Gateway Opcode 4 frames through the existing `GatewayTransport`. Existing `Client.run_*` entry points provide `GatewayBridgeService.None`; bridge-aware entry points consume a caller-supplied handle |
| Voice transport | Injectable `VoiceTransport` service with a live `http.WsConn` layer (`VoiceTransport.Live`), versioned `wss://<endpoint>/?v=8` URL validation, text/binary/close/timeout events, bounded per-session outbound queue, heartbeat/ACK, `seq_ack`, buffered-resume sequence tracking, resume, bounded reconnect attempts with exponential backoff, close-code classification and endpoint changes |
| UDP / discovery | Injectable `VoiceUdp` service with a live `std.sys.Net` layer (`VoiceUdp.Live`), 74-byte IP Discovery request/response codec, SSRC validation, discovery deadlines, socket cleanup |
| Session negotiation | Identify with `max_dave_protocol_version = 1`, Ready parsing, AES256-GCM preference with XChaCha20-Poly1305 fallback, once-only Select Protocol, Session Description validation, Speaking state, binary DAVE frame framing boundary |
| Fail-closed media boundary | `MediaReadiness` separates `transport_ready`, `dave_required`, `dave_ready`, `audio_ready` and `media_ready`. M2 never marks DAVE or audio ready; `send_audio` always refuses and increments a counter. `4017` fails with `DAVEUnavailable`; deprecated-only modes and invalid endpoints fail closed |
| Developer experience | Derived-command example (`examples/voice-commands`) for join, leave, move, status and cancel with permissions, cooldown, middleware and per-guild state; offline recovery/stress example (`examples/voice-recovery`) with fake transport/UDP, multi-guild sessions, move, resume, cancellation, fatal DAVE close, 100 cleanup cycles and redacted logs |
| Diagnostics | Identifier-free `VoiceDiagnostics` counters, credential-safe `VoiceError`, redacted `VoiceLogRecord`, redacted `Show` for outbound frames and Gateway voice events |

## Public API overview

Core bridge additions (`bdiscord`):

```blood
pub struct GatewayBridge { .. }
pub fn GatewayBridge.new() -> GatewayBridge
pub fn GatewayBridge.share(b: GatewayBridge) -> GatewayBridge
pub fn GatewayBridge.close(move b: GatewayBridge)
pub fn GatewayBridge.enqueue_voice_state(b: GatewayBridge, guild_id: str, channel_id: str, flags: GatewayVoiceFlags) -> Result<(), str>
pub fn GatewayBridge.take_voice_events(b: GatewayBridge) -> Vec<GatewayVoiceEvent>
pub fn GatewayBridge.take_outbound(b: GatewayBridge) -> Vec<str>
pub fn GatewayBridge.pending_outbound(b: GatewayBridge) -> u64

pub struct Client { .. }
pub fn Client.run_report_controlled_shared_with_transport_and_bridge(
    bot: Client, token: str, seconds: u64, gate: Channel<StartGate>,
    control: RunControl, move bridge: GatewayBridge) -> RunReport
pub fn Client.run_report_controlled_with_bridge(
    bot: Client, token: str, seconds: u64, gate: Channel<StartGate>,
    control: RunControl, move bridge: GatewayBridge) -> RunReport
```

Optional voice package (`bdiscord_voice`):

```blood
pub fn VoiceManager.new(config: VoiceConfig) -> VoiceManager
pub fn VoiceManager.with_bridge(config: VoiceConfig, move bridge: bdiscord.GatewayBridge) -> VoiceManager
pub fn VoiceManager.join(m, guild_id, channel_id, opts) -> Result<VoiceStatus, VoiceError>
pub fn VoiceManager.move_channel(m, guild_id, channel_id, opts) -> Result<VoiceStatus, VoiceError>
pub fn VoiceManager.leave(m, guild_id) -> Result<(), VoiceError>
pub fn VoiceManager.disconnect(m, guild_id) -> Result<(), VoiceError>
pub fn VoiceManager.cancel(m, guild_id) -> Result<(), VoiceError>
pub fn VoiceManager.pump(m, now_ms) -> () needs { VoiceTransport, VoiceUdp }
pub fn VoiceManager.on_gateway_event(m, event, now_ms) -> ()
pub fn VoiceManager.status(m, guild_id) -> Option<VoiceStatus>
pub fn VoiceManager.media_readiness(m, guild_id) -> Result<MediaReadiness, VoiceError>
pub fn VoiceManager.request_speaking(m, guild_id, speaking) -> Result<(), VoiceError>
pub fn VoiceManager.send_audio(m, guild_id, frame) -> Result<(), VoiceError>
pub fn VoiceManager.diagnostics(m) -> VoiceDiagnostics
pub fn VoiceManager.shutdown(move m, now_ms) -> VoiceDiagnostics
```

Deterministic `_at` variants (`join_at`, `move_channel_at`, `leave_at`, `disconnect_at`, `pump_at`, `request_speaking_at`) take explicit monotonic milliseconds for offline tests and simulations. `VoiceManager` holds a linear Gateway bridge handle when attached, so callers consume it with `shutdown`/`close`; `shutdown` sends leave requests, closes every WebSocket/UDP resource and releases the bridge handle.

Transport/UDP seams are public services so tests and applications can inject deterministic layers:

```blood
pub service VoiceTransport {
    fn connect(url: str, now_ms: u64) -> Result<u64, VoiceTransportError>;
    fn send_text(id: u64, text: str, deadline_ms: u64) -> Result<(), VoiceTransportError>;
    fn send_binary(id: u64, bytes: [u8], deadline_ms: u64) -> Result<(), VoiceTransportError>;
    fn next_event(id: u64, deadline_ms: u64) -> Result<Option<VoiceEvent>, VoiceTransportError>;
    fn close(id: u64, code: u16, timeout_ms: u64);
    fn abort(id: u64);
}

pub service VoiceUdp {
    fn open() -> Result<u64, VoiceUdpError>;
    fn send_to(id: u64, address: str, port: u16, bytes: [u8]) -> Result<(), VoiceUdpError>;
    fn recv_from(id: u64, max_bytes: u64, timeout_ms: u64) -> Result<Option<Vec<u8>>, VoiceUdpError>;
    fn close(id: u64);
}
```

`VoiceTransport.Live` and `VoiceUdp.Live` are production I/O adapters using maintained `http.WsConn` and `std.sys.Net`; they have not been exercised against a live Discord voice server in this checkpoint.

## Lifecycle and state rules

- `AwaitingGateway` accepts `VOICE_STATE_UPDATE` and `VOICE_SERVER_UPDATE` in either order; a voice WebSocket opens only after both are present and valid.
- State updates are filtered by configured/join self user id when present and must match the requested channel; unknown guilds, duplicate state updates, stale server updates, wrong-channel/wrong-user events and invalid endpoints are ignored or failed closed with explicit diagnostics.
- Moving channels closes the old WebSocket/UDP socket, resets protocol/sequence/DAVE state, increments the session generation and sends a fresh Opcode 4 update. Endpoint/token changes similarly start a fresh handshake; a null endpoint disconnects and waits for a new server allocation.
- `Hello` sends Identify (or Resume when reconnecting a selected session). `Ready` opens UDP, sends IP Discovery and waits for a matching SSRC response before sending Select Protocol once. Session Description validates the selected mode and 32-byte key length, records only the key length and DAVE version, and enters `Ready` (transport-ready only).
- Heartbeats include `t` and `seq_ack`; matching ACK clears the deadline, a wrong nonce or missed deadline triggers reconnect/resume, and sequence numbers from JSON `seq` or binary DAVE server frames update `seq_ack`.
- Resume opens a new WebSocket, sends Opcode 7 after Hello with `seq_ack`, preserves Select Protocol and the UDP socket, and only returns to `Ready` on Opcode 9. Close codes `4006`/`4009` restart the Gateway flow; `4015`/abnormal closes resume; fatal codes including `4017` fail closed.
- Reconnect attempts are bounded (`max_reconnect_attempts`) with exponential backoff (`reconnect_base_ms`..`reconnect_max_ms`); exhaustion enters `Failed` with `reconnect_exhausted`.
- Outbound control frames use a bounded per-session queue (`outbound_queue_capacity`, default 64). Saturation refuses new frames and increments `backpressure_events`/diagnostics rather than overwriting; the Gateway bridge has a separate 64-frame outbound bound.

## M3 DAVE and M4 audio boundaries

M2 stops at transport readiness. The following are intentionally **not** implemented and cannot be bypassed:

- No MLS external-sender/key-package/proposal/commit/welcome/epoch processing, no sender key ratchet, no DAVE media encryption or decryption. libdave is not linked into this package yet.
- Identify advertises `max_dave_protocol_version = 1`; a non-zero Session Description sets `dave_required = true` while `dave_ready` remains false. DAVE JSON transition opcodes 21/22/24 and binary server frames 25–30 are recognized and framed/sequenced, but do not advance MLS state.
- No transport media encryption/RTP send path and no Opus/FFmpeg playback. `send_audio` always refuses (`DAVEUnavailable` when DAVE is required, otherwise `MediaNotReady`) and counts blocked attempts. No plaintext or deprecated-mode fallback exists.

M3 must bind the official `discord/libdave` C ABI behind a provider, process MLS transitions/key ratchets, install a redacting log sink, verify fail-closed behavior and only then let readiness advance. M4 must add the audio/transport-encryption provider and playback queue after M3.

## Developer examples

- [`examples/voice-commands/`](../examples/voice-commands/main.blood): derived `/voice-join`, `/voice-leave`, `/voice-move`, `/voice-status`, `/voice-cancel` commands with `CONNECT` permission checks, guild-only checks, cooldowns, audit middleware, per-guild StateStore isolation, invalid-channel and not-connected errors. Run offline with `blood run examples/voice-commands -- try voice-status --json` or the script tests.
- [`examples/voice-recovery/`](../examples/voice-recovery/main.blood): deterministic offline `VoiceManager` run using fake `VoiceTransport`/`VoiceUdp` layers: reversed event ordering, two guild sessions, move, interruption/resume with preserved Select Protocol/UDP, cancellation, `4017` DAVE-required failure, media refusal, 100 join/leave stress cycles, redacted logs and resource metrics. Run `blood build --dev examples/voice-recovery -o voice_recovery` and execute it to print a JSON summary.

Example command handlers use `bdiscord.StateStore` as the offline control-plane state because current `bdiscord` command handlers are non-capturing function pointers. The real `VoiceManager` is demonstrated separately in `voice-recovery`; a production command bridge needs an explicit runtime/service seam in M4.

## Verification results at this checkpoint (Windows x86-64, Blood 0.0.26)

- `blood check` and `blood lint`: `ok: check`, `0 lint findings` across core, voice package, voice benchmark package and both voice examples.
- Tests: **767/767** native tests passed (`picked=767 executed=767 passed=767 failed=0 skipped=0 refused=0`): 736 preserved baseline tests, 4 Gateway bridge tests, 24 voice lifecycle/transport/stress tests, 2 voice-command tests and 1 voice-recovery test.
- Existing benchmarks: **57/57** preserved, exit 0 (`--samples 5 --min-ms 50`).
- New voice benchmarks: **11/11**, exit 0 (`--samples 10 --min-ms 200 --json`), single Windows run:

| Benchmark | Median ns/iter | Allocs/iter |
| --- | ---: | ---: |
| `bench_voice_close_classify` | 0.54 | 0 |
| `bench_voice_diagnostics_json` | 259.37 | 14 |
| `bench_voice_discovery_packet` | 65.48 | 4 |
| `bench_voice_endpoint_validate` | 19.49 | 0 |
| `bench_voice_heartbeat_payload` | 33.50 | 1 |
| `bench_voice_identify_payload` | 101.00 | 5 |
| `bench_voice_lifecycle_transition` | 0.28 | 0 |
| `bench_voice_log_redacted_json` | 179.93 | 7 |
| `bench_voice_outbound_queue` | 15.11 | 1 |
| `bench_voice_resume_payload` | 66.48 | 3 |
| `bench_voice_select_protocol_payload` | 79.48 | 4 |

Host variance applies; these are measurements, not improvement claims.

### Stress and cleanup

`examples/voice-recovery` (100 cycles) reported `ok=true`, transport connects 104 / active 0, UDP opened 103 / active 0, active sessions 0, open WebSocket 0, open UDP 0, unfinished queued frames 0, threads 1 (no voice threads spawned). The package stress test runs 200 additional join/handshake/speaking/leave cycles and asserts zero active transport/UDP sockets, zero queued outbound frames and bounded heap growth. In the example run, RSS moved from about 4.07 MB to 4.76 MB and heap bytes ended at about 1.16 MB after the cycles (allocator/host variance; no unbounded growth is claimed to be mathematically proven).

### Compatibility

- A fresh basic consumer depending only on `bdiscord` (no voice package/native library) passed lock/check/lint/test/build and exited 2 without a token as expected.
- A fresh optional voice consumer depending on `bdiscord_voice` passed lock/check/lint/test/build/run (`voice-consumer-ok=true`). Transitive `bdiscord` from `bdiscord_voice` requires a root `Grant { via: ["bdiscord_voice", "bdiscord"], caps: [...] }` when not listed directly.
- Available standalone bot copy (67 bot-owned tests, its own older branch) passed check/lint/67 tests/build against a snapshot of this tree; the separate 76-test standalone bot branch referenced by the 0.16 record is not present in this workspace and was not re-executed here.
- CLI/showcase builds and `bdiscord --version` (`0.16.0`) / `showcase --demo` passed unchanged.

## Security notes and limitations

- Voice tokens, session ids and key material never enter `Event`, `VoiceStatus`, `VoiceDiagnostics`, `Show` output or logs. The Gateway bridge keeps raw credentials in process memory only and redacts them in `Show`; the voice package stores the transport key length, not the key bytes.
- `GatewayBridgeService.Shared` consumes its handle at scope exit. `VoiceManager` must be shut down/closed to release its handle and close sockets. Do not share a bridge with another process.
- No authenticated Discord operations, live voice connection, Linux/macOS execution, transport encryption implementation, DAVE/MLS implementation, Opus/FFmpeg integration or audio playback was performed in M1–M2.
- Live voice verification requires separate authorization and a dedicated test environment. GitHub Actions remains blocked by the existing billing restriction; Linux/macOS remain unverified.
