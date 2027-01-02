# Threat model (v0.20.0-preview current published; v0.19.0-preview and v0.18.0-preview previous published; v0.17.0-preview earlier; v0.16.0-preview earlier)

This is a concise engineering threat model for the published `v0.20.0-preview` pre-release (Blood 0.0.30), the previous published `v0.19.0-preview`/`v0.18.0-preview` pre-releases (Blood 0.0.30), the earlier `v0.17.0-preview` pre-release (Blood 0.0.29, released from branch `feat/voice-audio-0.17.0`) and `v0.16.0-preview` (Blood 0.0.26). Release verification under Blood 0.0.30: full **38-package** check ok, 0 lint findings, **1098/1098 unique tests passed** (**1076/1076 pure/offline** + **22/22 strict native**; 87 new pure/offline regression tests over the 989-pure/1011-unique baseline, 0 removed), **87/87 benchmark availability**, fresh core/voice/Opus/DAVE/FFmpeg/legacy-`Command` consumers, production preflight 11/11 positive, focused synthetic Gateway/sharding stress and the currently available older private standalone bot checkout **67/67** bot-owned tests (historical 76 = 67 preserved + 6 M7-A + 3 M7-B; later nine-test branch unavailable); strict native tests and provider consumers ran in an isolated temporary environment with hash-verified official libdave 1.3.0 and libopus 1.6.1 plus FFmpeg 9.0.1 (providers remain ignored local dependencies and are not bundled). Previous published `v0.18.0-preview`: 36-package check ok, 0 lint findings, **955/955 unique tests passed** (933 pure/offline + 22 strict native), 87/87 benchmark availability; historical `v0.17.0-preview` is **932 unique tests** (910 pure/offline + 22 strict native; historical reports of 942 executions included 10 repeated `music-bot-core` tests). The accepted M7-C Phase C short encrypted playback smoke test passed under Blood 0.0.28 at `3709e5f`; **no live Discord, OAuth2, webhook-registration or endpoint-delivery operation was performed under Blood 0.0.29 or Blood 0.0.30**, M7-C Phase D is paused and broader M7-C controls remain unexecuted/unauthorized. It is not an independent security audit. Blood's `pkg/tls` and crypto packages remain unaudited.

**0.20.0-preview security-relevant additions:** shared-state and shared rate-limit providers are optional and bounded; `SharedStateStore`/`SharedStateProvider.Memory` and `SharedRateLimitStore`/`RateLimitProvider.Memory` coordinate tasks only inside one process with mutex-protected bounded state, monotonic fencing, explicit coordinator/shard lease roles and assignments, conservative fault injection and identifier-free diagnostics, and are **not** cross-process locks or durable stores. Shared runtime lease loss aborts the socket and clears local session credentials rather than transferring them; renewal retries transient failures only within a conservative 250 ms local safe-until margin and rejects stale/expired/invalid ownership immediately. Persistent session recovery checkpoints are opt-in, require a private `StateBackend`, redact session/resume/application material from `Show`/diagnostics and never write credentials to logs. Handler queues, effect workers, background workers and rolling restarts are bounded; shutdown remains cooperative and does not force-terminate arbitrary blocked tasks. Gateway IDENTIFY permits remain process-local `StartGate`; effectful shared runtime coordination and cross-process provider infrastructure remain deferred. No new custom cryptography, live service or mandatory native dependency is added; diagnostics remain bounded and secret-free.

**0.19.0-preview security-relevant additions:** verified inbound HTTP interactions and Webhook Events use official Blood `std.crypto` Ed25519 verification over the timestamp and exact raw body, enforce timestamp skew/body bounds, fail closed on invalid requests, route through the existing authorization/check/middleware/cooldown dispatch path, bound duplicate/replay/delivery state and pending reservations, and fail explicitly with `500` when a bounded duplicate/response budget cannot be satisfied (no silent empty `202`); handlers must be synchronous. OAuth2 separates public/confidential clients, requires PKCE for public clients, rejects `role_connections.write` for public/PKCE flows, validates callback query/state/issuer, uses official SHA-256/base64url and random providers, redacts credentials before truncation, and keeps tokens application-owned/no local per-request scope verification. Role-connection endpoints reject bot-token clients locally for user endpoints; widget PNG responses are bounded to 5 MiB and unauthenticated; invite CSV multipart input is bounded/validated; pagination collectors enforce hard item/page caps, duplicate/stall checks and fail-closed timestamp ties; structured errors consistently redact field paths/codes/kinds/messages before truncation and bound manual serialization. HTTP interaction/Webhook Events dedupe and Gateway cache/state remain process-local bounded memory, not distributed locks; no custom cryptography or audited TLS/crypto is added, and no independent audit of endpoint signature handling is claimed.

**0.18.0-preview security-relevant additions:** `bdiscord deploy` previews by default and requires explicit `--apply`/mode/prune/bulk-replace opt-ins; `--remote` fixtures are read-only; consumer schemas are bounded (1 MiB, 130 entries) and fully validated before any HTTP write with no fallback to demonstration commands; live `--apply` requires consumer commands unless `--allow-built-in` is explicitly passed. `bdiscord new` validates names/tags, stages files in a sibling directory, never overwrites existing directories/files and cleans up after failure. Named command permissions map only to shared known permission constants and reject unknown/conflicting forms. Simulator diagnostics/suggestions use bounded registered metadata without tokens or network. These changes add no new network or credential path and no custom cryptography.

## Assets and trust boundaries

| Asset | Boundary | Primary controls | Residual risk |
| --- | --- | --- | --- |
| Bot token | Process environment -> SDK memory -> HTTPS Authorization header / Gateway IDENTIFY/RESUME | Environment-only lookup; no file/log write; `RestRequest`/`Rest` are not printable; transport failures are reduced to static stage labels; CLI response/error text is redacted | Caller can print a token explicitly or put it in `message` text/raw payloads; host process memory and environment are trusted |
| Bearer token | Caller -> `Rest.new_bearer` -> Authorization header | Same redaction and transport controls; permission edits require Bearer client; the published v0.19.0-preview release adds an OAuth2 authorization-code/PKCE/refresh/revocation framework with redacted callback/token handling and `/oauth2/@me` authorization inspection | Caller controls token lifetime, storage and scope; local per-request scope verification and live OAuth2 flows are not implemented/verified |
| Webhook token | Caller/URL -> `Webhook`/`WebhookInfo` -> webhook execution path | `Show` redacts tokens; token syntax rejects path/query/control characters; execution paths omit Authorization; `get_cached` excludes webhook paths | Raw webhook URLs and request bodies remain caller responsibility |
| Interaction token | Gateway interaction -> in-memory worker job -> callback/follow-up | Token stays in worker job paths; `Delivery` is not printable; diagnostics contain counters/classifications; `RestReply` Show redacts bodies | Caller-provided logs/messages and raw follow-up payloads are not automatically sanitized |
| Guild/channel/user data | Discord API -> models/cache/state | Bounded caches/collectors/rate books; partial update merge; private storage mode helpers; no automatic mention parsing in built-in builders | Caller-owned durable state and raw payloads need their own access controls |
| Stored state and logs | Process -> filesystem | Bounded file/journal formats, checksum validation, fail-closed corruption handling, advisory lock, owner-only POSIX `0600` mode, redacted structured fields | Windows has no POSIX mode bits; cross-process coordination is advisory and not a distributed lock; log `message` text is unsanitized |
| Command deployment | Bot configuration -> Discord command API | Read-only planning by default; writes require explicit `apply` and non-plan mode; prune/bulk replace require explicit opt-ins; Bearer required for permission edits; generated commands use the same typed path | An operator who explicitly enables writes/prune/bulk replace can still mutate remote commands; no automatic deployment occurs at startup |
| Voice credentials / media / music (v0.17.0-preview) | Gateway `VOICE_SERVER_UPDATE` -> in-process `GatewayBridge` -> optional `bdiscord_voice`; optional `bdiscord_voice_dave`/`bdiscord_voice_opus` native providers and optional `bdiscord_voice_ffmpeg` CLI bridge; music commands/panel through `AppHandlers` -> `MusicRuntime` | Bridge is opt-in and consumes a linear handle; voice token/session id never enter `Event`, status, diagnostics, logs or `Show`; bounded bridge/session/command/audio/music queues; DAVE-required sessions fail closed when provider is unavailable/incompatible/failed; transport encryption uses maintained `std.crypto` AES-256-GCM, and XChaCha20-Poly1305 composed from maintained `std.crypto` ChaCha20/Poly1305 plus a repository-local HChaCha20 key derivation (standard construction, not independently audited), plus official libdave frame crypto; media transmission is opt-in (`media_transport_enabled=false` default), readiness separates transport/DAVE/audio/playback with fail-closed defaults, legacy `send_audio` always refuses; Speaking is flushed before the first UDP frame and cleared on cleanup; providers verify library SHA-256/version, install discard-only native log sinks where applicable, keep libdave key ratchets alive through encryptor/decryptor destruction per upstream ownership rules, isolate per-layer libopus codec contexts, own native resources explicitly and keep keys/raw frames/user IDs out of diagnostics; session cleanup wipes media key state; FFmpeg invokes a user-installed executable with local-path-only protocol whitelist, safe arguments, no shell evaluation, bounded timeout/output and cancellable cleanup; music queues/history/events/players and aggregate source bytes are bounded, streaming sources are chunked, policy re-checks permissions/voice/ownership/DJ/cooldown/limits/confirmation and panel generation server-side (component ids never authorize), and panel refresh is throttled | Core memory and the host process remain trusted; live Discord voice/audio transmission/reception and real encrypted Discord media remain unverified; the local HChaCha20/XChaCha20 composition and Blood `std.crypto` remain unaudited; optional provider binaries/FFmpeg are user-installed and gitignored (non-Windows libopus requires an explicit verified SHA-256; no fabricated hashes are pinned); FFmpeg is an external process with its own sandbox/trust requirements; example catalog is local/synthetic and external source providers are application-owned |

## Storage

- `StateStore` is fixed-size in-memory only; cleared rows are zeroed.
- `StateBackend.File` and `StateBackend.Journal` validate bounds, versions, checksums and sequence continuity. Corruption, incompatible versions and gaps fail closed and are never silently overwritten.
- Journal recovery tolerates only an interrupted trailing append; it truncates that tail and can recover from retained backups when the primary snapshot is missing. Advisory file locking coordinates cooperating local processes only.
- `file_security.blood` tightens private state, journal, manifest, backup and log files to `0600` on POSIX. Permission failures fail closed. Windows has no POSIX mode bits and the helper is a documented no-op.
- Do not commit state stores, logs, `.env` files, credentials or private development records. Private records and internal live tooling belong outside the public repository. Public archives enforce `.releaseignore` via `tools/package-public.ps1` and `.gitattributes export-ignore` via `git archive`, and must exclude local stores, credentials and generated binaries unless explicitly documented.

## Networking

- REST paths reject raw and percent-encoded traversal/separators, double slashes, backslashes, control characters and invalid methods. Webhook token paths are syntax-validated and never cached.
- Gateway live transport accepts only trusted Discord `wss://` gateway URLs; non-Discord URLs fail closed. WebSocket compression is unsupported because `http.WsConn` exposes no negotiation.
- REST requests have bounded connect/header/total/idle timeouts; interaction callbacks use a tighter deadline. Rate-limit reservations are atomic, bounded and isolate bot/interaction/webhook books.
- HTTP and TLS implementation is supplied by Blood. Blood 0.0.27/0.0.28 removed `http.ClientTls`, `tls.UnauditedStore`, `http.ClientTls.Native` and `http.Client.ReactorWithTls`; on the unreleased Blood 0.0.29 migration branch, live HTTP/Gateway/Voice transports require an explicit root `tls.Tls` provider. CLI/tests/examples use pure-Blood `tls.Unaudited`; official `tls.awslc`/`crypto.awslc` are optional opt-in providers with pinned static archives, and `tls.Disabled` fails closed. The SDK does not weaken certificate validation/hostname verification/encryption, does not add custom cryptography, and does not claim audited TLS/crypto or live Linux networking verification. No live Discord operation was performed under Blood 0.0.29; M7-B (Blood 0.0.26) and accepted M7-C Phase C (Blood 0.0.28) records remain historical live evidence.
- The optional 0.17.0 voice package validates voice endpoints (`host[:port]` only, no scheme/path/query/userinfo), requires `wss://`, bounds bridge/session/command/audio queues and aggregate in-memory source bytes, validates gateway payloads and fails closed on invalid endpoints, deprecated encryption modes, `4017` DAVE-required closes, invalid DAVE opcodes and incomplete media readiness. The optional `bdiscord_voice_dave` provider uses only the official libdave library for protected DAVE operations, verifies the installed library's SHA-256 and supported protocol version, discards native log text (counters only), owns native session tokens explicitly, respects libdave's non-ownership of key ratchets (the shim keeps each ratchet alive until the encryptor/decryptor is destroyed) and fails closed on unavailable/incompatible/cancelled initialization. M4 media transport uses maintained `std.crypto` AES-256-GCM and `std.crypto` ChaCha20/Poly1305 with a local standard HChaCha20 construction for XChaCha20-Poly1305 (not an independent security audit), and requires opt-in `media_transport_enabled`; the legacy `send_audio` path still always refuses. The optional `bdiscord_voice_opus` provider uses only official libopus encode/decode after SHA-256/version verification and creates bounded isolated explicit codec contexts (plus the legacy convenience context) with stale-token rejection and full layer-shutdown cleanup; players and stream-provider slots own and close their contexts on lifecycle boundaries. Ogg Opus accurate PCM decode requires an explicit codec context; in-memory partial-trim Ogg volume changes repack exact playable PCM, while streaming partial-trim volume conversion fails closed with `UnsupportedFormat` (and `MusicPlayer` surfaces `TrackFailed` with no incorrect output; full streaming repacker deferred). M5.7 bounds stream slots and codec contexts (63), accounts for worst-case two contexts per active player in `MusicRuntime`, preserves pending frames during bounded transient recovery and fails permanently without transmitting when prerequisites are removed. Provider extern shim bindings are shareable so a cooperative pump task can use the provider, while each provider layer serializes native calls through its `Shared` mutex; no native library is linked into core or pure voice packages. The optional `examples/music-bot-production` validates configuration/providers, resolves the self user through `/users/@me`, uses official libopus/libdave and fails closed when providers are missing; the offline demo's `live` path is disabled. The optional `bdiscord_voice_ffmpeg` bridge invokes a user-installed FFmpeg process with bounded timeout/output. Audio receive/recording is not implemented; transport, DAVE, audio source and playback readiness are tracked separately. Native-provider tests are tagged `native`; the strict lane (`scripts/test-native-providers.*`) fails when a required provider is missing instead of returning early as a pass. CI installs/executes native providers only on trusted `push` to `main` or manual `workflow_dispatch`; untrusted `pull_request` runs execute the pure/offline lane only, with `permissions: contents: read`, pinned actions and no `pull_request_target`. The real >=10-minute soak uses synthetic audio, an in-process deterministic codec/sink and local stream provider only; simulated benchmarks remain separate.

## Credentials and logging

- `LogRecord.redacted()` redacts credential-like field keys; `LogRecord.json` and `LogRecord` `Show` redact those fields even when called directly.
- Caller-provided `LogRecord.message` text is **not** automatically redacted; keep secrets out of messages and raw payloads.
- CLI output uses terminal sanitization and redacts common credential forms (`Bot`, `Bearer`, `Authorization`, token parameters, webhook paths) in response bodies.
- `ApiError`, `FieldError`, `RestReply`, `Webhook`, `WebhookInfo` and `GroupDmRecipient` Show implementations redact sensitive values and sanitize terminal controls.
- The bot token is never written to files or logs by the SDK. Interaction tokens remain in memory in worker job paths.

## Permissions and authorization

- Permission checks fail closed on missing/malformed bitfields. Administrator implies permissions only where explicitly documented.
- Member permissions (`member.permissions`) and application permissions (`app_permissions`) are parsed separately; checks evaluate the intended source.
- Parameterized component routes enforce permission, route checks, module guards/middleware, route guards/middleware, ownership and failure handlers before the handler. Exact component routes rely on module guards or handler checks.
- Slash/context routes evaluate permission, checks, guards, middleware and cooldown before the handler. Autocomplete evaluates parent permission, checks, guards and middleware; cooldown is not consumed by autocomplete.
- Handlers must still verify resource ownership and authorization for domain resources; custom-id parameters are routing data only.
- Duplicate interaction protection is bounded and time-limited; rejected interactions do not run handlers or protected REST actions.

## Deployment

- `Client.plan_commands`/`plan_command_specs` and `bdiscord inspect` are read-only by default.
- Writes require explicit `apply = true` and a non-plan mode. Pruning requires `prune = true` with explicit `prune_names`; bulk replacement requires `bulk_replace = true` with `Replace` mode and `apply = true`.
- Derived commands register through the existing `command_spec_typed` path and never deploy or synchronize automatically. Invalid specs and duplicate names fail explicitly.
- Command permission edits require a Bearer token; the batch edit permissions endpoint is disabled by Discord.

## Logging and diagnostics

- Structured logs redact credential-like keys. Diagnostics (`RunReport.diagnostics_json`, `RateLimits` diagnostics, `doctor_json`, ack/pool metrics) are identifier-free and contain counters/classifications only.
- Async file logging uses a bounded queue; saturation increments explicit drop counters; `flush`/`shutdown` are explicit barriers and must not be called from Gateway/acknowledgement paths.
- Terminal output strips control/bidi/zero-width characters and normalizes invalid UTF-8.

## M6 reliability, performance and resource-management review (historical 0.17.0 checkpoint)

- **Native provider concurrency:** process-wide libopus and libdave shim tables are now serialized
  by a process-wide lock in `apps/bdiscord-voice-opus/shim.c` and
  `apps/bdiscord-voice-dave/shim.c`, in addition to each provider layer's `Shared` mutex. This
  protects multiple layers or worker threads sharing one loaded native library from table races.
  Native library integrity/hash verification, fail-closed unavailable paths, discard-only native
  logs and explicit session/context ownership are unchanged.
- **Offline workload/soak scope:** the new `apps/bdiscord-voice-workload` runner and enhanced
  `apps/bdiscord-voice-soak` use synthetic generated audio, official providers and controlled
  fake transports only. They make no Discord connection, open no live network service, require
  no credentials and process no user audio. The workload app's process/fs/stdio capabilities are
  confined to the optional test runner; core/voice libraries gain no new capabilities.
- **Fail-closed media/music behavior:** deterministic M6 tests verify delayed heartbeat ACKs,
  reconnect/resume/failed-resume/full-reconnect, cancellation during reconnect, shutdown during
  recovery, bounded retry exhaustion, no duplicate loops/obsolete events/false readiness, and
  media fail-closed while unready. Media transport tests verify loss/reorder/delayed/duplicate
  packet handling and rejection of tampered or wrong-key packets. Streaming Ogg partial-boundary
  volume conversion remains fail-closed (`UnsupportedFormat`/`TrackFailed`) rather than buffering
  unbounded/lookahead state; in-memory exact repack remains supported.
- **Resource cleanup:** bounded stress and real wall-clock soak verify contexts, sessions,
  players, transport/UDP handles and process memory/threads/handles return to baseline or stay
  bounded; cumulative heap counters are explicitly distinguished from live RSS/private memory.
- **Live verification boundary:** M7-B minimal live verification **passed at `ac2734b`** on
  existing dedicated least-privilege test resources with process-scoped environment credentials,
  generated-only synthetic audio, explicit stop conditions and guarded cleanup restoring 14
  pre-existing commands: official libdave DAVE was ready (protocol 1), encrypted outbound
  generated-tone media was transmitted and owner-confirmed audible, and shutdown/cleanup were
  clean with zero active resources. Under Blood 0.0.28 the accepted **M7-C Phase C short
  encrypted playback smoke test** passed at `3709e5f` with owner-confirmed audible synthetic
  Demo Tone, DAVE protocol 1, `aead_aes256_gcm_rtpsize`, equal 938 frames played/encrypted/sent,
  and bounded clean shutdown; 17 temporary commands remain deployed and 14 pre-existing commands
  preserved. **M7-C broader single-owner controls** are prepared in
  [M7C-OWNER-TESTING-CHECKLIST.md](M7C-OWNER-TESTING-CHECKLIST.md) but **not executed or
  authorized**; reconnect/RESUME, second-participant/authorization transitions, moderator/DJ
  roles, multi-guild live operation, audio receive/recording and Linux/macOS execution remain
  unverified. No Discord credentials were read by the agent; only the owner-operated smoke test
  ran live, and protocol participant recognition remains separate from fail-closed production
  authorization.

## M6.1 review reconciliation (historical 0.17.0 checkpoint)

- **Production diagnostics safety:** `examples/music-bot-production/diagnostics.blood` is
  disabled by default, opt-in via environment, bounded and emits only fixed allowlisted status
  labels plus numeric counters. Unknown labels become `unknown`/`other`; tokens, session
  credentials, encryption keys, raw authenticated payloads, private server/channel/user ids,
  personal filesystem paths and user audio are never accepted or emitted. Deterministic tests
  cover invalid config, unknown-label redaction, output framing and capture.
- **Cooperative shutdown:** SIGINT/SIGTERM request `RunControl.stop()` through a bounded watcher
  that stays open until cleanup completes, preventing a repeated signal from terminating before
  diagnostics flush. Emergency termination documentation requires verifying PID + executable path
  + recorded process identity before any termination; unrelated processes are never terminated.
- **Native synchronization:** libopus/libdave shim process-wide locks now block efficiently
  (`SRWLOCK`/`pthread_mutex_t`) and libdave log counters use atomics; official provider
  integrity/hash checks, fail-closed behavior and discard-only logs are unchanged.
- **M7 DAVE gate:** the proposed M7 plan requires successful DAVE negotiation and encrypted-media
  evidence as explicit acceptance gates for DAVE-required live scenarios; transport readiness
  alone is not proof. Unavailable live evidence is classified `UNVERIFIED`; no custom
  cryptography, plaintext fallback or encryption bypass is permitted. No live Discord connection
outside the accepted owner-operated Phase C smoke test
  was made during M6.1.

## Out of scope and known limitations

- No independent security audit, audited TLS/crypto or independent audit of HTTP interaction signature verification is claimed, and audio receive/recording is not implemented. The local HChaCha20/XChaCha20 composition over Blood `std.crypto` primitives is not independently audited; `std.crypto` and Blood's TLS packages remain unaudited. The published v0.17.0-preview release covers optional connection lifecycle, transport/session management, verified official libdave provider (including offline two-session MLS/frame interoperability), offline-verified RTP/transport crypto, bounded streaming audio pipeline/player, bounded music queue/player/manager/policy/runtime, music-bot example and optional official libopus/FFmpeg bridges. **M7-B minimal live verification passed at `ac2734b`** on existing dedicated test resources (official libdave DAVE ready/protocol 1, encrypted outbound generated-tone media owner-confirmed audible, clean bounded shutdown/cleanup, guarded cleanup restored 14 pre-existing commands); **M7-C broader single-owner controls are prepared but not executed/authorized**, and broader live controls/reconnect/second-participant/multi-guild/Linux/macOS/GitHub Actions remain unverified. Per-command guild application-command permission REST endpoints are implemented and offline-tested; the PUT requires a caller-supplied Bearer token with documented `applications.commands.permissions.update` scope. The published v0.19.0-preview release adds verified inbound HTTP interactions and Webhook Events (Ed25519 over timestamp plus exact raw body, bounded replay/delivery dedupe), an OAuth2 framework with public-client PKCE enforcement, callback validation and redacted token/callback handling, and `/oauth2/@me` helpers; local per-request scope verification and live OAuth2/Discord operations remain unimplemented/unverified, and the batch edit-permissions endpoint is disabled by Discord and not implemented.
- No cross-process shard coordination, leader election, shared IDENTIFY budget or exactly-once scheduled jobs.
- No live Linux/macOS verification; GitHub Actions remains blocked by the existing billing restriction.
- No production credentials or production guilds should be used with this pre-release.
