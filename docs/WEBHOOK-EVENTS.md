# Inbound Webhook Events (outgoing webhooks)

> **Status:** v0.19.0-preview development (not yet released), stacked on the HTTP interactions
> endpoint verification work. Requires **Blood 0.0.30**. No live Discord or webhook registration
> operation was performed.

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
  event envelopes require a non-empty `event.type`, `event.timestamp` and optional `event.data`.
  Unknown event type names are decoded and marked `known = false` rather than dropped, preserving
  bounded raw `data` for forward compatibility.
- **Known event names:** `APPLICATION_AUTHORIZED`, `APPLICATION_DEAUTHORIZED`,
  `ENTITLEMENT_CREATE`, `ENTITLEMENT_UPDATE`, `ENTITLEMENT_DELETE`, `QUEST_USER_ENROLLMENT`,
  `LOBBY_MESSAGE_CREATE/UPDATE/DELETE` and `GAME_DIRECT_MESSAGE_CREATE/UPDATE/DELETE` are
  reported by `webhook_event_known`.

## Public API

| Symbol | Purpose |
| --- | --- |
| `WebhookEventEndpointConfig` | Public key, timestamp skew and body bound (validated through `InteractionEndpointConfig`). |
| `WebhookEventRequest` | Signature header, timestamp header and exact raw body bytes (`from_text`/`from_bytes`). |
| `WebhookEvent` | Decoded envelope (`version`, `application_id`, `webhook_type`, `event_type`, `timestamp`, `data`, `ping`, `known`). |
| `WebhookEventResponse` | Response status/content type/body (`no_content()` = 204). |
| `parse_webhook_event_request(config, request, now_ms)` | Verify, validate and decode one request. |
| `handle_webhook_event(config, request, now_ms, handler)` | Verify, acknowledge PING with 204, invoke the handler for events and map failures safely. |
| `WebhookEvent.data_payload()` | Decode raw `event.data` JSON when present. |
| `WebhookEvent.application_authorized()` / `.authorized_guild()` | Decode `APPLICATION_AUTHORIZED` data (`WebhookApplicationAuthorized`, `user`, `scopes`, `guild_id`, optional `Guild`). |
| `WebhookEvent.application_deauthorized()` | Decode `APPLICATION_DEAUTHORIZED` user. |
| `WebhookEvent.entitlement()` | Decode `ENTITLEMENT_CREATE/UPDATE/DELETE` data as `Entitlement`. |
| `WebhookEvent.message()` | Decode lobby/game direct-message event data as `Message` when present. |
| `WebhookEventHandler` | Service providing `fn handle(WebhookEvent) -> Result<(), str>`. |
| `WebhookEventHttpApp(config)` | `pkg/http` `App` layer mounting `POST /webhook-events` and requiring `WebhookEventHandler` + `std.sys.Clock`. |
| `WEBHOOK_EVENTS_PATH`, `WEBHOOK_EVENTS_MAX_BODY_BYTES`, `WEBHOOK_EVENTS_TYPE_PING`, `WEBHOOK_EVENTS_TYPE_EVENT` | Defaults and constants. |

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
tampering/signature/timestamp/body-bound rejection, malformed envelopes, all typed accessors
(`APPLICATION_AUTHORIZED`, `APPLICATION_DEAUTHORIZED`, entitlement, lobby message), unknown event
preservation, and the `pkg/http` adapter through `http.call` with a fixed clock. All tests are
deterministic and require no network, token or webhook registration.
