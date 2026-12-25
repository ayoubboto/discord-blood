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

- **op 10 Hello**: read `heartbeat_interval`, send Identify.
- **op 2 Identify**: `intents = 38405` (GUILDS 1 + GUILD_MODERATION 4 + GUILD_MESSAGES 512
  + GUILD_MESSAGE_REACTIONS 1024 + DIRECT_MESSAGES 4096 + MESSAGE_CONTENT 32768), properties
  os `windows`, browser/device `blood`.
- **op 1 Heartbeat**: every `heartbeat_interval` ms with the last sequence number (`null`
  before the first event), and immediately on a server op 1 request.
- **op 11** heartbeat ack; **op 7** reconnect requested and **op 9** invalid session end the
  loop; a closed socket ends it too.
- **op 0 Dispatch**:
  - `READY` prints the bot name and id; `GUILD_CREATE` prints the guild name and id.
  - `MESSAGE_CREATE` prints channel, author and content (with `[bot]` for bots) and answers
    chat commands through `command_body`: `!ping` -> `pong from Blood`, `!help` -> the command
    list, `!echo <text>` -> the text back, `!embed` -> the showcase embed, `!id` -> channel and
    message ids.
  - `INTERACTION_CREATE` type 2 (application command) prints `/name from user` and calls
    `slash_answer`, then POSTs the callback to `/interactions/<id>/<token>/callback`.
    Type 3 (message component / button) answers `button <custom_id> clicked by <user>`.
  - Logged events: `GUILD_MEMBER_ADD`, `GUILD_MEMBER_REMOVE`, `MESSAGE_DELETE`,
    `MESSAGE_UPDATE`, `MESSAGE_REACTION_ADD`, `THREAD_CREATE`, `CHANNEL_CREATE`,
    `CHANNEL_DELETE`, `GUILD_ROLE_CREATE` / `GUILD_ROLE_DELETE`; anything else prints
    `dispatch <name>`.

### Rate limits

`rest_call` retries HTTP 429 up to 3 times, sleeping `retry_after` seconds read from the
reply body (`retry_after_ms`), so bulk endpoint calls never drop a request on a rate limit.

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
| `gateway.blood` | Gateway: `identify_payload`, `heartbeat_payload`, `parse_u64`, `ready_*`, `message_*`, `command_body`, `option_text`, `callback_text`, `SlashCall`, `slash_answer`, event field helpers, `gateway_run` |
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
