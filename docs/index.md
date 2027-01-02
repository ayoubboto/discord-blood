# Discord Blood SDK

**v0.21.0-preview published pre-release; v0.20.0-preview, v0.19.0-preview and v0.18.0-preview previous published pre-releases; v0.17.0-preview earlier published pre-release; v0.16.0-preview earlier published pre-release**

[Overview](../README.md) · [Install](INSTALL.md) · [Quickstart](QUICKSTART.md) · [API](API.md) · [Architecture](ARCHITECTURE.md) · [Compatibility](COMPATIBILITY.md) · [Roadmap](ROADMAP.md) · [Upgrade](MIGRATION.md) · [Tests](TESTING.md) · [Performance](PERFORMANCE.md) · [Live verification](LIVE-VERIFICATION.md) · [History](history/README.md) · [Security](../SECURITY.md) · [Contributing](../CONTRIBUTING.md) · [Changelog](../CHANGELOG.md)

> **Status:** **`v0.21.0-preview` is published as a GitHub pre-release on Blood 0.0.30 (published 2027-01-02).** It requires **Blood 0.0.30** (official lockfile `c28f09053cb2`, unchanged from v0.20) and aligns release-facing `bdiscord`, CLI, showcase, core/voice benchmark packages, optional voice/audio/music packages and applicable release-facing examples (`examples/music-bot*`, `examples/voice-*`) to `0.21.0`; independent helper/demo/benchmark manifests retain `0.1.0`. Offline verification on Windows x86-64: full **38-package** check ok, **0 lint findings**, **1133/1133 unique tests passed** (**1111/1111 pure/offline** + **22/22 strict native**; **33** new regression tests over the 1100-test baseline, **0** baseline tests removed), **87/87 benchmark availability** plus same-host measured comparison vs v0.20 (median -0.03%, 43 faster/44 slower, host variance, no speedup claim), CLI/showcase/scaffold/deploy fixtures, fresh core/voice/legacy-`Command`/Opus/DAVE/FFmpeg consumers, production preflight **11/11 positive** with wrong-compiler/missing-commit negatives fail-closed, isolated private standalone bot copy **76/76** bot-owned tests, 6-guild overlap stress and repeated playback/seek/skip/cancel cleanup regressions, archive extraction/smoke, documentation and hygiene checks pass. Strict native tests and consumers used hash-verified official libdave 1.3.0 and libopus 1.6.1 in an isolated temporary environment plus FFmpeg 9.0.1 (providers not bundled). **Previous published `v0.20.0-preview`, `v0.19.0-preview` and `v0.18.0-preview` remain on Blood 0.0.30**; **`v0.17.0-preview` remains on Blood 0.0.29** and **`v0.16.0-preview` remains on Blood 0.0.26**. The original immutable tagged snapshot retains historical release-candidate wording in its files; current-main documentation records publication status. **No live Discord, OAuth2 or endpoint-delivery operation was performed under Blood 0.0.29 or Blood 0.0.30**; historical live evidence remains M7-B minimal verification under Blood 0.0.26 and M7-C Phase C under Blood 0.0.28. Linux/macOS and hosted GitHub Actions remain unverified (existing billing restriction). See the [project overview](../README.md), [v0.21.0-preview release notes](release-notes-0.21.0-preview.md), [v0.20.0-preview release notes](release-notes-0.20.0-preview.md), [Audio engine](V021-AUDIO-ENGINE.md), [Audio processing](V021-AUDIO-PROCESSING.md), [Music framework](V021-MUSIC.md), [Audio sources](V021-AUDIO-SOURCES.md), [Voice guide](VOICE.md), [Music guide](MUSIC.md), [testing](TESTING.md), [Blood 0.0.30 migration](MIGRATION-0.0.30.md), [threat model](THREAT-MODEL.md) and [platform support](PLATFORM-SUPPORT.md).

## Choose a starting point

| Goal | Guide |
| --- | --- |
| Read the project overview | [README](../README.md) |
| Install the SDK in an independent project | [Installation](INSTALL.md) |
| Learn the SDK features | [Quickstart](QUICKSTART.md) |
| Try the SDK features offline | [Developer-experience tour](../examples/dx-tour/main.blood) |
| Preview and apply command deployment safely | [Deploy CLI guide](DEPLOY-CLI.md) |
| Review live soak requirements | [Live verification checklist](LIVE-VERIFICATION.md) |
| Try a complete bot without credentials | [Community notice board](WORKSHOP.md) |
| Simulate commands and diagnose failures offline | [Simulator guide](SIMULATOR.md) |
| Read the implementation | [Workshop source](../apps/hello/workshop.blood) |
| Add commands and handlers | [Client package](../apps/bdiscord/README.md) |
| Serve verified HTTP interactions | [HTTP interactions endpoint](HTTP-INTERACTIONS.md) |
| Receive verified inbound Webhook Events | [Webhook Events endpoint](WEBHOOK-EVENTS.md) |
| Configure linked-role metadata and user role connections | [Role connections](ROLE-CONNECTIONS.md) |
| Authorize users with OAuth2 and PKCE | [OAuth2 framework](OAUTH2.md) |
| Collect paginated REST results safely | [Bounded pagination](PAGINATION.md) |
| Optional voice lifecycle/transport/DAVE provider (v0.17.0-preview published) | [Voice guide](VOICE.md) |
| Understand the module layout | [Architecture](ARCHITECTURE.md) |
| Upgrade an existing application | [Migration](MIGRATION.md) |
| Review the published 0.21.0-preview release | [0.21.0-preview release notes](release-notes-0.21.0-preview.md) |
| Review the published 0.20.0-preview release | [0.20.0-preview release notes](release-notes-0.20.0-preview.md) |
| Review the previous published 0.19.0-preview release | [0.19.0-preview release notes](release-notes-0.19.0-preview.md) |
| Review the previous published 0.18.0-preview release | [0.18.0-preview release notes](release-notes-0.18.0-preview.md) |
| Review the 0.17.0-preview published release | [0.17.0-preview release notes](release-notes-0.17.0-preview.md) |
| Review the 0.16.0 release | [0.16.0-preview release notes](release-notes-0.16.0-preview.md) |
| Review the 0.13.0 release | [0.13.0-preview notes](release-notes-0.13.0-preview.md) |
| Review the 0.15.0 release | [Changelog](../CHANGELOG.md) - [0.15.0-preview release notes](release-notes-0.15.0-preview.md) |
| Review the 0.14.0 release | [Changelog](../CHANGELOG.md) - [0.14.0-preview release notes](release-notes-0.14.0-preview.md) |
| Review the 0.13.2 toolchain changes | [Changelog](../CHANGELOG.md) - [0.13.2-preview release notes](release-notes-0.13.2-preview.md) |
| Review the 0.13.1 hotfix changes | [0.13.1-preview release notes](release-notes-0.13.1-preview.md) |
| Try management, moderation and attachments offline | [Management tour](../examples/management-tour/main.blood) |
| Build a paged guide and a feedback form | [Studio](STUDIO.md) |
| Review historical reports and verification records | [History](history/README.md) |
| Report a security issue | [Security policy](../SECURITY.md) |

## Run your first example

Install Blood 0.0.30 (for the published `v0.21.0-preview` pre-release and previous published `v0.20.0-preview`/`v0.19.0-preview`/`v0.18.0-preview` pre-releases; `v0.17.0-preview` remains on Blood 0.0.29, and `v0.16.0-preview` remains on Blood 0.0.26) and a native linker. Extract the workspace to its own directory. Run these commands from the folder containing `workspace.blood`.

```sh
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

Read the [testing record](TESTING.md), [security policy](../SECURITY.md) and [known limitations](API.md). In particular, shared-state and shared rate-limit reference providers are single-process in-memory simulations; Gateway IDENTIFY permits remain process-local; shared runtime covers the pure/non-effectful supervisor/rolling path; effectful shared runtime coordination is deferred; shutdown is cooperative and bounded; and Blood's TLS implementation is unaudited. Stage multi-shard sessions separately from any existing deployment of the same bot and use an isolated development application and guild.
