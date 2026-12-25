# Architecture

The 0.8.0 preview routes Gateway deliveries through Client.dispatch_at with a DispatchState owned by StreamState. Interaction deduplication precedes dispatch. Module checks run before observers and the single responder. The queue and callback workers remain separate. The reminder scheduler runs after heartbeat processing on an established connection and only attempts nonblocking admission to the message queue. Command list comparison and REST writes run outside the Gateway loop. See [Workshop](WORKSHOP.md).

| Module | Responsibility |
|---|---|
| `client.blood` | `Client` (routes, prefix, intents), `Event`, `Reply`, dispatch, slash metadata |
| `gateway.blood` | WebSocket session: identify/resume, heartbeat, reconnect decisions, built-in handlers |
| `workers.blood` | Bounded acknowledgement and delivery workers (channels) |
| `discord.blood` | REST transport, JSON helpers, payload builders, `slash_commands_json` |
| `ratelimit.blood` | Rate-limit header parsing, fractional delays, jittered backoff |
| `api.blood` | `Rest` facade (send/edit/delete/react, `get_cached`), `Client.register`, `Client.start` |
| `messages.blood` | `Card` (classic embed + buttons + select) and single-input `modal()` |
| `builders.blood` | `EmbedBuilder`, `RowBuilder`, `ModalBuilder`, `PanelBuilder` (Components V2), `SlashBuilder` |
| `cache.blood` | Bounded TTL `Cache` |
| `permissions.blood` | Permission bits, `has_permission`, `valid_id`, command permissions |
| `purge.blood` | Snowflake age checks and single-vs-bulk purge planning |
| `interactions.blood` | Duplicate interaction tracking, ack acceptance |
| `main.blood` | CLI (`bdiscord`) over the same library |

Handlers are named Blood functions (`fn(Event) -> Reply`) stored in `Client.routes`; a reply is a
`Reply` (message data, kind 4/7/9, optional channel). Dispatch is linear in routes, which keeps
the API small and readable.
