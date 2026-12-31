# Discord Blood SDK

**v0.16.0-preview - published; v0.15.0-preview - previous published pre-release**

[Overview](../README.md) · [Install](INSTALL.md) · [Quickstart](QUICKSTART.md) · [API](API.md) · [Architecture](ARCHITECTURE.md) · [Compatibility](COMPATIBILITY.md) · [Roadmap](ROADMAP.md) · [Upgrade](MIGRATION.md) · [Tests](TESTING.md) · [Performance](PERFORMANCE.md) · [Live verification](LIVE-VERIFICATION.md) · [History](history/README.md) · [Security](../SECURITY.md) · [Contributing](../CONTRIBUTING.md) · [Changelog](../CHANGELOG.md)

> **Status:** `v0.16.0-preview` is the current published pre-release, integrated on Blood 0.0.26 (**736** tests, **57** benchmarks); M7-B focused live verification was executed on 2026-12-29 with live defects fixed and re-verified offline, followed by a final focused guided retest against corrected implementation `e5cabf5`. **Unreleased `develop/0.17.0` M1-M7-C offline preparation and Phase C smoke test** adds optional voice/voice-DAVE/voice-Opus/voice-FFmpeg/music packages and a prepared single-owner M7-C checklist; M7-B minimal live verification passed at `ac2734b` under Blood 0.0.26 (DAVE-encrypted audible generated tone, clean shutdown, guarded cleanup restoring 14 pre-existing commands). The accepted M7-C Phase C short encrypted playback smoke test passed under Blood 0.0.28 at `3709e5f` (DAVE protocol 1, owner-confirmed audible Demo Tone, equal 938 frames played/encrypted/sent, bounded clean shutdown; 17 temporary commands deployed and 14 pre-existing preserved); broader M7-C controls are **not executed or authorized**. **Blood 0.0.28 migration** was locally fast-forward integrated into `develop/0.17.0` from branch `migration/blood-0.0.28`; rollback branch `rollback/develop-0.17.0-blood-0.0.26` preserves `f0b8d80`, and nothing was pushed/published. It adds explicit `tls.Tls` provider wiring using pure-Blood `tls.Unaudited` (optional official `tls.awslc` opt-in, not mandatory), root `Grant source:`, updated `.Blood` lockfile, corrected standalone examples/docs/CI inventory, TLS/localhost-HTTPS regressions, production player config propagation with 30% default/50% controlled ceiling, deferred-component panel preservation, corrected soak metrics and M7-D polling plan. Phase C diagnostics corrections fixed strict JSON serialization (`timing` closing brace) and added persistent session `lifetime` vs current-track `timing` counters with deterministic tests. Final offline verification: main pure lane **908/908** + explicit music-bot-core **10/10** (**918** pure/offline) + strict native **22/22** (**940** distinct), **87** benchmarks, 0 lint findings, fresh consumers and 76-test bot pass, corrected 1800 s production-config soak recorded (`ok=true`, 0 underruns; synthetic in-process). Broader live controls/reconnect/second-participant/multi-guild, Linux/macOS and GitHub Actions remain unverified (GitHub Actions billing restriction unresolved). See the [project overview](../README.md), [0.16.0 release notes](release-notes-0.16.0-preview.md), [0.16.0 live verification record](LIVE-VERIFICATION-0.16.0.md), [Blood 0.0.28 migration](MIGRATION-0.0.28.md), [testing](TESTING.md), [M7-C checklist](M7C-OWNER-TESTING-CHECKLIST.md), [M7-D polling investigation plan](M7-D-INVESTIGATION-PLAN.md), [threat model](THREAT-MODEL.md) and [platform support](PLATFORM-SUPPORT.md).

## Choose a starting point

| Goal | Guide |
| --- | --- |
| Read the project overview | [README](../README.md) |
| Install the SDK in an independent project | [Installation](INSTALL.md) |
| Learn the SDK features | [Quickstart](QUICKSTART.md) |
| Try the SDK features offline | [Developer-experience tour](../examples/dx-tour/main.blood) |
| Review live soak requirements | [Live verification checklist](LIVE-VERIFICATION.md) |
| Try a complete bot without credentials | [Community notice board](WORKSHOP.md) |
| Read the implementation | [Workshop source](../apps/hello/workshop.blood) |
| Add commands and handlers | [Client package](../apps/bdiscord/README.md) |
| Optional voice lifecycle/transport/DAVE provider (unreleased 0.17.0 M1–M3) | [Voice guide](VOICE.md) |
| Understand the module layout | [Architecture](ARCHITECTURE.md) |
| Upgrade an existing application | [Migration](MIGRATION.md) |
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

Install Blood 0.0.28 (for the unreleased locally integrated candidate; published `v0.16.0-preview` remains on Blood 0.0.26) and a native linker. Extract the workspace to its own directory. Run these commands from the folder containing `workspace.blood`.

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

Read the [testing record](TESTING.md), [security policy](../SECURITY.md) and [known limitations](API.md). In particular, budget coordination is process-local and rate tracking belongs to each retained REST client. Stage multi-shard sessions separately from any existing deployment of the same bot. Blood's TLS implementation is unaudited; use an isolated development application and guild.
