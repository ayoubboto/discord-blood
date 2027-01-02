# Inbound Webhook Events (outgoing webhooks)

> **Status:** included in the `v0.21.0-preview` release candidate and published `v0.20.0-preview` (introduced in `v0.19.0-preview`), built on the shared HTTP
> interactions verification helpers. Requires **Blood 0.0.30**. No live Discord or webhook
> registration operation was performed.

Discord's **Webhook Events** (also called outgoing webhooks) deliver a small set of events to an
application-owned HTTP URL instead of the Gateway. Discord sends `POST` requests signed with the
same `X-Signature-Ed25519` and `X-Signature-Timestamp` headers used for interactions. Blood now
provides verification, envelope decoding and a `pkg/http` adapter for this endpoint.

## Protocol behavior

- **Verification:** Ed25519 signature over `X-Signature-Timestamp` followed by the exact raw body
  bytes using official Blood `std.crypto.ed25519_verify_bytes`; public-key subgroup validation,
  timestamp skew (default 300,000 ms) and raw-body bounds (default 1 MiB) are enforced through
  the shared HTTP verification path.
- **PING (`type: 0`):** verified PING requests return `204 No Content` with an empty body and do
  not invoke the application handler.
- **Event (`type: 1`):** verified envelopes invoke the application handler. A successful handler
  returns `204 No Content`; a handler failure returns a detail-free `500` so handler errors are
  never leaked to Discord. Verification failures return `401` (signature/timestamp), `413`
  (oversized body) or `400` (malformed envelope).
- **Envelope fields:** `version` must be `1`, `application_id` must be a valid snowflake, and
  event envelopes require `event.type`, a valid ISO8601 `event.timestamp`
  (`YYYY-MM-DDTHH:MM:SS`, optional fractional seconds and optional `Z`/`±HH:MM` offset; official
  offset-less and `+00:00` examples are accepted) and optional `event.data`. Invalid timestamps
  are rejected as malformed (`400`). Unknown event type names are decoded and marked
  `known = false` rather than dropped, preserving bounded raw `data` for forward compatibility.
- **Delivery semantics and retries (bounded idempotency):** Discord retries unacknowledged
  webhook events with exponential backoff for up to 10 minutes. The SDK exposes a bounded
  `WebhookEventDeliveryState` (reusing `InteractionSeen`, default cap 512 keys, configurable
  1–2048 via `max_seen_events`) keyed by `WebhookEvent.idempotency_key()` / `delivery_key`
  (`application_id`, event type, event timestamp and SHA-256 data hash). A successful delivery is
  remembered for `WEBHOOK_EVENTS_DEDUPE_TTL_MS` (660,000 ms, longer than the documented retry
  window): duplicates return `204 No Content` without invoking the handler. An in-flight
  duplicate through `WebhookEventHttpApp` waits (bounded by the remaining response budget measured
  from local monotonic request receipt: receipt time plus 3 seconds; the signed timestamp is used
  only for signature verification and freshness checks and clock skew never extends the budget)
  for the owning handler to complete or release its reservation, then returns `204` on confirmed
  success or retries ownership if the reservation was released. Validation, processing, lock
  acquisition and waiting consume that same budget, which is recalculated from the local clock
  after waiting; an exhausted budget fails promptly while completed cached deliveries still
  replay, and if no completion is available before the deadline it fails explicitly with `500`.
  Empty HTTP `202` acknowledgements are not returned. Pending reservations are
  protected from eviction while handlers execute; capacity exhaustion fails explicitly with
  `500`, and completion-recording failures release the reservation and fail explicitly. The
  single-state `handle_webhook_event_with_state` entry point has no shared waiter and returns an
  explicit `500` for a pending reservation. Handler failures return a detail-free `500`, release
  the reservation and do **not** record success, so Discord's legitimate retries invoke the
  handler again. Handlers that perform external side effects before
  returning should use `event.idempotency_key()` as an application-level idempotency key because a
  handler can still fail after a partial side effect and be retried. The single-call
  `handle_webhook_event` helper deliberately has no cross-call memory; use
  `handle_webhook_event_with_state` or `WebhookEventHttpApp` for persistent deduplication, and
  persist your own idempotency record if multiple processes/instances serve the endpoint. Bounded
  in-memory deduplication is lost on process restart and is not a distributed lock.
- **Known event names:** `APPLICATION_AUTHORIZED`, `APPLICATION_DEAUTHORIZED`,
  `ENTITLEMENT_CREATE`, `ENTITLEMENT_UPDATE`, `ENTITLEMENT_DELETE`, `QUEST_USER_ENROLLMENT`,
  `LOBBY_MESSAGE_CREATE/UPDATE/DELETE` and `GAME_DIRECT_MESSAGE_CREATE/UPDATE/DELETE` are
  reported by `webhook_event_known`.

## Public API

| Symbol | Purpose |
| --- | --- |
| `WebhookEventEndpointConfig` | Public key, timestamp skew, body bound and `max_seen_events` (validated through `InteractionEndpointConfig`); non-mutating `with_max_timestamp_skew_ms`, `with_max_body_bytes` and `with_max_seen_events` helpers. |
| `WebhookEventRequest` | Signature header, timestamp header and exact raw body bytes (`from_text`/`from_bytes`). |
| `WebhookEvent` | Decoded envelope (`version`, `application_id`, `webhook_type`, `event_type`, `timestamp`, `data`, `ping`, `known`, `delivery_key`), plus `idempotency_key()`. |
| `WebhookEventResponse` | Response status/content type/body (`no_content()` = 204). |
| `parse_webhook_event_request(config, request, now_ms)` | Verify, validate envelope/timestamp and decode one request. |
| `handle_webhook_event(config, request, now_ms, handler)` | Stateless single-call helper: verify, acknowledge PING with 204, invoke the handler for events and map failures safely. |
| `WebhookEventDeliveryState` / `handle_webhook_event_with_state(config, request, now_ms, state, handler)` | Persistent bounded delivery-key deduplication: duplicate success → 204 without handler, pending reservation → explicit 500 failure (shared `WebhookEventHttpApp` waits within the response deadline), failure released → 500/retry allowed. |
| `webhook_event_timestamp_valid(ts)` | Documented ISO8601 timestamp-format validator. |
| `WebhookLobbyMessageDelete` / `WebhookEvent.lobby_message_delete()` | Official `LOBBY_MESSAGE_DELETE` payload (`id`, `lobby_id`) without requiring `channel_id`. |
| `WebhookEvent.lobby_id()` / `.message_metadata()` | Lobby id and raw `metadata` object for lobby/linked-channel message events. |
| `WebhookEvent.data_payload()` | Decode raw `event.data` JSON when present. |
| `WebhookEvent.application_authorized()` / `.authorized_guild()` | Decode `APPLICATION_AUTHORIZED` data (`WebhookApplicationAuthorized`, `user`, `scopes`, `guild_id`, optional `Guild`). |
| `WebhookEvent.application_deauthorized()` | Decode `APPLICATION_DEAUTHORIZED` user. |
| `WebhookEvent.entitlement()` | Decode `ENTITLEMENT_CREATE/UPDATE/DELETE` data as `Entitlement`. |
| `WebhookEvent.message()` | Decode lobby/game direct-message event data as `Message` when present, including official SDK DM message objects that carry `channel.id` instead of `channel_id` via a webhook-local fallback that never appends a duplicate `channel_id` field (payloads already carrying `channel_id` are not patched); the general `Message.parse` contract is unchanged. Returns `.None` for delete-only payloads such as `LOBBY_MESSAGE_DELETE`. |
| `WebhookEventHandler` | Service providing `fn handle(WebhookEvent) -> Result<(), str>`. |
| `WebhookEventHttpApp(config)` | `pkg/http` `App` layer mounting `POST /webhook-events` and requiring `WebhookEventHandler` + `std.sys.Clock`; captures local monotonic receipt time at request entry and waits for in-flight duplicates within the remaining response budget (recomputed after waiting) or fails explicitly. |
| `WEBHOOK_EVENTS_PATH`, `WEBHOOK_EVENTS_MAX_BODY_BYTES`, `WEBHOOK_EVENTS_TYPE_PING`, `WEBHOOK_EVENTS_TYPE_EVENT`, `WEBHOOK_EVENTS_SEEN_CAP`, `WEBHOOK_EVENTS_MAX_SEEN_CAP`, `WEBHOOK_EVENTS_DEDUPE_TTL_MS`, `WEBHOOK_EVENTS_DUPLICATE_FAILURE_STATUS` | Defaults and constants (path, body bound, envelope types, dedupe cap/TTL and explicit `500` duplicate-failure status; no 202 pending status). |

## Minimal server

```blood
namespace my_bot;

priv layer MyWebhookHandler: bdiscord.WebhookEventHandler {
    fn handle(e: bdiscord.WebhookEvent) -> Result<(), str> {
        if e.event_type == "APPLICATION_DEAUTHORIZED" {
            if e.application_deauthorized() is .Some(user) {
                // Forget application state for user.id.
                let _ = user.id
            }
        }
        .Ok(())
    }
}

pub fn main() -> u8 fails { std.sys.IoError, http.RouteConflict } {
    provide { std.sys.Host, tls.Unaudited } {
        let .Some(public_key) = std.sys.Env.var_non_empty("DISCORD_PUBLIC_KEY") else {
            return 2u8
        }
        let config = match bdiscord.WebhookEventEndpointConfig.new(public_key) {
            .Ok(c) => c,
            .Err(_) => return 2u8,
        }
        provide { bdiscord.WebhookEventHttpApp(config), MyWebhookHandler } {
            http.serve(8080u16)?
            0u8
        }
    }
}
```

Expose the endpoint over public HTTPS through a reverse proxy or platform load balancer, then set
it as the application's **Webhook Event URL** in the Discord Developer Portal (or update
`event_webhooks_url`, `event_webhooks_status` and `event_webhooks_types` via
`Rest.modify_current_application`). The `Rest.modify_current_application` fields already existed
before v0.19 and are unchanged. Acknowledge events within Discord's 3-second window; long work
belongs in your own bounded queue after acknowledging.

## Offline testing

The regression suite `apps/bdiscord/webhook_events_tests.blood` covers configuration validation,
signed PING → 204 without handler invocation, event handler success/failure status mapping,
tampering/signature/timestamp/body-bound rejection, malformed envelopes and timestamps, official
SDK DM / lobby / lobby-delete payload examples (including the unchanged general `Message.parse`
guard), all typed accessors (`APPLICATION_AUTHORIZED`, `APPLICATION_DEAUTHORIZED`, entitlement,
lobby message, lobby delete), unknown event preservation, bounded delivery deduplication/retry
semantics (204 duplicate and confirmed success, explicit 500 pending/capacity/deadline failure,
local-receipt budget regressions for accepted future/past/normal timestamps, exhausted budgets and
completion within budget, failure release/retry, retention expiry, bounded cap), SDK DM fallback
without duplicate `channel_id`, and the `pkg/http` adapter through `http.call` with a fixed clock.
All tests are deterministic and require no network, token or webhook registration.
