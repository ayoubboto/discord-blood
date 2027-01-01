# Discord Blood v0.19.0-preview — HTTP Interactions, OAuth2, Webhook Events & Framework Reliability

> **Status:** published as the `v0.19.0-preview` GitHub pre-release. Builds with **Blood 0.0.30** on Windows x86-64. The previous published `v0.18.0-preview` pre-release remains on Blood 0.0.30; its release notes, tag, assets and evidence remain preserved. The earlier `v0.17.0-preview` pre-release remains on Blood 0.0.29 and `v0.16.0-preview` remains on Blood 0.0.26. No live Discord, OAuth2, URL-registration or endpoint-delivery operation was performed under Blood 0.0.29 or Blood 0.0.30; historical live playback evidence remains Blood 0.0.26 and Blood 0.0.28 only. Linux, macOS and hosted GitHub Actions remain unverified. See [Verification](#verification), [Test-count reconciliation](#test-count-reconciliation), [Historical live playback evidence](#historical-live-playback-evidence), [Release artifacts](#release-artifacts) and [Known limitations](#known-limitations).

Discord Blood is a Discord SDK and bot CLI written entirely in Blood. Version 0.19.0-preview adds verified inbound HTTP interactions and signed Webhook Events endpoints, a separate OAuth2 authorization/PKCE/token framework, role-connection endpoints, bounded pagination collectors, structured error diagnostics, derived context menus and resolved entities, scoped autocomplete reliability, Gateway cache consistency fixes and release-quality documentation while preserving existing public APIs and Blood 0.0.30 compatibility. **Blood 0.0.30 remains required; no compiler migration or lockfile change is required from `v0.18.0-preview`.**

## Highlights

- **Verified HTTP interactions endpoint:** `InteractionEndpointConfig`, `InteractionHttpRequest`, `Client.handle_http_interaction` and the `pkg/http` `InteractionHttpApp(bot, config)` layer mount `POST /interactions` using official Blood `std.crypto.ed25519_verify_bytes` over `X-Signature-Timestamp || raw_body`. Timestamp skew (default 300,000 ms), raw-body bounds (default 1 MiB, maximum 4 MiB), PING/PONG, invalid-request statuses (`400`/`401`/`404`/`413`) and shared `event_from`/`dispatch_at` routing for commands, context menus, components, autocomplete and modals are covered. Duplicate/replay suppression is bounded (`InteractionSeen`, default 512 ids, configurable 1–2048), caches small callback responses, protects pending reservations and bounds in-flight duplicate waits to the remaining local-monotonic 3-second response budget; expiry, oversized cached responses, capacity exhaustion and completion-recording failures return explicit `500` (never an empty `202`). Handlers requiring worker-managed follow-ups/deferred plans fail closed because the initial callback must be synchronous. See [HTTP-INTERACTIONS.md](HTTP-INTERACTIONS.md).
- **Signed inbound Webhook Events:** `WebhookEventEndpointConfig`, `WebhookEventRequest`, `WebhookEvent`, `parse_webhook_event_request`, `handle_webhook_event`, `WebhookEventDeliveryState`, `WebhookEventHandler` and `WebhookEventHttpApp(config)` mount `POST /webhook-events` with the shared verification path. PING (`type: 0`) returns `204 No Content`; acknowledged events (`type: 1`) return `204`; handler failures return detail-free `500` and release the reservation for Discord's retries. Typed accessors cover `APPLICATION_AUTHORIZED`, `APPLICATION_DEAUTHORIZED`, entitlements and lobby/game direct-message events (including the official SDK DM `channel.id` fallback and lobby-delete payload shapes without weakening general `Message.parse`); unknown event types are preserved with bounded raw data. Bounded delivery-state deduplication keys by `WebhookEvent.idempotency_key()`, retains confirmed successes for 660,000 ms (longer than Discord's 10-minute retry window), waits on in-flight duplicates within the remaining local-receipt budget or fails explicitly with `500`, and documents the process-local/application-level idempotency boundary. See [WEBHOOK-EVENTS.md](WEBHOOK-EVENTS.md).
- **OAuth2 framework:** `OAuth2Scope`, `OAuth2Pkce` (official SHA-256/base64url S256 + `std.sys.Random`), `OAuth2Client` (confidential and public PKCE clients), `OAuth2AuthorizeOptions`, `OAuth2Callback`, `OAuth2Token` and redacted `OAuth2Error` are separate from bot-token `Rest`. Authorization URL construction, callback query parsing/issuer/state validation, code exchange, refresh with previous-refresh-token fallback, client credentials and revocation are form-encoded and deterministic offline. Public clients must use PKCE; `role_connections.write` is rejected for public/PKCE flows; `applications.commands.update` remains client-credentials-only. `Rest.oauth2_authorization()` (`GET /oauth2/@me`, Bearer-only), `OAuth2Token.authorization()` and `Rest.oauth2_application()` (`GET /oauth2/applications/@me`, bot-only) are included. Client/token/PKCE/callback/error `Show` and error parsing redact credentials before truncation. See [OAUTH2.md](OAUTH2.md).
- **Role connections and REST additions:** typed `RoleConnectionMetadata` validation/localization/5-record limit and `Rest.application_role_connection_metadata` / `update_application_role_connection_metadata`; Bearer-only `Rest.current_user_role_connection` / `update_current_user_role_connection` / `delete_current_user_role_connection` using `ApplicationRoleConnection`/`ApplicationRoleConnectionEdit`; `BinaryReply` and unauthenticated `Rest.widget_image`/`fetch_widget_image` with exact PNG bytes and a 5 MiB bound; `InviteOptions.target_users_file` multipart CSV creation with mutual-exclusion/boundary validation. See [ROLE-CONNECTIONS.md](ROLE-CONNECTIONS.md) and [ENDPOINT-COVERAGE.md](ENDPOINT-COVERAGE.md).
- **Command framework additions:** `@derive(bdiscord.ContextMenu)` generates USER/MESSAGE context-menu specs with policy parity (`context_menu_decl`, `context_menu_decl_policy`, `context_menu_typed_policy`, `context_menu_spec_typed`); derived commands decode resolved `User`/`Member`/`Channel` option snapshots (with `Role` resolved preference and id-only fallback); manual helpers expose resolved entities; subcommand path helpers normalize group/leaf inspection. MESSAGE-menu snapshot kind handling is guarded. See [M5.2-COMMAND-DECLARATIONS.md](M5.2-COMMAND-DECLARATIONS.md).
- **Autocomplete reliability:** `Command` keeps its original v0.18.0 trait contract (`command_spec()` and `from_context(ctx)` only), restoring source compatibility for legacy manual implementations. Flat and path-scoped autocomplete metadata is derived from `T.command_spec()`; scoped focused-option validation runs before middleware/cooldown in pure and effectful paths; manual routes remain compatible; simulator/CLI/script support adds `--autocomplete`, `--focused` and single `--value` semantics. See [SIMULATOR.md](SIMULATOR.md) and [M5.2-COMMAND-DECLARATIONS.md](M5.2-COMMAND-DECLARATIONS.md).
- **Gateway cache consistency:** partial update events (`GUILD_UPDATE`, `CHANNEL_UPDATE`, `THREAD_UPDATE`, `GUILD_ROLE_UPDATE`, `GUILD_MEMBER_UPDATE`, `MESSAGE_UPDATE`, `PRESENCE_UPDATE`, scheduled events and AutoMod rules) shallow-merge into cached snapshots; deletions clear only their scope (including eviction-safe cached-message guild/parent cleanup, member presence/voice state and role ids from cached members); `GUILD_DELETE` removes that guild only; oversized unknown events are truncated with explicit flags. See [GATEWAY-EVENT-COVERAGE.md](GATEWAY-EVENT-COVERAGE.md).
- **Bounded typed pagination collectors:** `PaginationLimits` (defaults 1,000 items / 10 pages, hard caps 10,000 items / 1,000 pages), `PageCollector<T>`, `CollectedPage<T>`, `CollectedAuditLog` and `CollectedThreadsPage` with 14 endpoint wrappers. Duplicate items and stalled cursors fail closed; direct `PageCollector` paths enforce the same hard limits; stop predicates keep the matching item and return safe continuation cursors; archived-thread members deduplicate by `(thread id, user id)`; identical timestamp cursors fail closed as `stalled_cursor`. Existing page helpers stay unchanged. See [PAGINATION.md](PAGINATION.md).
- **Structured error diagnostics:** `FieldError.json()` and `ApiError.json()` emit bounded, sanitized, credential-redacted JSON (`kind`, `status`, `code`, `code_name`, `retry_ms`, `message`, `truncated`, flattened `errors`); `ApiError.user_message()` classifies safe user-facing messages; field paths/codes/kinds/messages all redact consistently; truncation is measured after redaction; manually constructed errors serialize within the same bounds without mutating `errors`; `Rest.create_sticker` multipart failures use the shared parser. See [API.md](API.md).
- **Release readiness:** release-facing `bdiscord`, CLI, showcase, core/voice benchmark packages, optional voice/audio/music packages and release-facing examples are aligned to `0.19.0`; independent helper/demo/benchmark manifests retain `0.1.0` (including new `examples/http-interactions` and `examples/oauth2-tour`). `bdiscord new` defaults to `v0.19.0-preview` and documents Blood 0.0.30 or newer for the default and Blood 0.0.30 for historical `v0.18.0-preview`; preflight, CI consumer tag, badges and docs are aligned.

## Practical examples

### Serve verified HTTP interactions

```blood
let bot = bdiscord.Client {}
bot.on("slash", "echo", echo_handler)
let config = bdiscord.InteractionEndpointConfig.new(public_key_hex)?
provide { bdiscord.InteractionHttpApp(bot, config) } {
    http.serve(8080u16)?
}
```

Terminate public HTTPS at a reverse proxy or load balancer and forward `POST /interactions` with the signature headers intact. Return a complete synchronous callback reply; keep worker-managed follow-ups on the Gateway path. See [examples/http-interactions](../examples/http-interactions/README.md).

### Handle signed Webhook Events

```blood
priv layer AppWebhooks: bdiscord.WebhookEventHandler {
    fn handle(e: bdiscord.WebhookEvent) -> Result<(), str> {
        if e.event_type == "APPLICATION_DEAUTHORIZED" {
            if e.application_deauthorized() is .Some(user) {
                // Forget application state for user.id; use e.idempotency_key() for durable effects.
                let _ = user.id
            }
        }
        .Ok(())
    }
}
```

Mount `bdiscord.WebhookEventHttpApp(config)` on `POST /webhook-events`; PING and acknowledged events return `204`. See [WEBHOOK-EVENTS.md](WEBHOOK-EVENTS.md).

### OAuth2 PKCE authorization URL and callback validation

```blood
let .Ok(pkce) = bdiscord.OAuth2Pkce.generate() else { return 1u8 }
let .Ok(state) = bdiscord.oauth2_generate_state() else { return 1u8 }
let .Ok(client) = bdiscord.OAuth2Client.new_public("332269999912132097", "https://example.com/callback") else { return 1u8 }
let options = bdiscord.OAuth2AuthorizeOptions.new()
    .with_scopes([bdiscord.OAuth2Scope.Identify, bdiscord.OAuth2Scope.GuildsJoin])
    .with_state(state)
    .with_prompt("consent")
    .with_pkce(pkce)
let .Ok(url) = client.authorization_url(options) else { return 1u8 }
// On redirect, validate the callback query and pending state before exchanging the code.
// let .Ok(callback) = bdiscord.oauth2_validate_callback_query(query, expected_state) else { return 1u8 }
```

The deterministic offline tour is [examples/oauth2-tour](../examples/oauth2-tour/README.md).

### Derived context menu and bounded pagination

```blood
@derive(Copy, bdiscord.ContextMenu)
@bdiscord.ContextMenu(kind: "user", name: "Inspect Member", permissions: "manage_messages")
pub struct InspectMember {}

let .Ok(result) = api.collect_messages(channel_id, 100u64, "", "", bdiscord.PaginationLimits.new(500u64, 5u64), .None) else {
    return 1u8
}
```

See [M5.2-COMMAND-DECLARATIONS.md](M5.2-COMMAND-DECLARATIONS.md) and [PAGINATION.md](PAGINATION.md) for full signatures and semantics.

## Migration guidance

### From `v0.18.0-preview` (Blood 0.0.30) to `v0.19.0-preview` (Blood 0.0.30)

1. Keep the verified official **Blood 0.0.30** toolchain. No compiler migration, `.Blood` lockfile update or `source:`/`tls.Tls` wiring change is required by v0.19.
2. Update your Discord Blood dependency and optional `bdiscord_*` packages to the same `v0.19.0-preview` tag, then refresh the lockfile with `blood pkg update` and `blood pkg lock`.
3. Run `blood check`, `blood lint`, `blood test --engine native --skip-tag native` and `blood build --dev`.

The SDK API is additive and source-compatible. Existing `Command` implementations remain valid under the original trait contract; existing manual autocomplete routes, command deployment defaults, REST/Gateway/voice/music APIs and page helpers remain unchanged. Review these behavioral additions when adopting them:

- HTTP interaction and Webhook Events handlers must return synchronous callbacks. In-flight duplicates wait only within the remaining local-receipt 3-second budget and fail explicitly with `500` when unavailable; empty `202` acknowledgements are not returned. Deduplication is bounded, process-local memory and is not a distributed lock; use `WebhookEvent.idempotency_key()` for durable side effects.
- OAuth2 is a separate client framework and does not change bot-token `Rest` behavior, perform local per-request scope verification or persist tokens. `role_connections.write` cannot be used with PKCE or public clients. No live OAuth2 flow was tested.
- `bdiscord new` now defaults to `v0.19.0-preview` and documents Blood 0.0.30 or newer for the default mainline and Blood 0.0.30 for historical `v0.18.0-preview`; pass `--tag` for another tag.
- Pagination collectors fail closed on duplicate items, stalled/identical timestamp cursors and limits above the documented caps. Timestamp-tie pagination remains a documented endpoint limitation.

See [MIGRATION.md](MIGRATION.md), [INSTALL.md](INSTALL.md), [COMPATIBILITY.md](COMPATIBILITY.md) and the feature guides for details.

## Versioning and compatibility

| Component | Version / requirement |
| --- | --- |
| Release-facing SDK (`bdiscord`), CLI, showcase (`hello`), core/voice benchmark packages | **0.19.0** |
| Optional voice/audio/music packages and applicable release-facing examples (`examples/music-bot*`, `examples/voice-*`) | **0.19.0** |
| Independent helper/demo/benchmark manifests (`apps/bdiscord-bench-effect`, `apps/bdiscord-bench-scheduler`, `examples/commands-tour`, `examples/dx-tour`, `examples/feature-tour`, `examples/management-tour`, `examples/minimal-bot`, `examples/m52-*`, `examples/http-interactions`, `examples/oauth2-tour`) | **0.1.0** (preserved/new) |
| Compiler | **Blood 0.0.30** (Windows x86-64 archive SHA-256 `cd2afe5aeeb4a63d72cf7800b27bb349a99b069ddbae7592852778dbf9fddbec`; Linux x86-64 CI pin `634709a5df3dcea0b6922ad6d48c426cfe92987f1457c4a13e678ab4915cf1ab`) |
| Lockfile | Unchanged `package.lock` (`c28f09053cb2` / Blood 0.0.30 official `.Blood` packages) |
| TLS provider | Explicit `tls.Tls` required; pure-Blood `tls.Unaudited` default in CLI/tests/examples; optional official `tls.awslc`/`crypto.awslc` opt-in |
| Release status | `v0.19.0-preview` published as the current GitHub pre-release on Blood 0.0.30; previous published `v0.18.0-preview` remains on Blood 0.0.30 |

- No custom cryptography is added to the SDK; HTTP interaction/Webhook Events verification uses official Blood `std.crypto` Ed25519 helpers, and Blood TLS/crypto remain upstream pre-alpha unaudited implementations.
- Local snapshot consumers that pull packages through transitive `file://` sources need `BLOOD_PKG_ALLOW_LOCAL=1` for Blood package commands; this is a local testing convenience, not a publication path.

## Installation

Install the published `v0.19.0-preview` release with Blood 0.0.30:

```sh
blood new mybot
cd mybot
blood pkg add github:ayoubboto/discord-blood@v0.19.0-preview --path apps/bdiscord --dry-run
blood pkg add github:ayoubboto/discord-blood@v0.19.0-preview --path apps/bdiscord
blood pkg lock
```

You can also build the CLI from this workspace and run `bdiscord new mybot`, which generates a ready-to-lock project pinned to `v0.19.0-preview` (or pass `--tag`). The previous published `v0.18.0-preview` tag remains available on Blood 0.0.30; do not use `v0.17.0-preview` or older tags with Blood 0.0.30. See [INSTALL.md](INSTALL.md) for complete manifests, optional native dependency manifests, CLI build notes and historical installation paths.

## Verification

> All results below are Windows x86-64 offline verification of the `v0.19.0-preview` release source tree under Blood 0.0.30. No live Discord/OAuth2/webhook-registration operation was performed. Strict native and consumer verification used an isolated temporary copy with separately installed, hash-verified official providers (not committed or bundled).

| Check | Result |
| --- | --- |
| Full workspace `blood check` / `blood lint` | `ok: check` / **0 lint findings** across **38 packages** |
| Workspace tests | **1011/1011 unique tests passing**: **989/989 pure/offline** + **22/22 strict native** |
| New regression tests | **56** new pure/offline tests over the 955-test `v0.18.0-preview` baseline; **0** baseline tests removed |
| Per-package source declarations | `apps/bdiscord` **811 pure**, `apps/bdiscord-voice` **115 pure**, `apps/hello` **17 pure**, `examples/music-bot` **7 pure**, `examples/music-bot-production` **27 pure + 1 strict native**, `examples/m52-help` **1 pure**, voice examples **6 pure** (commands 2, runtime 2, recovery 1, audio 1), provider packages **5 pure + 21 strict native** (dave 1+6, opus 2+8, ffmpeg 1+1, interop 1+1, workload 5 native), `examples/music-bot-core` **0 direct test declarations**, all other apps/examples packages **0**. Totals: **989 pure + 22 strict native = 1011 unique tests** |
| Benchmarks | **87/87 available** (`ok=true`; 43 `bdiscord-bench` + 11 `bdiscord-bench-effect` + 3 `bdiscord-bench-scheduler` = 57 core + 30 voice/DAVE/audio/music; single-sample availability run, not a performance campaign) |
| CLI / showcase / simulator | `bdiscord --version` = `bdiscord 0.19.0`; `showcase --demo` exit 0; commands/dx/feature/management tours exit 0; music-bot simulator all 20 flags true; OAuth2 offline tour exit 0; HTTP interactions example without a public key exits 2 without opening a socket; `m52` `try`/`inspect`/`doctor` pass |
| Scaffold / deploy fixtures | `bdiscord new` dry-run and file creation validate offline; generated README requires Blood 0.0.30 or newer for default and maps historical `v0.18.0-preview` to Blood 0.0.30 (plus older mappings and custom-tag guidance); `bdiscord deploy` read-only preview passes and missing consumer schema fails exit 2 |
| Production preflight | **11/11 positive** under Blood 0.0.30 with `core/voice/production 0.19.0`, verified official libopus 1.6.1 and libdave 1.3.0; missing expected commit and wrong/unavailable compiler negatives fail closed (exit 1) |
| Isolated standalone bot verification | The currently available older private checkout contains **67** bot-owned pure tests and passed **67/67**, check ok, 0 lint findings, build and offline demo exit 0 in an isolated temporary copy (private source not included in release archives; original bot files untouched). Historical 76 bot-owned tests = 67 preserved + 6 M7-A + 3 M7-B; the later private branch with those nine additional bot-owned tests was unavailable for this verification and is not claimed as executed. |
| Strict native lane | **22/22 passed** (libdave 6, libopus 8, FFmpeg 1, interop 1, workload 5, production 1) in an isolated temporary copy using hash-verified official libdave 1.3.0 (`1764d01a...`, 1,921,024 bytes) and libopus 1.6.1 (`00fdbcf1...`, 532,480 bytes) plus FFmpeg 9.0.1; cleanup assertions passed |
| Fresh consumers | Isolated local-snapshot consumers for core, voice, Opus, DAVE, FFmpeg and legacy manual `Command` trait all passed lock/check/lint/test (**1/1** each)/build/run; Opus reported `integrity=true version=1.6.1 active=0`; DAVE reported `integrity=true protocol=1 active=0` with native logs discarded; FFmpeg reported `available=true missing_fail_closed=true`; legacy proved original `command_spec`/`from_context` contract compatibility |
| Source archive | Built with `tools/package-public.ps1 -Version 0.19.0-preview` outside the repository; private metadata/tooling excluded; fresh extraction check/lint/build/smoke and checksums verified |
| Windows release archive | Windows x86-64 `bdiscord.exe` reports `bdiscord 0.19.0`; `showcase.exe --demo` exits 0; source workspace, docs, examples, licenses and `PACKAGE-README.txt` included; SHA-256 verified on fresh extraction |
| Documentation / hygiene | Markdown UTF-8 and relative link/asset validation pass; badge SVG/XML parse and benchmark JSON parse; `scripts/blood-badge.mjs --check` preserves approved Blood 0.0.30 badge; no tracked credentials, private identifiers, personal paths or binaries; public archives contain no private tooling, credentials or provider binaries |

Details are recorded in [TESTING.md](TESTING.md).

## Test-count reconciliation

- **Baseline `v0.18.0-preview`:** **955 unique tests** = **933 pure/offline** + **22 strict native**; **87** benchmarks preserved.
- **Current `v0.19.0-preview` inventory:** **1011 unique tests** = **989 pure/offline** + **22 strict native**. The 56 new pure/offline tests cover PRs #38–#47 and review corrections (context menus/resolved entities/subcommand helpers, Gateway cache consistency and eviction-safe scope cleanup, HTTP interactions and Webhook Events verification/deduplication/local-receipt deadlines, widget PNG/invite CSV/role connections, OAuth2 callback/endpoints/redaction, scoped autocomplete metadata and legacy `Command` trait compatibility, pagination hard limits/member dedupe/timestamp ties, structured error hardening and documentation/API coverage). **0** baseline tests were removed; **87** benchmarks are preserved.
- **Per-package source reconciliation:** direct `test` declarations across the 38 packages total **989 pure/offline + 22 strict native = 1011** (apps/bdiscord 811 pure, apps/bdiscord-voice 115 pure, apps/hello 17 pure, examples/music-bot 7 pure, examples/music-bot-production 27 pure + 1 strict native, examples/m52-help 1 pure, voice examples 6 pure, provider packages 5 pure + 21 strict native). **`examples/music-bot-core` contains zero direct test declarations**; the earlier `examples/music-bot-core 10/10` attribution is removed. All other apps/examples packages also contain zero direct test declarations.
- **Execution result:** all **1011/1011 unique tests passed** on the release tree under Blood 0.0.30 on Windows x86-64: **989/989 pure/offline** plus **22/22 strict native**. Strict native execution used an isolated temporary copy with hash-verified official libdave 1.3.0 and libopus 1.6.1 (providers remain ignored local dependencies and are not committed or bundled) plus FFmpeg 9.0.1.
- **Isolated bot accounting:** the currently available older private standalone bot checkout contains **67** bot-owned tests; all **67/67** passed in the isolated copy with check ok, 0 lint findings, build and offline demo exit 0. Historical **76** bot-owned tests consisted of **67 preserved + 6 M7-A + 3 M7-B**. The later private branch containing the nine additional bot-owned tests was unavailable for this verification; those nine tests are not attributed to dependencies, are not claimed as executed in this release, and are not merged into the SDK's 1011-test count. The SDK preserves all 955 baseline tests and adds 56 new tests with zero SDK test coverage removed.

## Historical live playback evidence

No live Discord, OAuth2, webhook URL registration or HTTP interaction delivery verification was performed under Blood 0.0.29 or Blood 0.0.30. Accepted live evidence remains historical:

| Blood version | Scope and result |
| --- | --- |
| 0.0.26 | Minimal dedicated-test-resource verification: DAVE negotiation (protocol 1), encrypted outbound generated-tone playback confirmed audible by the owner, bounded clean shutdown and guarded cleanup restoring pre-existing commands |
| 0.0.28 | Short encrypted playback smoke test: DAVE protocol 1, transport mode `aead_aes256_gcm_rtpsize`, owner-confirmed audible synthetic Demo Tone, equal **938** frames played/encrypted/sent, bounded clean shutdown and zero active resources |

Broader live controls, reconnect/RESUME, second-participant/authorization, moderator/DJ roles, multi-guild live operation, extended live playback, live OAuth2 authorization/token flows, live webhook/interaction endpoint registration/delivery and audio receive/recording remain unverified.

## Performance observations

- All **87** benchmarks remain present and **available** under Blood 0.0.30 (`ok=true`; 57 core + 30 voice/DAVE/audio/music). Release-preparation verification used a single-sample availability run (`--samples 1 --min-ms 1 --json`), not a comparative performance campaign; no speed or regression claim is made.
- Historical full Blood 0.0.29 and earlier benchmark baselines remain recorded in [PERFORMANCE.md](PERFORMANCE.md).
- No new soak was run: playback scheduling, audio, voice and pump-cadence code paths were unchanged in this release line. Corrected 1800-second synthetic production-config soak evidence remains historical Blood 0.0.28 evidence (`ok=true`, 0 underruns; synthetic in-process).

## Release artifacts

Published as assets on the `v0.19.0-preview` GitHub pre-release:

- `discord-blood-0.19.0-preview-source.zip` — public source tree from the final release commit; no binaries, credentials or local stores.
- `discord-blood-0.19.0-preview-source.tar.gz` — public source tree in tar.gz form.
- `discord-blood-0.19.0-preview-windows-x86_64.zip` — Windows x86-64 `bdiscord.exe`, `showcase.exe`, source workspace, docs, examples, licenses and `PACKAGE-README.txt`.
- `SHA256SUMS` and `SHA256SUMS.txt` — SHA-256 checksums for the three archives.

Verify checksums from the directory containing `SHA256SUMS`:

- PowerShell: `Get-FileHash <file> -Algorithm SHA256`
- Linux/macOS: `sha256sum -c SHA256SUMS`

## License and attribution

Discord Blood is released under the MIT License. The source and Windows archives include `LICENSE` and preserved upstream notices under `licenses/` (`THIRD-PARTY-NOTICES.md`, `UNICODE-LICENSE.txt`, `opus-COPYING.txt`); no upstream notice or attribution was removed. Provider binaries are not bundled.

## Known limitations

- **Preview release:** `v0.19.0-preview` is a GitHub pre-release on Blood 0.0.30; the previous published `v0.18.0-preview` remains on Blood 0.0.30.
- **No live Discord verification under Blood 0.0.29 or Blood 0.0.30.** Historical live evidence comes from Blood 0.0.26 and Blood 0.0.28 only. No live OAuth2 flows, live HTTP interactions endpoint registration/delivery, live Webhook Events URL registration/delivery, broader live voice/controls, reconnect/RESUME, second-participant/authorization, moderator/DJ roles, multi-guild live operation, extended live playback or audio receive/recording were verified.
- **HTTP interactions and Webhook Events limits:** signature verification relies on official Blood Ed25519/crypto primitives but has no independent security audit or live Discord endpoint verification. Handlers must return synchronous callback replies; worker-managed follow-ups/deferred plans fail closed on the HTTP path. Deduplication is bounded in-memory state (process-local, lost on restart; not a distributed lock/idempotency store); long-running/cancelled handler lease hardening remains a future P2 improvement. Use `WebhookEvent.idempotency_key()` for durable application-level idempotency.
- **OAuth2 limits:** per-request local scope verification is not implemented; token storage and refresh scheduling remain application-owned; no live authorization, token exchange, refresh, revocation or role-connection operation was performed. `role_connections.write` cannot be used with public clients or PKCE. OAuth2 endpoints expose Discord's documented behavior only and rely on caller-supplied secure session/token storage.
- **Pagination limits:** duplicate items and stalled/non-progressing cursors fail closed (`duplicate_item`, `stalled_cursor`); exact ISO8601 timestamp ties cannot be fully paginated through timestamp-cursor endpoints and fail closed rather than silently skipping or looping. Existing single-page helpers remain unchanged.
- **Command framework limits:** automatic command discovery remains constrained by Blood's static language; inline function-valued autocomplete callback generation remains unsupported by Blood 0.0.30 attribute structs (callbacks are supplied through explicit typed registration). Derived context menus support USER/MESSAGE kinds; entry-point commands remain manual.
- **Gateway limits:** WebSocket compression remains unsupported because `http.WsConn` exposes no compression negotiation; cross-process shard coordination/leader election/shared IDENTIFY state remain unimplemented. Deduplication/cache state is process-local and bounded.
- **Native providers are not bundled:** the 22 strict native tests and Opus/DAVE/FFmpeg consumer checks passed using separately installed, hash-verified official libdave/libopus libraries in an isolated environment; provider binaries are not committed or included in release archives. Core `bdiscord` and pure `bdiscord_voice` require no native library.
- **Scaffold tag compatibility:** `bdiscord new` defaults to `v0.19.0-preview`/Blood 0.0.30. The generated manifest and starter use the current package layout; when selecting a historical tag, follow that release's installation guide for any tag-specific manifest or provider differences.
- **Linux/macOS and GitHub Actions:** Linux and macOS are unverified; hosted GitHub Actions remains blocked by the existing billing restriction. Only Windows x86-64 offline verification is claimed.
- **TLS/crypto:** Blood `pkg/tls` and crypto remain pre-alpha and unaudited; no independent security audit is claimed. No custom cryptography was added.
- **Audio/media limits:** streaming Ogg partial-boundary volume conversion fails closed (`UnsupportedFormat`/`TrackFailed`); exact in-memory conversion is supported. No audio receive/recording or external URL/streaming-service playback exists.
- **CLI/deploy limits:** the CLI deploy command does not dynamically introspect compiled Blood projects and does not provide manifest/rollback/cleanup/global deployment; use the production example or SDK planners for those workflows.
- **Local snapshot testing:** transitive `file://` snapshot consumers need `BLOOD_PKG_ALLOW_LOCAL=1` for package commands (local testing only).

## Remaining verification checklist

- [x] Install verified official libdave/libopus libraries and execute the 22 strict native tests and provider consumers in an isolated environment. Completed with hash-verified official libdave 1.3.0 and libopus 1.6.1 plus FFmpeg 9.0.1; 22/22 strict native and fresh Opus/DAVE/FFmpeg consumers passed.
- [ ] Live Discord verification under Blood 0.0.30: join, DAVE negotiation, encrypted audible playback, bounded shutdown/cleanup, broader interactive controls, reconnect/RESUME, multi-participant/multi-guild behavior.
- [ ] Live OAuth2 authorization-code/PKCE, refresh, revocation, `/oauth2/@me` and role-connection flows against an authorized test application.
- [ ] Live HTTP interactions and Webhook Events registration/delivery against an authorized HTTPS endpoint with cleanup.
- [ ] Linux x86-64 and macOS offline verification.
- [ ] Hosted GitHub Actions once the billing restriction is resolved.
- [ ] Independent review/audit of optional provider runtime behavior, HTTP signature/endpoint handling and upstream TLS/crypto.
- [x] Tag and publish the `v0.19.0-preview` GitHub pre-release and attach checksum-verified archives.

## Reviewer and publication guidance

- **Core compatibility and new features:** `apps/bdiscord/` additions (`http_interactions*`, `webhook_events*`, `oauth2*`, `role_connections`, `binary_responses`, `pagination_collect*`, `errors*`, `command_framework_tests`, `gateway_cache_tests`, `rest_coverage_tests`, `autocomplete_reliability_tests`, `context.blood`, `command_decl.blood`, `gateway_events.blood`, `simulator.blood`), new guides ([HTTP-INTERACTIONS.md](HTTP-INTERACTIONS.md), [WEBHOOK-EVENTS.md](WEBHOOK-EVENTS.md), [OAUTH2.md](OAUTH2.md), [ROLE-CONNECTIONS.md](ROLE-CONNECTIONS.md), [PAGINATION.md](PAGINATION.md)) and the two new examples.
- **Release preparation:** package manifests and `apps/bdiscord/main.blood` version `0.19.0`, `apps/bdiscord/scaffold.blood` default tag/compiler mapping, `examples/music-bot-production/preflight*.blood`, `tools/package-public.ps1`, `.github/workflows/ci.yml`, `README.md`, `CHANGELOG.md`, `docs/release-notes-0.19.0-preview.md`, `docs/assets/badges/version-v0.19.0-preview.svg`, `docs/assets/badges/offline-tests-989.svg`, and updated installation/migration/API/compatibility/testing/platform/performance/index/roadmap/backlog/security/threat-model documents.
- **Preserved baseline:** previous published `v0.18.0-preview` evidence, release notes, tags and assets remain unchanged; `v0.17.0-preview` and `v0.16.0-preview` remain preserved; existing red Blood 0.0.30 badge, logo and README visual assets are retained.
- **Publication status:** published as the `v0.19.0-preview` GitHub pre-release from the verified release commit, with all five release assets attached. Prior releases and tags, including `v0.18.0-preview`, remain unchanged.
