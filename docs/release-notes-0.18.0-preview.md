# Discord Blood v0.18.0-preview — Developer Experience, Typed Commands, Project Scaffolding and Safe Deployment

> **Status:** published as the `v0.18.0-preview` GitHub pre-release. Builds with **Blood 0.0.30** on Windows x86-64. The previous published `v0.17.0-preview` pre-release remains unchanged on Blood 0.0.29; its release notes, tag, assets and historical live evidence remain preserved. No live Discord verification has been performed under Blood 0.0.29 or Blood 0.0.30; historical live playback evidence was recorded under Blood 0.0.26 and Blood 0.0.28. Linux, macOS and hosted GitHub Actions remain unverified. See [Verification](#verification), [Test-count reconciliation](#test-count-reconciliation), [Historical live playback evidence](#historical-live-playback-evidence), [Release artifacts](#release-artifacts) and [Known limitations](#known-limitations).

Discord Blood is a Discord SDK and bot CLI written entirely in Blood. Version 0.18.0-preview adds command-authoring ergonomics, generated help, typed derived autocomplete, fluent component policies, improved offline simulator diagnostics and safe CLI scaffolding/deployment while keeping the core SDK pure-Blood, dependency-light and source-compatible. **Blood 0.0.30 is required.**

## Highlights

- **Blood 0.0.30 compatibility:** official `.Blood` lockfile packages move from `e81cbcb1b714` (`v0.0.29`) to `c28f09053cb2` (`v0.0.30`) with unchanged content hashes; CI archives/checksums, production preflight and docs require Blood 0.0.30. Blood 0.0.30 has no public `std/`/`pkg/` API changes; stricter ownership/borrowing rules and the checkout-pin floor required no Discord Blood source changes. See [MIGRATION-0.0.30.md](MIGRATION-0.0.30.md).
- **Typed `Mentionable` options:** `@derive(bdiscord.Command)` maps `Mentionable` and `Option<Mentionable>` fields to Discord `MENTIONABLE` options; decoded values carry the id plus optional resolved user/role snapshots and `is_user()`/`is_role()` helpers. `CommandOptions` and generated decoders expose typed mentionable access, including through registration and the offline simulator.
- **Named permissions:** `@bdiscord.Command(permissions: "manage_messages, ban_members")` accepts comma-separated Discord permission names (case-insensitive, optional `perm_` prefix), including bits 48–52. `permission` and `permissions` are mutually exclusive even for an explicit `permission: 0`; `command_permission_mask` exposes the same validation/mapping at runtime.
- **Fluent command policies:** `CommandPolicy.new()` with `.cooldown(...)`, `.check(...)`, `.middleware(...)`, `.ack(...)` and `.defer_ephemeral()` composes immutable policies. Existing `CommandPolicy` struct literals remain supported.
- **Generated command help:** `Client.command_help(name)`, `Client.command_help_json(name)` and `Client.help_json()` generate human-readable and structured JSON help from registered schemas and route metadata, including usage, argument types, choices, bounds, channel/file types, subcommands/groups, permission names, cooldowns and command flags. See [COMMAND-HELP.md](COMMAND-HELP.md).
- **Derived autocomplete:** `Client.command_decl_autocomplete<T>` / `command_decl_autocomplete_policy<T>` and the matching `CommandModule` methods register a derived command with a typed autocomplete callback after verifying the command declares an autocomplete option. Duplicate typed routes are rejected before mutation; manual routes remain supported. `CommandContext.focused_option()`/`focused_value()`/`focused_is(name)` and `CommandOptions.focused_key()` inspect the focused option.
- **Fluent component policies:** `ComponentPolicy.new()` with `.owner_param(...)`, `.require_permission(...)`, `.check(...)`, `.guard(...)`, `.middleware(...)`, `.cooldown(...)`, `.ack(...)` and `.defer_ephemeral()` composes component-route policies; `ComponentPolicy.from_command(policy)` reuses command defaults and `ComponentRoute.with_policy(policy)` applies them with validation. Existing route builders and direct field assignments remain supported; privacy and authorization still run server-side.
- **Offline project scaffolding (`bdiscord new`):** `bdiscord new <NAME> [--tag TAG] [--dry-run]` creates a minimal Blood 0.0.30 derived `/ping` project (`package.blood`, `main.blood`, `README.md`) pinned to `v0.18.0-preview` by default. The generated README requires **Blood 0.0.30 or newer** for the default release, records accurate compiler requirements for known historical tags (for example `v0.17.0-preview`/Blood 0.0.29 and `v0.16.0-preview`/Blood 0.0.26) and defers to the selected tag's release notes for arbitrary custom tags rather than inventing a requirement. It validates project names and Git tags, previews with `--dry-run`, stages files in a sibling directory, never overwrites an existing directory and cleans up after failures. No token, network request or Discord connection is used.
- **Improved simulator diagnostics:** `bdiscord try`, script steps and the simulator API now report `status`, `error_kind`, `error_field`, `retry_ms` and an actionable `suggestion` derived from registered schemas/routes. Structured rejection metadata is attached to failure replies and survives custom `on_failure` renderers; legacy default failure text still classifies conservatively. CLI exit statuses are `0` success/help, `1` failed interaction/script step and `2` usage/input errors. See [SIMULATOR.md](SIMULATOR.md).
- **Consumer-defined command deployment:** `bdiscord deploy --commands JSON|--commands-file PATH` accepts your own command schema (the `Client.commands()` JSON array), exported directly with `deploy_export_commands_json(bot)` / `deploy_export_commands_file(bot, path)`. Consumer schemas are fully validated and bounded (1 MiB, 130 commands) before any HTTP write; invalid input never falls back to demonstration commands. The built-in registry is preview/demonstration-only unless `--allow-built-in` is passed explicitly.
- **Safe deployment preview and diff:** `bdiscord deploy` previews by default through the read-only planner; writes require explicit `--apply` with `--mode create-only|update-only|replace`; `--prune NAMES` and `--bulk-replace` are separate explicit opt-ins; `--remote`/`--remote-file` fixtures are read-only and need no token. Human and `--json` reports include safe operation/collision/status counters and `commands_source`. See [DEPLOY-CLI.md](DEPLOY-CLI.md).

## Practical examples

### Named permissions and typed mentionable

```blood
/// Assign a role or member.
@derive(bdiscord.Command)
@bdiscord.Command(name: "assign", permissions: "manage_roles, mention_everyone")
pub struct Assign {
    /// Member or role to assign.
    pub target: bdiscord.Mentionable,
}

priv fn assign_handler(ctx: bdiscord.CommandContext, state: bdiscord.StateStore) -> Result<bdiscord.Reply, bdiscord.CommandError> {
    let _ = state.len()
    let args = Assign.from_context(ctx)?
    let kind = if args.target.is_role() { "role" } else { "member" }
    .Ok(bdiscord.reply("Assigning ${kind} ${args.target.id}"))
}
```

### Fluent command policy, derived autocomplete and generated help

```blood
let policy = bdiscord.CommandPolicy.new()
    .cooldown(1000u64, "user")
    .check(bdiscord.Check.guild_only())
    .middleware(bdiscord.Middleware { name: "audit", run: audit_middleware })
    .defer_ephemeral()

bot.command_decl_policy<Assign>(policy, assign_handler)
bot.command_decl_autocomplete<Search>(search_handler, search_autocomplete)

let .Some(help) = bot.command_help("/assign")
let all_help_json = bot.help_json()
// Print help to a terminal or serve it from your own command.
```

### Fluent component policy

```blood
let route = bdiscord.ComponentRoute.new("button", "assign:{owner}:{id}", assign_button)
let .Ok(route) = route.with_policy(
    bdiscord.ComponentPolicy.new()
        .owner_param("owner")
        .require_permission(bdiscord.PERM_MANAGE_ROLES)
        .check(bdiscord.Check.guild_only())
        .cooldown(1000u64, "user")
        .defer_ephemeral(),
) else { return }
let _ = bot.component_route(route)
```

### Scaffold, preview and deploy safely

```sh
# Build the CLI from the workspace root.
blood build --dev apps/bdiscord-cli -o bdiscord

# Create a minimal project offline (or preview with --dry-run).
./bdiscord new mybot
cd mybot
blood pkg lock

# Preview deployment without a token using a deterministic remote fixture.
./bdiscord deploy --app 1 --guild 10 --remote "[]" --commands-file commands.json --json

# Export your real app's commands, then preview and explicitly apply.
# let .Ok(_) = bdiscord.deploy_export_commands_file(app(), "commands.json") else { return 1u8 }
./bdiscord deploy --commands-file commands.json --json
./bdiscord deploy --commands-file commands.json --apply --mode create-only --json
```

## Migration guidance

### From `v0.17.0-preview` (Blood 0.0.29) to `v0.18.0-preview` (Blood 0.0.30)

1. Install the verified official Blood 0.0.30 toolchain for your platform and confirm `blood --version` reports `0.0.30`.
2. Update your lockfile with `blood pkg update` and `blood pkg lock`; official `.Blood` packages move to `c28f09053cb2` (`v0.0.30`) with unchanged content hashes.
3. Update your Discord Blood dependency to `v0.18.0-preview`. Use the same tag for `bdiscord` and any optional voice/audio/music packages.
4. Run `blood check`, `blood lint`, `blood test --engine native --skip-tag native` and `blood build --dev`.
5. Re-check any code affected by Blood 0.0.30's stricter ownership/borrowing rules (`lent` local rebind while an inline borrow is live and `view_escapes`); the SDK itself required no source changes. On non-Windows AArch64, Blood 0.0.30 requires Clang 18+ / Apple Clang 17+.

The SDK API is additive and source-compatible. Existing `CommandPolicy`/`ComponentRoute` literals, manual autocomplete routes, `sync_*`/`plan_*` deployment APIs and all REST/Gateway/voice/music APIs keep working. `bdiscord new` now defaults to `v0.18.0-preview` and generates a Blood 0.0.30 manifest; pass `--tag` to select another tag. Adoption of the new command/help/component-policy/deploy features is optional. See [MIGRATION.md](MIGRATION.md) and [MIGRATION-0.0.30.md](MIGRATION-0.0.30.md).

## Versioning and compatibility

| Component | Version / requirement |
| --- | --- |
| Release-facing SDK (`bdiscord`), CLI, showcase (`hello`), core/voice benchmark packages | **0.18.0** |
| Optional voice/audio/music packages and applicable release-facing examples (`examples/music-bot*`, `examples/voice-*`) | **0.18.0** |
| Independent helper/demo/benchmark manifests (`apps/bdiscord-bench-effect`, `apps/bdiscord-bench-scheduler`, `examples/commands-tour`, `examples/dx-tour`, `examples/feature-tour`, `examples/management-tour`, `examples/minimal-bot`, `examples/m52-*`) | **0.1.0** (preserved unchanged) |
| Compiler | **Blood 0.0.30** (Windows x86-64 archive SHA-256 `cd2afe5aeeb4a63d72cf7800b27bb349a99b069ddbae7592852778dbf9fddbec`; Linux x86-64 CI pin `634709a5df3dcea0b6922ad6d48c426cfe92987f1457c4a13e678ab4915cf1ab`) |
| TLS provider | Explicit `tls.Tls` required; pure-Blood `tls.Unaudited` default in CLI/tests/examples; optional official `tls.awslc`/`crypto.awslc` opt-in |
| Release status | `v0.18.0-preview` is published as the current GitHub pre-release on Blood 0.0.30; previous `v0.17.0-preview` remains published on Blood 0.0.29; `v0.16.0-preview` remains on Blood 0.0.26 |

- `source:` is required on root `Grant` entries; consumers naming `tls.Unaudited` need a direct `tls` dependency and must remove conflicting transitive TLS grants.
- No custom cryptography is added to the SDK; Blood TLS/crypto remain upstream pre-alpha implementations and are unaudited.
- Local snapshot consumers that pull packages through transitive `file://` sources need `BLOOD_PKG_ALLOW_LOCAL=1` for Blood package commands; this is a local testing convenience, not a publication path.

## Installation

Install the published `v0.18.0-preview` release with Blood 0.0.30:

```sh
blood new mybot
cd mybot
blood pkg add github:ayoubboto/discord-blood@v0.18.0-preview --path apps/bdiscord --dry-run
blood pkg add github:ayoubboto/discord-blood@v0.18.0-preview --path apps/bdiscord
blood pkg lock
```

You can also run `bdiscord new mybot` (building the CLI from this workspace) to generate a ready-to-lock project pinned to `v0.18.0-preview`. Do not use `v0.17.0-preview` or older tags with Blood 0.0.30.

### Optional native dependencies

| Provider | Library / tool | Behavior |
| --- | --- | --- |
| `bdiscord_voice_dave` | Official `discord/libdave` v1.3.0 | Dynamically loaded via small C ABI shim; pinned library/archive SHA-256; fail-closed when missing, incompatible or integrity-mismatched; not linked into core/pure voice |
| `bdiscord_voice_opus` | Official Xiph.Org libopus 1.6.1 | Dynamically loaded via small C ABI shim; pinned source/Windows DLL SHA-256; explicit isolated contexts with cleanup; fail-closed when missing/invalid |
| `bdiscord_voice_ffmpeg` | User-installed FFmpeg CLI (9.0.1 verified locally on Windows) | Local-path-only protocol whitelist, bounded output/timeout and fail-closed missing/error paths; not bundled |
| `bdiscord` / `bdiscord_voice` | None | No native library, FFI grant or codec dependency; ordinary bots need only core `bdiscord` |

Provider binaries are ignored local dependencies and are never committed. Strict native tests require the verified libraries and FFmpeg; core and pure voice consumers do not.

## Verification

> All results below are Windows x86-64 offline verification of the final corrected `v0.18.0-preview` release source tree under Blood 0.0.30. No live Discord operation was performed.

| Check | Result |
| --- | --- |
| Full workspace `blood check` / `blood lint` | `ok: check` / **0 lint findings** across 36 packages |
| Workspace tests | **955/955 unique tests passing**: **933/933 pure/offline** + **22/22 strict native** |
| New regression tests | **23** new pure/offline tests over the 932-test `v0.17.0-preview` baseline; **0** baseline tests removed |
| Package counts | `apps/bdiscord` **755/755**, `apps/bdiscord-voice` **115/115**, `apps/hello` **17/17**, production example **27 pure + 1 strict native**, `examples/music-bot` **7/7**, `examples/music-bot-core` **10/10**, plus `bdiscord-voice-interop` pure **1/1** and `examples/m52-help` **1/1** |
| Benchmarks | **87/87 available** (`ok=true`; 57 core + 30 voice/DAVE/audio/music; single-sample availability run, not a performance campaign) |
| CLI / showcase / simulator | `bdiscord --version` = `bdiscord 0.18.0`; `showcase --demo` exit 0; commands/dx/feature/management tours, music-bot simulator (all 20 flags true), `m52` `try`/`inspect`/`doctor` pass |
| Scaffold / consumer / deploy fixtures | `bdiscord new` offline scaffold and dry-run pass; generated README requires Blood 0.0.30 for the default release with historical-tag mappings and generic custom-tag guidance; default generated project resolves the public `v0.18.0-preview` tag, locks/checks/builds and passes offline `try`/`inspect`/`doctor`; fresh isolated core consumer passes; consumer command export and `bdiscord deploy` read-only preview/negative fixtures pass |
| Production preflight | **11/11 positive** under Blood 0.0.30 with `core/voice/production 0.18.0`, verified official libopus 1.6.1 and libdave 1.3.0; wrong-compiler and missing-env negatives fail closed |
| Isolated standalone bot verification | **76/76** tests; check/lint/build pass in an isolated temp copy (private source not included in release archives) |
| Strict native lane | **22/22 passed** (libdave 6, libopus 8, FFmpeg 1, interop 1, workload 5, production 1) in an isolated temporary copy using recovered, hash-verified official libdave 1.3.0 and libopus 1.6.1 plus FFmpeg 9.0.1; cleanup assertions passed |
| Native provider consumers | Fresh Opus, DAVE and FFmpeg consumers passed lock/check/lint/test (**1/1** each)/build/run; Opus reported `integrity=true version=1.6.1 active=0`; DAVE reported `integrity=true protocol=1 active=0 logs_discarded=7`; FFmpeg reported `available=true missing_fail_closed=true` |
| Source archive | Built with `tools/package-public.ps1 -Version 0.18.0-preview` outside the repository; private metadata/tooling excluded; fresh extraction check/lint/build/smoke passed |
| Windows release archive | Windows x86-64 `bdiscord.exe` reports `bdiscord 0.18.0`; `showcase.exe --demo` exits 0; source workspace, docs, examples, licenses and `PACKAGE-README.txt` included; SHA-256 verified on fresh extraction |
| Documentation / hygiene | Markdown UTF-8 and relative link/asset validation pass; badge SVG/JSON parse; no tracked credentials, private identifiers, personal paths or binaries; public archives contain no private tooling or credentials |

Details are recorded in [TESTING.md](TESTING.md).

## Test-count reconciliation

- **Historical `v0.17.0-preview` baseline:** **932 unique tests** = **910 pure/offline** + **22 strict native**. The published release reported **942 executions** because CI had an explicit `examples/music-bot-core` step in addition to the main pure lane: those 10 tests were already included in the 910-test main pure/offline lane and were executed a second time. The historical evidence is preserved; the repeated count is not a distinct-test count.
- **Current `v0.18.0-preview` inventory:** **955 unique tests** = **933 pure/offline** + **22 strict native**. The 23 new regression tests (Mentionable/named permissions/CommandPolicy, derived autocomplete, component policy, generated help, simulator diagnostics, scaffold, deploy CLI) are pure/offline and add to the 932-test baseline with zero baseline tests removed. **87** benchmarks are preserved.
- **Execution result:** all **955/955 unique tests passed** on the candidate under Blood 0.0.30 on Windows x86-64: **933/933 pure/offline** plus **22/22 strict native**. Strict native execution used recovered, hash-verified official libdave 1.3.0 and libopus 1.6.1 in an isolated temporary copy (providers remain ignored local dependencies and are not committed or bundled) with FFmpeg 9.0.1. Opus/DAVE/FFmpeg consumers and production preflight also passed with native resources cleaned up.
- **CI accounting:** the redundant explicit `music-bot-core` step was removed from both Linux and Windows CI jobs while keeping `examples/music-bot-core` in the main pure/offline lane, so coverage is unchanged and future CI runs do not double-count executions.

## Historical live playback evidence

No live Discord verification was performed under Blood 0.0.29 or Blood 0.0.30. Accepted live evidence remains historical:

| Blood version | Scope and result |
| --- | --- |
| 0.0.26 | Minimal dedicated-test-resource verification: DAVE negotiation (protocol 1), encrypted outbound generated-tone playback confirmed audible by the owner, bounded clean shutdown and guarded cleanup restoring pre-existing commands |
| 0.0.28 | Short encrypted playback smoke test: DAVE protocol 1, transport mode `aead_aes256_gcm_rtpsize`, owner-confirmed audible synthetic Demo Tone, equal **938** frames played/encrypted/sent, bounded clean shutdown and zero active resources |

Broader live controls, reconnect/RESUME, second-participant/authorization, moderator/DJ roles, multi-guild live operation, extended live playback and audio receive/recording remain unverified. Additional manual Discord testing remains deferred and is not a blocker for preview release preparation; it must be completed before claiming broader live support.

## Performance observations

- All **87** benchmarks remain present and **available** under Blood 0.0.30 (`ok=true`; 57 core + 30 voice/DAVE/audio/music). The release-preparation verification used a single-sample availability run (`--samples 1 --min-ms 1 --json`), not a comparative performance campaign; it makes no speed or regression claim.
- Historical full Blood 0.0.29 and earlier benchmark baselines remain recorded in [PERFORMANCE.md](PERFORMANCE.md).
- No new soak was run: playback scheduling, audio, voice and pump-cadence code paths were unchanged in this release line. Corrected 1800-second synthetic production-config soak evidence remains historical Blood 0.0.28 evidence (`ok=true`, 0 underruns; synthetic in-process).

## Release artifacts

Published as assets on the `v0.18.0-preview` GitHub pre-release:

- `discord-blood-0.18.0-preview-source.zip` — public source tree from the final release commit; no binaries, credentials or local stores.
- `discord-blood-0.18.0-preview-source.tar.gz` — public source tree in tar.gz form.
- `discord-blood-0.18.0-preview-windows-x86_64.zip` — Windows x86-64 `bdiscord.exe`, `showcase.exe`, source workspace, docs, examples, licenses and `PACKAGE-README.txt`.
- `SHA256SUMS` and `SHA256SUMS.txt` — SHA-256 checksums for the three archives.

Verify checksums from the directory containing `SHA256SUMS`:

- PowerShell: `Get-FileHash <file> -Algorithm SHA256`
- Linux/macOS: `sha256sum -c SHA256SUMS`

## License and attribution

Discord Blood is released under the MIT License. The source and Windows archives include `LICENSE` and preserved upstream notices under `licenses/` (`THIRD-PARTY-NOTICES.md`, `UNICODE-LICENSE.txt`, `opus-COPYING.txt`); no upstream notice or attribution was removed.

## Known limitations

- **No live Discord verification under Blood 0.0.29 or Blood 0.0.30.** Historical live evidence comes from Blood 0.0.26 and Blood 0.0.28 only. Broader live voice/controls, reconnect/RESUME, second-participant/authorization, moderator/DJ roles, multi-guild live operation, extended live playback and audio receive/recording remain unverified.
- **Native providers are not bundled:** the 22 strict native tests and Opus/DAVE/FFmpeg consumer checks passed using separately installed, hash-verified official libdave/libopus libraries in an isolated environment; provider binaries are not committed or included in release archives. Core `bdiscord` and pure `bdiscord_voice` require no native library.
- **Scaffold tag compatibility:** `bdiscord new` defaults to `v0.18.0-preview`/Blood 0.0.30. The generated manifest and starter use the current package layout; when selecting a historical tag, follow that release's installation guide for any tag-specific manifest or provider differences.
- **Linux/macOS and GitHub Actions:** Linux and macOS are unverified; hosted GitHub Actions remains blocked by the existing billing restriction (workflow jobs fail before running steps). Only Windows x86-64 offline verification is claimed.
- **TLS/crypto:** Blood `pkg/tls` and crypto remain pre-alpha and unaudited; no independent security audit is claimed. No custom cryptography was added.
- **Audio/media limits:** streaming Ogg partial-boundary volume conversion fails closed (`UnsupportedFormat`/`TrackFailed`); exact in-memory conversion is supported. No audio receive/recording exists.
- **SDK limits:** single-process shard coordination, cooperative cancellation, no HTTP interaction signature verification and existing Gateway WebSocket compression limits remain. The CLI deploy command does not dynamically introspect compiled Blood projects and does not provide manifest/rollback/cleanup/global deployment; use the production example or SDK planners for those workflows.
- **Local snapshot testing:** transitive `file://` snapshot consumers need `BLOOD_PKG_ALLOW_LOCAL=1` for package commands (local testing only).

## Remaining verification checklist

- [x] Install verified official libdave/libopus libraries and execute the 22 strict native tests and provider consumers. Completed in an isolated temporary environment with hash-verified official libdave 1.3.0 and libopus 1.6.1 plus FFmpeg 9.0.1; 22/22 strict native and Opus/DAVE/FFmpeg consumers passed.
- [ ] Live Discord verification under Blood 0.0.30: join, DAVE negotiation, encrypted audible playback, bounded shutdown/cleanup.
- [ ] Broader interactive slash/panel controls live, including second-participant/authorization, moderator/DJ roles, multi-guild isolation and reconnect/RESUME.
- [ ] Linux x86-64 and macOS offline verification.
- [ ] Hosted GitHub Actions once the billing restriction is resolved.
- [ ] Independent review/audit of optional provider runtime behavior and upstream TLS/crypto.
- [x] Tag and publish the `v0.18.0-preview` GitHub pre-release and attach checksum-verified archives (authorized publication).

## Reviewer and publication guidance

- **Core compatibility and new features:** `package.lock`, `.github/workflows/ci.yml`, `apps/bdiscord/` (command declarations, autocomplete, component policy, help, simulator, scaffold, deploy CLI and `v018_*` tests), `examples/music-bot-production/preflight*.blood`.
- **Release preparation:** package manifests and `apps/bdiscord/main.blood` version `0.18.0`, `tools/package-public.ps1`, `README.md`, `CHANGELOG.md`, `docs/release-notes-0.18.0-preview.md`, `docs/assets/badges/version-v0.18.0-preview.svg`, `docs/assets/badges/offline-tests-933.svg`, and updated installation/migration/API/compatibility/testing/platform/index/roadmap/backlog documents.
- **Feature guides:** `docs/COMMAND-HELP.md`, `docs/DEPLOY-CLI.md`, `docs/SIMULATOR.md`, `docs/M5.2-COMMAND-DECLARATIONS.md`, `docs/QUICKSTART.md`, `docs/MIGRATION-0.0.30.md`.
- **Publication status:** published as the `v0.18.0-preview` GitHub pre-release from the verified release commit, with all five release assets attached. Prior releases and tags, including `v0.17.0-preview`, remain unchanged.
