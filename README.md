<p align="center"><img src="apps/bdiscord/assets/dblood.png" width="150" alt="Discord Blood"></p>

# Discord Blood

**0.4.0 preview · Made with ♥ by Ayouboto**
New in this preview — [Public API quickstart](PUBLIC-API.md) · [Migration](MIGRATION.md) · [DeepSeek handoff](DEEPSEEK.md) · [Verification](TESTING.md)


Build a Discord bot in Blood. Start with [the sample bot](apps/hello/main.blood), then read the [client and CLI guide](apps/bdiscord/README.md). The [engineering review](REVIEW.md) covers what changed and what still needs testing.

## Choose a layout

- **Workspace archive** includes workspace.blood, std and pkg source. Extract to a new folder. Run the commands below from the directory containing workspace.blood.
- **Source archive** contains the two packages under apps. For an existing Blood checkout, copy both folders under its apps directory. Avoid overwriting local changes or keeping two copies of the same namespace. For an exact upstream snapshot, use [Blood commit 6e78ffe](https://github.com/anomalyco/blood/tree/6e78ffe67d85e5f98313ce158257c69db66a1db1). The workspace archive is the tested layout.

Both require [Blood 0.0.22](https://github.com/anomalyco/blood/releases/tag/v0.0.22) and a working native linker toolchain. The Linux verification used Clang 19. Blood uses the native toolchain at build time. All application, example and test source is Blood. No external language runtime, embedded credentials, compiled binaries or local stores are included.

## Try it offline first

Run these commands at the workspace root. The last command renders the interactive panel as JSON without a token or network request.

```
blood check apps/bdiscord apps/hello
blood lint apps/bdiscord apps/hello
blood test --engine native apps/bdiscord apps/hello
blood build --dev apps/hello -o showcase
blood build --dev apps/bdiscord -o bdiscord
./showcase --demo
```

On Windows name the outputs showcase.exe and bdiscord.exe and invoke them with .\showcase.exe and .\bdiscord.exe. Windows has not been tested. If your editor cannot find a package, open the workspace root instead of a single app directory.

## Test in Discord

Blood's TLS implementation is unaudited. Use an isolated development application and a test server. Avoid production credentials, administrator grants and real moderation data.

1. Create an application in the [Discord Developer Portal](https://discord.com/developers/applications). Install it to a private test guild with the bot and applications.commands scopes. Start with View Channel, Send Messages and Embed Links.
2. Supply DISCORD_BOT_TOKEN through the process environment. Supply DISCORD_APPLICATION_ID and DISCORD_GUILD_ID for registration only. Keep credentials out of source, screenshots and shell history. No .env loader is required or included.
3. Run `./showcase --register` once to upsert the example’s nine commands. It leaves other command names alone. Register again after changing metadata. Modified names may leave previous commands in the guild.
4. Run `./showcase` to listen for up to 24 hours. Try /ping, /preview and /panel. Click Feedback and submit some text. The reply is private. Try the language selector and My ID. All responses in this example use interactions, so message content is unnecessary.
5. For a custom bot, change the handler functions and routes in apps/hello/main.blood. Rebuild only that application. Use separate Discord applications when testing the CLI and example concurrently.

## Original CLI

`./bdiscord --help` lists commands. `./bdiscord whoami` checks authentication. The original CLI's `listen` enables the privileged Message Content intent and defaults to 60 seconds. Enable it in the portal for that application. Set BDISCORD_CATEGORY_ID only for /channel. Enable server permissions only for features that need them. Run `./bdiscord listen --seconds 3600` for an hour.

**Important** · `./bdiscord register-commands GUILD_ID` is a bulk overwrite of this application's guild commands. Use a dedicated test application. The administrator CLI assumes a trusted local operator. Its explicit moderation operations act with the bot's privileges.

## Project layout

| Source | Role |
|---|---|
| apps/hello/main.blood | Working consumer, handlers and offline demo |
| apps/bdiscord/client.blood | Client, event parsing, callback registry, slash schemas |
| apps/bdiscord/messages.blood | Cards, buttons, menus and one-input modal |
| apps/bdiscord/api.blood | REST facade, registration and start helper |
| apps/bdiscord/gateway.blood | WebSocket session, heartbeat and built-ins |
| apps/bdiscord/workers.blood | Bounded delivery and acknowledgement workers |
| apps/bdiscord/discord.blood, ratelimit.blood | HTTP transport and delay parsing |
| apps/bdiscord/permissions.blood, purge.blood, interactions.blood | Validation, moderation planning and duplicate tracking |

The original source archive had no license file. The upstream notices in the workspace archive apply to the bundled Blood dependencies. Keep your project's existing license when merging.
