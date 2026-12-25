# Discord Blood SDK

**0.8.0 preview candidate** · [Start here](../README.md) · [API](API.md) · [Upgrade](MIGRATION.md) · [Internals](ARCHITECTURE.md) · [Tests](TESTING.md)

## Choose a starting point

| Goal | Guide |
| --- | --- |
| Try a complete bot without credentials | [Community notice board](WORKSHOP.md) |
| Read the implementation | [Workshop source](../apps/hello/workshop.blood) |
| Add commands and handlers | [Client package](../apps/bdiscord/README.md) |
| Upgrade an existing application | [Migration](MIGRATION.md) |
| Review this release | [0.8.0-preview notes](release-notes-0.8.0-preview.md) |
| Review the previous release | [0.7.0 notes](release-notes-0.7.0.md) |

## Run your first example

Install Blood 0.0.22 and a native linker. Extract the workspace to its own directory. Run these commands from the folder containing `workspace.blood`.

```
blood build --dev apps/hello -o showcase
./showcase --demo
./showcase --plan 4 2 4
```

On Windows use `.\showcase.exe`. The first example renders a panel offline. The second shows four shard starts in two concurrency buckets. No bot account is required for either.

## Build a grouped command

The [example application](../apps/hello/main.blood) registers a root command, then dispatches the selected path through one handler. Here is the part that defines the group.

```blood
let guide = bdiscord.SlashBuilder.new("guide","Browse SDK examples")
let sdk = bdiscord.SlashBuilder.new("sdk","SDK information")
sdk.sub(bdiscord.SlashBuilder.new("version","Show the installed SDK version"))
guide.group(sdk)
```

Call `client.slash(guide,lookup)` and check its result. Inside `lookup`, match `e.subcommand == "sdk version"`. The SDK validates names, nesting and duplicate keys before registration.

## Pick a live mode

Use a dedicated development guild. Supply a fresh bot token through the process environment. Keep it out of prompts, source files and command arguments. Grant just the permissions needed for the chosen mode.

| Showcase arguments | Effect |
| --- | --- |
| `--probe` | Public unauthenticated HTTPS check. A successful response confirms reachability only. |
| `--smoke` | Authenticated read of the bot identity. |
| `--register` | Upsert the sample guild commands and exit. Requires application and guild IDs. |
| `--sync` | Upsert the same commands, then connect one client if all writes succeed. |
| No arguments | Connect one interaction client without writing command definitions. |
| `--auto-shards` | Read Gateway Bot discovery and launch recommended shards. Use one launcher per bot. |
| `--audit-count GUILD_ID` | Read up to 25 audit entries and print only the count. Requires View Audit Log. |
| `--upload-demo CHANNEL_ID` | Post one small sdk.txt file. Requires Send Messages and Attach Files. |

For registration set `DISCORD_APPLICATION_ID` and `DISCORD_GUILD_ID` alongside `DISCORD_BOT_TOKEN`. Existing commands with matching names can change. Other commands are preserved. In a test guild try `/guide sdk version` and `/guide sdk features`.

## Before deployment

Read the [testing record](TESTING.md) and [known limitations](API.md). In particular, budget coordination is process-local and rate tracking belongs to each retained REST client. Stage multi-shard sessions separately from any existing deployment of the same bot.
