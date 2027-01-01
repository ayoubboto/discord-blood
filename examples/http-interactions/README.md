# HTTP interactions endpoint example

This example serves Discord's signed `POST /interactions` endpoint using
`bdiscord.InteractionHttpApp` and Blood 0.0.30. It requires no bot token. Set the application's
public key (from the Discord Developer Portal) in `DISCORD_PUBLIC_KEY` and forward interactions
from an HTTPS reverse proxy or platform load balancer to `127.0.0.1:8080`:

```sh
DISCORD_PUBLIC_KEY=<64 hex characters> blood run examples/http-interactions
```

The example registers `/echo`, verifies Discord's Ed25519 signature over the timestamp and raw
body, answers PING with PONG and dispatches slash commands, context menus, components,
autocomplete and modals through the same route policy path as Gateway interactions. See
[docs/HTTP-INTERACTIONS.md](../../docs/HTTP-INTERACTIONS.md) for configuration, status codes,
security notes and synchronous-callback limitations.

From the repository workspace with Blood 0.0.30:

```sh
blood check examples/http-interactions
blood lint examples/http-interactions
blood build --dev examples/http-interactions -o http-interactions
```

Running without `DISCORD_PUBLIC_KEY` exits with status 2 and does not open a socket.
