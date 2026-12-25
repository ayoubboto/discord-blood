<p align="center">
  <img src="assets/dblood.png" alt="Discord Blood" width="230">
</p>

<h1 align="center">Discord Blood</h1>

<p align="center"><em>A Discord bot written entirely in Blood. No Python, no Node.</em></p>

<p align="center"><strong>Made with ♥ by Ayouboto</strong></p>

---

**Discord Blood** is a Discord bot client written in Blood. It talks to Discord's REST API
with a bot token and keeps a gateway WebSocket alive: identify, heartbeats, events, chat
commands, slash commands and button components. Everything is Blood - the HTTP calls, the
JSON, the gateway loop and the command line.

- **Blood only** - one language from the first byte to the last.
- **Safe by default** - the bot token comes from `DISCORD_BOT_TOKEN` and is never written to
  a file.
- **Complete** - messages, embeds, buttons, threads, reactions, channels, roles, slash
  commands, moderation calls and a raw `call` for any other endpoint.
- **Patient** - HTTP 429 replies are retried after `retry_after`, so rate limits never drop
  a request.

## Quick start

Discord Blood is a Blood package that lives inside the [Blood](https://github.com/anomalyco/blood)
workspace (it uses the `http` package from `pkg/http`).

```sh
git clone https://github.com/anomalyco/blood.git
cd blood
git clone https://github.com/ayoubboto/discord-blood.git apps/discord-blood
blood build apps/discord-blood -o bdiscord

set DISCORD_BOT_TOKEN=...          # the bot token, environment only
set BDISCORD_CATEGORY_ID=...       # category that /channel and /role may create in
bdiscord whoami
```

`bdiscord --help` lists every command. On Git Bash (Windows) prefix commands that take an
API path (or a Discord id) with `MSYS_NO_PATHCONV=1` so the shell does not rewrite `/...`
paths.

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
| `purge CHANNEL_ID COUNT` | `GET` messages then `POST .../messages/bulk-delete`: delete the last `COUNT` (1-100) |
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
| `listen [--seconds N]` | Connect to the gateway, identify, heartbeat, print events and answer commands |

Registered slash commands: `/ping`, `/help`, `/echo <text>`, `/embed`, `/whoami`, `/server`,
`/category`, `/channel <name>` (creates under `BDISCORD_CATEGORY_ID`), `/role <name>`,
`/member <user>`, `/user <user>`, `/thread <name>`, `/button`, `/purge <count>`.

`/channel` and `/role` answer through the interaction callback after a REST call;
`/button` answers with a message carrying a primary button (`custom_id blood_ping`).

## Gateway loop

`wss://gateway.discord.gg/?v=10&encoding=json` (`pkg/http` `WsConn`, TLS).

- **op 10 Hello**: read `heartbeat_interval`, then send Identify (op 2) or, when a session is
  already known, Resume (op 6) with the session id and last sequence number to
  `resume_gateway_url`.
- **op 2 Identify**: `intents = 38405` (GUILDS 1 + GUILD_MODERATION 4 + GUILD_MESSAGES 512
  + GUILD_MESSAGE_REACTIONS 1024 + DIRECT_MESSAGES 4096 + MESSAGE_CONTENT 32768), properties
  os `windows`, browser/device `blood`.
- **op 1 Heartbeat**: every `heartbeat_interval` ms with the last sequence number (`null`
  before the first event), and immediately on a server op 1 request.
- **op 11 Heartbeat ack**: clears the pending heartbeat. If the next heartbeat is due and the
  previous one was never acknowledged, the connection is treated as dead and reopened.
- **op 7 Reconnect** and **op 9 Invalid session** close the socket and reconnect (op 9 drops
  the session first, so the next hello identifies fresh).
- **Reconnect with resume**: a dropped socket, an error, op 7 or a missing heartbeat ack
  all reconnect with backoff (1 s, 2 s, 4 s, 8 s, then 10 s), sending Resume when a session id
  exists. Fatal close codes (4004 bad token, 4010-4014 intents/shard/disconnect) stop the
  loop instead of reconnecting.
- **op 0 Dispatch**:
  - `READY` prints the bot name and id and stores the session id, `resume_gateway_url` and
    `application.id`; `RESUMED` confirms the session came back; `GUILD_CREATE` prints the
    guild name and id.
  - `MESSAGE_CREATE` prints channel, author and content (with `[bot]` for bots). Chat
    commands are answered only for humans (a message whose author is a bot never runs
    `command_body`): `!ping` -> `pong from Blood`, `!help` -> the command list,
    `!echo <text>` -> the text back, `!embed` -> the showcase embed, `!id` -> channel and
    message ids.
  - `INTERACTION_CREATE` type 2 (application command) prints `/name from user`. Commands
    that call the REST API (`/channel`, `/role`, `/member`, `/user`, `/thread`, `/purge`) are
    **deferred** first with a type 5 callback (so the 3-second Discord deadline is met) and
    the answer is PATCHed to `/webhooks/<app_id>/<token>/messages/@original`; the other
    commands answer directly with a type 4 callback.
    Type 3 (message component / button) answers `button <custom_id> clicked by <user>`.
  - Logged events: `GUILD_MEMBER_ADD`, `GUILD_MEMBER_REMOVE`, `MESSAGE_DELETE`,
    `MESSAGE_UPDATE`, `MESSAGE_REACTION_ADD`, `THREAD_CREATE`, `CHANNEL_CREATE`,
    `CHANNEL_DELETE`, `GUILD_ROLE_CREATE` / `GUILD_ROLE_DELETE`; anything else prints
    `dispatch <name>`.
- **Bounded log**: the transcript is flushed to stdout and cleared whenever it passes
  32 KiB, so a long session does not grow in memory.

### Permissions

Slash commands that manage the server check the caller's `member.permissions` bitfield
(Administrator implies every permission):

| Command | Required permission |
|---|---|
| `/purge` | Manage Messages (`1 << 13`) |
| `/role` | Manage Roles (`1 << 28`) |
| `/channel` | Manage Channels (`1 << 4`) |

A caller without the bit gets a plain "you need the ... permission" reply instead of the
action.

### Rate limits

`rest_call` retries HTTP 429 up to 3 times, sleeping `retry_after` seconds read from the
reply body (`retry_after_ms`), so bulk endpoint calls never drop a request on a rate limit.

### Honest boundaries

- `pkg/tls` (the TLS client under `http`) is **unaudited**; the bot token and all traffic to
  Discord rest on it. Do not treat this as hardened production cryptography.
- The gateway loop is a single connection with no sharding.
- Nothing is persisted between runs (no session id on disk), so a restart re-identifies.

## State and databases

Discord Blood keeps no database: it is stateless (the token is the only secret, from
`DISCORD_BOT_TOKEN`). If a bot feature needs persistence, a JSON file in Blood like bshift's
`.bshift/discord.json` is enough. BloodQL (github.com/UrosNikolic/bloodql) is a Blood-written
database GUI (PostgreSQL, MySQL, SQLite, ClickHouse) with C engines, macOS/Linux only - a
separate app, not a library dependency here.

## Files

| File | What it holds |
|---|---|
| `package.blood` | Manifest: entry `bdiscord.main`, dep `http` |
| `discord.blood` | REST: `rest_call` (429 retry, `Authorization: Bot <token>`), `retry_after_ms`, `api_url`, `auth_header`, `json_string`, `percent_encode`, `button_payload`, `json_array_len`, `message_ids_json`, JSON `Value` helpers, `decode_json`, `bot_token`, `default_category`, `parse_hex_color`, `slash_commands_json` |
| `gateway.blood` | Gateway: `identify_payload`, `heartbeat_payload`, `resume_payload`, `gateway_url_with_query`, `close_code`, `is_fatal_close`, `parse_u64`, `ready_*`, `application_id`, `message_*`, `command_body`, `option_text`, `member_permissions`, `has_permission`, `callback_text`, `callback_with_data`, `callback_deferred`, `slash_is_slow`, `SlashCall`, `slash_answer`, event field helpers, `gateway_run` |
| `main.blood` | CLI (`@derive(cli.Command) enum Cmd`), `parse_args`, `channel_type_word`, `showcase_embed_payload`, `exec_words`, `rest_print`, `purge_messages`, `main` provide block |
| `bdiscord_tests.blood` | Tests for payloads, URLs, JSON helpers, rate-limit parsing, percent-encoding, button/thread/purge payloads, event helpers, slash command list, chat replies and help text |
| `assets/dblood.png` | Discord Blood logo |

## Check it yourself

```sh
blood check apps/discord-blood
blood lint apps/discord-blood
blood test apps/discord-blood
```

---

<p align="center"><strong>Made with ♥ by Ayouboto</strong></p>
