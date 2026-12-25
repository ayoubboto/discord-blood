<p align="center"><img src="assets/dblood.png" width="160" alt="Discord Blood"></p>

# Discord Blood · 0.8.0 preview candidate

[Build a command module](../../docs/WORKSHOP.md) · [Example source](../hello/workshop.blood)

Made with ♥ by Ayouboto

Use this package from a second Blood app or run the built-in CLI. The [example](../hello/main.blood) imports the library and defines a panel with a language menu, a private ID reply, and a feedback form. The feedback form previews input privately and stores nothing.

## Add a command

In the example, add this named function at file scope.

```blood
priv fn greet(e: bdiscord.Event) -> bdiscord.Reply {
    bdiscord.ephemeral("Welcome, ${e.user}!")
}
```

Add this line inside `bot()` before it returns the client.

```blood
client.command("welcome", "Welcome a member", greet)
```

Rebuild the example and run its explicit registration mode. A command's handler and registration metadata live together.

## Event routes

| Call | When it runs |
|---|---|
| `client.command("ping", "Ping", ping)` | Slash command with no arguments |
| `client.on_command("say", "Say", "text", 0, say)` | Slash command with one required text argument and a permission bitfield |
| `client.on("prefix", "ping", ping)` | A human sends `!ping` with the default prefix |
| `client.on("MESSAGE_CREATE", "", observe)` | An ordinary non-prefix message |
| `client.on("READY", "", ready)` | New session |
| `client.on("GUILD_MEMBER_ADD", "", welcome)` | Join event with the members intent enabled |
| `client.on("button", "feedback", feedback)` | Matching button ID |
| `client.on("select", "language", picked)` | Matching select ID |
| `client.on("modal", "review", confirm)` | Matching modal submission |

Handlers take a `bdiscord.Event` and return a `bdiscord.Reply`. Read `e.text`, `e.option("text")`, `e.values`, `e.user_id`, `e.user`, `e.id`, `e.channel`, `e.guild` or `e.permissions`. Generic events expose selected fields. No interaction credential is passed to the handler. Use `bdiscord.reply`, `bdiscord.ephemeral`, `bdiscord.modal`, `card.reply()`, or `bdiscord.announce(channel, text)`. An empty Reply sends nothing. Interactions require a reply. Use regular messages for prefix commands and announcements.

Keep handlers fast. Blood functions here are synchronous and cannot capture local variables like JavaScript closures. Route matching is exact, first match wins. Do not duplicate route keys. The client rejects duplicate slash names before starting. The default intents value is 1. Use 33281 for guild messages plus message content and guilds, or add 2 to request member events. Enable corresponding privileged intents in the Developer Portal. Empty prefix disables prefix parsing.

## Sending messages

`Rest.new(token)` provides `send`, `edit`, `delete_message`, `react` and `request` inside a scope with `http.Client` and `std.sys.Clock`. Check both the Result and HTTP status. Avoid invoking blocking operations from event callbacks. Card supports one embed, five buttons and one string selector. Labels are also select values. Limits use conservative UTF-8 byte lengths. All built-in message builders disable automatic mentions. Raw payloads are the caller's responsibility.

## CLI reference

The bundled CLI uses its own built-in routes. Its `register-commands` command replaces the guild command set. The example instead creates or updates its own slash commands individually. Keep test applications separate to avoid accidentally replacing commands.

## What it can do

Every command exits `0` on success, `1` on an API or network failure (HTTP status and reply
body go to stderr) and `2` on a usage error or a missing `DISCORD_BOT_TOKEN`.

### Bot and guilds

| Command | What it does |
|---|---|
| `whoami` | `GET /users/@me`: the bot user's name and id |
| `guilds` | `GET /users/@me/guilds`: every guild the bot is in |
| `channels GUILD_ID` | `GET /guilds/<id>/channels`: type, id, name and parent category of each channel |
| `channel CHANNEL_ID` | `GET /channels/<id>`: name, type, guild and parent category |
| `member GUILD_ID USER_ID` | `GET /guilds/<g>/members/<u>`: the member object (nick, joined_at, roles) |
| `user USER_ID` | `GET /users/<u>`: the user object |
| `call METHOD PATH [BODY]` | Any REST endpoint (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) |

### Messages, channels, threads and reactions

| Command | What it does |
|---|---|
| `send CHANNEL_ID TEXT` | `POST /channels/<id>/messages`: a plain message |
| `send-embed CHANNEL_ID` | `POST /channels/<id>/messages`: a classic embed card |
| `send-button CHANNEL_ID TEXT LABEL CUSTOM_ID` | a message with an ActionRow + primary button |
| `edit CHANNEL_ID MESSAGE_ID TEXT` | `PATCH /channels/<id>/messages/<mid>`: edit a message the bot sent |
| `delete CHANNEL_ID MESSAGE_ID` | `DELETE /channels/<id>/messages/<mid>`: delete a message the bot sent |
| `messages CHANNEL_ID` | `GET /channels/<id>/messages?limit=10`: the last messages (id, author, content) |
| `message-ids CHANNEL_ID` | Return recent message IDs without printing authors or text |
| `purge CHANNEL_ID COUNT` | `GET` messages then single or bulk deletion: delete the last `COUNT` (1-100) |
| `react CHANNEL_ID MESSAGE_ID EMOJI` | `PUT .../reactions/<url-encoded emoji>/@me`: react (unicode or `name:id`) |
| `thread CHANNEL_ID NAME` | `POST /channels/<id>/threads` (type 11): a public thread |
| `create-channel GUILD_ID NAME [--category ID]` | `POST /guilds/<id>/channels`: a text channel, optionally under a category |
| `channel-rename CHANNEL_ID NAME` | `PATCH /channels/<id>`: rename |
| `channel-delete CHANNEL_ID` | `DELETE /channels/<id>` |

### Roles

| Command | What it does |
|---|---|
| `roles GUILD_ID` | `GET /guilds/<id>/roles` |
| `role-create GUILD_ID NAME [--color RRGGBB]` | `POST /guilds/<id>/roles` |
| `role-delete GUILD_ID ROLE_ID` | `DELETE /guilds/<id>/roles/<rid>` |
| `role-give GUILD_ID USER_ID ROLE_ID` | `PUT /guilds/<g>/members/<u>/roles/<rid>` |
| `role-take GUILD_ID USER_ID ROLE_ID` | `DELETE /guilds/<g>/members/<u>/roles/<rid>` |

### Slash commands

| Command | What it does |
|---|---|
| `register-commands GUILD_ID` | `PUT /applications/<me>/guilds/<g>/commands` with `slash_commands_json()` |
| `commands GUILD_ID` | `GET /applications/<me>/guilds/<g>/commands`: registered slash commands |
| `listen [--seconds N]` | Connect to the gateway, identify, heartbeat, record connection status and answer commands |

Registered slash commands: `/ping`, `/help`, `/echo <text>`, `/embed`, `/whoami`, `/server`,
`/category`, `/channel <name>` (creates under `BDISCORD_CATEGORY_ID`), `/role <name>`,
`/member <user>`, `/user <user>`, `/thread <name>`, `/button`, `/purge <count>`.

