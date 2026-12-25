<p align="center"><img src="apps/bdiscord/assets/dblood.png" width="150" alt="Discord Blood"></p>

# Discord Blood

**0.8.0 preview candidate · Made with ♥ by Ayouboto**
[API guide](docs/API.md) · [Migration](docs/MIGRATION.md) · [Test results](docs/TESTING.md) · [New in 0.8](docs/WORKSHOP.md) · [Release notes](docs/release-notes-0.8.0-preview.md)


Build a Discord bot in Blood. Start with [the sample bot](apps/hello/main.blood), then read the [client and CLI guide](apps/bdiscord/README.md). The [Architecture](docs/ARCHITECTURE.md) covers what changed and what still needs testing.

## Try 0.8.0 without a token

Publish a team notice, acknowledge it and try a second post during the channel cooldown. The [community workshop](docs/WORKSHOP.md) explains each response and links to the [complete Blood example](apps/hello/workshop.blood).

```
blood build --dev apps/hello -o showcase
./showcase --workshop-demo
./showcase --workshop-schema
./showcase --schedule-demo
```

The preview adds command modules, removable observers, permission guards, rate-limited commands, private errors, linked embeds, scheduled reminders and a guild sync preview. The original showcase remains available. Read the [0.8.0-preview release notes](docs/release-notes-0.8.0-preview.md).

Windows x86-64 verification is recorded in [Testing](docs/TESTING.md): 206 native tests, both development builds, an automated live run against Discord (16 PASS, 0 FAIL, 1 UNVERIFIED) and an interactive workshop run (12 PASS, 0 FAIL). Production Gateway loop results (HELLO, IDENTIFY, READY, 3 heartbeat acknowledgements, `RunReport` completed) are kept separate from a separate reconnection test loop (controlled interruption and RESUMED). Production-loop reconnection was not verified live, and the WebSocket close handshake stays UNVERIFIED because `http.WsConn.close` returns no status. The Windows binaries and live observations in the 0.7.0 section below belong to 0.7.0.

## Previous release 0.7.0

[Developer guide](docs/index.md) · [Grouped command example](apps/hello/main.blood) · [Network tests](apps/bdiscord/network_tests.blood)

Build grouped slash commands and collect button or menu interactions. The sample now offers opt-in shard discovery, startup registration, audit counts and one-file uploads. A retained REST client remembers observed rate limits and can invalidate cached messages by channel. Windows x86-64 verification is recorded in [docs/TESTING.md](docs/TESTING.md) (150 native tests). Authenticated live verification passed with a dedicated test bot: bot authentication, read-only guild access, Gateway HELLO, IDENTIFY, READY, session establishment, two heartbeat acknowledgements in 120 seconds, graceful shutdown and `RunReport` completion=completed. Reconnection, RESUME, live multi-sharding, uploads and moderation remain unverified.

## Previous release 0.6.1

Guild permission helpers now require matching guild IDs. The interaction parser distinguishes numeric string choices from user selections. Applications using `Rest.sync_epoch` also refresh snapshots after new messages and reconnects. Read the [migration notes](docs/MIGRATION.md) before upgrading.

## Choose a layout

- **This workspace archive** includes workspace.blood, std and pkg source. Extract to a new folder. Run the commands below from the directory containing workspace.blood.
- **Apps only** — select the two packages under apps from the workspace. For an existing Blood checkout, copy both folders under its apps directory. Avoid overwriting local changes or keeping two copies of the same namespace. For an exact upstream snapshot, use [Blood commit 6e78ffe](https://github.com/anomalyco/blood/tree/6e78ffe67d85e5f98313ce158257c69db66a1db1). The workspace archive is the tested layout.

Both require [Blood 0.0.22](https://github.com/anomalyco/blood/releases/tag/v0.0.22) and a working native linker toolchain. The Linux verification used Clang 19; the Windows x86-64 verification used the MSVC linker through Blood 0.0.22. Blood uses the native toolchain at build time. All application, example and test source is Blood. No external language runtime, embedded credentials, compiled binaries or local stores are included.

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

On Windows name the outputs showcase.exe and bdiscord.exe and invoke them with .\showcase.exe and .\bdiscord.exe. Windows x86-64 is verified with Blood 0.0.22 for 0.7.0 (150 native tests, check and lint clean, `--help`, `--demo`, `--probe` and `--plan` run); 0.6.1 passed 98 there and 0.6.0 passed 89. If your editor cannot find a package, open the workspace root instead of a single app directory.

### Windows runtime requirements

The prebuilt executables in `discord-blood-0.7.0-windows-x64.zip` link dynamically against the Microsoft C runtime: they import `VCRUNTIME140.dll` and the Universal CRT (`api-ms-win-crt-*`). The Universal CRT ships with Windows 10/11; `VCRUNTIME140.dll` comes from the Microsoft Visual C++ Redistributable for Visual Studio 2015-2022 (x64). Install that redistributable if the executables do not start. Builds produced from source with the Blood 0.0.22 toolchain use the same native linker and have the same requirement.

## Test in Discord

Blood's TLS implementation is unaudited. Use an isolated development application and a test server. Avoid production credentials, administrator grants and real moderation data.

1. Create an application in the [Discord Developer Portal](https://discord.com/developers/applications). Install it to a private test guild with the bot and applications.commands scopes. Start with View Channel, Send Messages and Embed Links.
2. Supply DISCORD_BOT_TOKEN through the process environment. Registration needs DISCORD_APPLICATION_ID and DISCORD_GUILD_ID. The optional live REST check also needs DISCORD_GUILD_ID. Keep credentials out of source, screenshots and shell history. No .env loader is required or included.
3. Run `./showcase --register` once to upsert the example’s ten commands. It leaves other command names alone. Register again after changing metadata. Modified names may leave previous commands in the guild.
4. Run `./showcase` to listen for up to 24 hours. Try /ping, /preview and /panel. Click Feedback and submit some text. The reply is private. Try the language selector and My ID. The default mode uses interactions. For !quote, enable Message Content in the Developer Portal and start with --prefix instead.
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
