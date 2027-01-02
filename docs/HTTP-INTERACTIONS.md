# HTTP interactions endpoint

> **Status:** included in the `v0.21.0-preview` release candidate and published `v0.20.0-preview` (introduced in `v0.19.0-preview`). Requires **Blood 0.0.30**.
> The existing Gateway interaction loop is unchanged and remains supported.

Discord can deliver interactions either over the Gateway (`INTERACTION_CREATE`) or to an HTTPS
interactions endpoint. Discord Blood now provides the verification, dispatch and `pkg/http`
adapter needed for the endpoint path without changing existing bot handlers.

## What is implemented

- **Ed25519 verification using official Blood crypto:** `std.crypto.ed25519_verify_bytes` and
  `std.crypto.ed25519_public_key_valid` verify the Discord `X-Signature-Ed25519` header over the
  exact bytes of `X-Signature-Timestamp` followed by the raw request body. No custom cryptography
  is implemented.
- **Raw body handling:** verification runs on the exact received `Vec<u8>` body before any JSON
  decoding, so whitespace, field ordering and escaping cannot alter the signed bytes.
- **Timestamp and body bounds:** the timestamp header must be decimal Unix seconds within
  `max_timestamp_skew_ms` (default 300,000 ms / 5 minutes) of the supplied `now_ms`. Raw bodies
  larger than `max_body_bytes` (default 1 MiB, maximum 4 MiB) are rejected before signature
  verification. The default 1 MiB bound matches `pkg/http`'s default decoded body limit.
- **PING/PONG:** a signature-verified `{"type": 1}` interaction returns HTTP 200 with
  `{"type": 1}` and never enters command dispatch.
- **Invalid request rejection:** missing or malformed signatures, bad signatures, stale/future
  timestamps, oversized bodies and malformed JSON fail closed with bounded status responses:
  `401` for signature/timestamp failures, `413` for oversized bodies, `400` for malformed or
  unsupported interaction payloads and `404` for unhandled or out-of-scope interactions.
- **Shared dispatch:** verified application commands, context menus, components, autocomplete and
  modals are decoded with `event_from` and dispatched through `Client.dispatch_at`, so route
  permissions, checks, guards, middleware, cooldowns, interaction scope, typed contexts,
  resolved data and custom failure handlers behave the same as Gateway delivery.
- **Duplicate/replay suppression:** verified non-PING interactions are deduplicated by interaction
  id using the bounded `InteractionSeen` record (default cap 512 ids, configurable 1–2048 via
  `max_seen_interactions`), with retention set to `max_timestamp_skew_ms` so it covers the accepted
  timestamp replay window. An exact duplicate within that window is not dispatched again: a
  completed duplicate replays the cached callback response (status/body when the body is within
  16 KiB). In-flight duplicates through `InteractionHttpApp` wait (bounded by the remaining
  response budget measured from local monotonic request receipt: receipt time plus 3 seconds; the
  signed timestamp is used only for signature verification and freshness checks and clock skew
  never extends the budget) for the owning handler to publish its cached callback response, then
  replay it. Validation, processing, lock acquisition and waiting consume that same budget, which
  is recalculated from the local clock after waiting; an exhausted budget fails promptly while
  already-completed cached responses still replay. If no response is available before the
  deadline, the duplicate fails explicitly with HTTP `500`. Empty HTTP `202` acknowledgements are
  not returned. A duplicate of an oversized callback whose body could not be retained in the
  bounded cache also fails explicitly with HTTP `500` instead of silently acknowledging an
  undelivered callback. Pending reservations are protected from eviction while handlers execute;
  capacity exhaustion fails explicitly, and completion-recording failures fail closed rather than
  returning success. `Client.handle_http_interaction` uses the same completion/oversized/capacity
  rules but, because it operates on one synchronous state value rather than a shared store,
  returns explicit `500` for a pending or unavailable duplicate instead of waiting. PING requests
  have no interaction id and are not deduplicated (they have no handler side effects).
- **`pkg/http` adapter:** `InteractionHttpApp` mounts `POST /interactions` with a bounded shared
  `DispatchState` (so cooldowns and middleware state persist across HTTP requests) and a separate
  bounded duplicate-seen state, and converts the callback `Reply` to
  `{"type": <callback type>, "data": <reply data>}`. Route/config/body-size checks, signature
  verification, JSON parsing, PING/PONG and duplicate replay/waiting happen before the
  dispatch-state lock; body limits are checked before copying request bytes into
  `InteractionHttpRequest`. Distinct accepted interactions still share the dispatch-state mutex
  for cooldown/state consistency, so slow handlers serialize on that shared state.
- **Synchronous replies only:** Discord requires the initial callback in the HTTP response. A
  handler that queues follow-ups, original-message edits/deletes, REST actions or a deferred plan
  returns `500` from this adapter because those tasks need an asynchronous delivery worker.
  Return a complete callback reply (including `Reply.defer()` when appropriate) from HTTP
  handlers, or keep worker-managed flows on the Gateway path.

## Public API

The additions are in the `bdiscord` namespace (`apps/bdiscord/http_interactions.blood`):

| Symbol | Purpose |
| --- | --- |
| `InteractionEndpointConfig` | Public key hex, `max_timestamp_skew_ms`, `max_body_bytes` and `max_seen_interactions` configuration. |
| `InteractionEndpointConfig.new(public_key_hex)` | Validates the 64-character hex Ed25519 public key and returns a config or `HttpInteractionError`. |
| `InteractionEndpointConfig.validate(c)` | Validates key format/subgroup and bounds. |
| `.with_max_timestamp_skew_ms(ms)` / `.with_max_body_bytes(bytes)` / `.with_max_seen_interactions(count)` | Additive non-mutating configuration helpers. |
| `InteractionHttpRequest` | Signature header, timestamp header and exact raw body bytes. |
| `InteractionHttpRequest.from_text(...)` / `.from_bytes(...)` | Construct requests from text or arbitrary raw bytes. |
| `verify_interaction_signature(public_key_hex, signature_hex, timestamp, raw_body)` | Low-level official-crypto verification over `timestamp || raw_body`. |
| `verify_http_interaction_request(config, request, now_ms)` | Full request validation (body bound, headers, timestamp shape/freshness, signature). |
| `HttpInteractionError` | Copyable error enum with `http_interaction_error_status` and `http_interaction_error_code` diagnostics. |
| `HttpInteractionResponse` | Status, content type and body returned by the pure endpoint handler. |
| `Client.handle_http_interaction(state, config, request, now_ms)` | Verify, PING/PONG and shared-dispatch one interaction without sockets; pending or uncached-oversized duplicates fail explicitly with `500`. |
| `interaction_callback_json(reply)` | Serialize a validated `Reply` as a Discord interaction callback body. |
| `http_response_deadline_ms(receipt_ms)` | Local response deadline from monotonic receipt time (`receipt_ms + 3000`, saturating at `u64.MAX`); never derived from the signed timestamp. |
| `InteractionHttpApp(bot, config)` | `pkg/http` `App` layer mounting `POST /interactions`; captures local receipt time at request entry and waits for in-flight duplicates within the remaining response budget or fails explicitly. |
| `INTERACTION_HTTP_MAX_SKEW_MS`, `INTERACTION_HTTP_MAX_BODY_BYTES`, `INTERACTION_HTTP_PATH`, `INTERACTION_HTTP_PONG_BODY`, `INTERACTION_HTTP_SEEN_CAP`, `INTERACTION_HTTP_MAX_SEEN_CAP`, `INTERACTION_HTTP_DUPLICATE_RESPONSE_MAX_BYTES`, `INTERACTION_HTTP_RESPONSE_DEADLINE_MS`, `INTERACTION_HTTP_DUPLICATE_FAILURE_STATUS` | Defaults and constants (including duplicate suppression cap, cached response bound, 3-second response deadline and explicit `500` duplicate-failure status). |

`HttpInteractionError` never stores signatures, interaction tokens or bodies. Error status codes
are fixed by `http_interaction_error_status`.

## Minimal server

```blood
namespace my_bot;

priv fn echo(e: bdiscord.Event) -> bdiscord.Reply {
    bdiscord.reply("Echo: ${e.text}")
}

pub fn main() -> u8 fails { std.sys.IoError, http.RouteConflict } {
    provide { std.sys.Host, tls.Unaudited } {
        let .Some(public_key) = std.sys.Env.var_non_empty("DISCORD_PUBLIC_KEY") else {
            return 2u8
        }
        let config = match bdiscord.InteractionEndpointConfig.new(public_key) {
            .Ok(c) => c,
            .Err(_) => return 2u8,
        }
        let bot = bdiscord.Client {}
        bot.on("slash", "echo", echo)

        provide { bdiscord.InteractionHttpApp(bot, config) } {
            http.serve(8080u16)?
            0u8
        }
    }
}
```

For a production deployment, terminate public HTTPS at a reverse proxy or platform load balancer
and forward `POST /interactions` with the `X-Signature-Ed25519` and `X-Signature-Timestamp`
headers intact to the server. Bind the server to loopback or a private network as appropriate;
`InteractionHttpApp` deliberately does not implement TLS termination itself. Use the public key
string from the Discord Developer Portal, never a bot token, as `DISCORD_PUBLIC_KEY`.

## Offline testing

All verification in unit tests can be deterministic and credential-free. Generate a test key and
signatures with Blood's official `std.crypto.ed25519_public` / `ed25519_sign` helpers, then call
`Client.handle_http_interaction` with a fixed `now_ms`. The regression suite
(`apps/bdiscord/http_interactions_tests.blood`) covers RFC 8032 test-key validation, valid and
tampered bodies, missing/malformed/wrong-length signatures, missing/invalid/stale/future
timestamps, body bounds, cross-application signatures, PING/PONG, slash command policy parity,
components, autocomplete, context menus, modal submissions, interaction scope filtering,
unsupported asynchronous replies, duplicate/replay suppression (cached replay, explicit failure
for pending/oversized/capacity conditions, bounded wait replay, pending-reservation preservation,
local-receipt response-budget regressions for accepted future/past/normal timestamps, exhausted
budgets and completion within budget, replay-window boundary and bounded seen cap/concurrent
reservation), app-layer body-size prechecks and the `pkg/http` adapter through `http.call`
without opening a socket.

For the related inbound Webhook Events endpoint (PING `type: 0` → 204 and event envelope
`type: 1`), see [WEBHOOK-EVENTS.md](WEBHOOK-EVENTS.md), which reuses this module's signature,
timestamp and raw-body verification.

Live endpoint registration in the Discord Developer Portal and live HTTPS delivery remain
deferred and were not performed during v0.19.0-preview offline development.
