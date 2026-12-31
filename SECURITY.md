# Security Policy

## Supported versions

| Version | Status |
| --- | --- |
| `v0.17.0-preview` | Current published pre-release on Blood 0.0.29 |
| `v0.16.0-preview` | Previous published pre-release on Blood 0.0.26 |
| `feat/voice-audio-0.17.0` | Release branch merged for `v0.17.0-preview` (`rollback/develop-0.17.0-blood-0.0.28` preserves the 0.0.28 baseline at `8ce1147`) |
| `v0.15.0-preview` | Earlier published pre-release on Blood 0.0.25 |
| Older previews | Unsupported |

`v0.17.0-preview` is published as the current GitHub pre-release with an annotated tag, source and Windows archives and SHA-256 checksums. `v0.16.0-preview` remains the previous published pre-release on Blood 0.0.26. The v0.16.0-preview line includes M0-M7-B work: typed application commands and safe read-only-by-default deployment, structured API errors and pagination, expanded REST/Gateway coverage, offline simulator and derive-based command declarations, M6 hardening, M7-A packaging consistency and M7-B focused live-verification fixes.

For the previous `v0.16.0-preview` release, offline verification on Windows x86-64: `blood check` ok, `blood lint` 0 findings, **736/736** SDK tests, **57** benchmarks, **76/76** standalone-bot tests, **9/9** independent-consumer tests, CLI/showcase/simulator and examples verified. Focused live verification was executed on Windows x86-64; live defects were fixed and re-verified offline, and a final supervised guided retest captured counters/latency for `/runtime-status`, public/private `/sdk-echo` and cooldown while the operator skipped the remaining interactive steps. Linux and macOS remain unverified; GitHub Actions remains blocked by the existing billing restriction. This is defensive project verification, not an independent security audit.

## Reporting a vulnerability

GitHub private vulnerability reporting is not currently enabled for this repository. Do not post exploit details, tokens, private server/channel/user IDs, personal paths or other sensitive data in a public issue. If private vulnerability reporting is enabled in the future, use **Security → Report a vulnerability**; until then, open a minimal public issue asking the maintainers for a private reporting channel without including sensitive details.

Please include:

- the affected version and platform;
- a minimal reproduction or proof of concept;
- the impact and any known preconditions;
- whether the issue affects the SDK, CLI, examples, documentation or release artifacts.

Do not test against production credentials, production guilds or real moderation data. Avoid privacy violations, service disruption and data destruction. Good-faith research that follows this policy and avoids those harms is welcome.

## Credential handling

- The bot token is read from the configured environment variable (`DISCORD_BOT_TOKEN` by default). The SDK does not write it to a file or log it.
- The token is sent only in the `Authorization: Bot <token>` header and Gateway IDENTIFY/RESUME frames over TLS. It is not included in interaction callback or webhook-token execution requests.
- `Webhook` and `GroupDmRecipient` Show output redacts tokens; `FileUpload` Show output excludes uploaded bytes; `RestReply` Show output redacts the response body and sanitizes the bucket. Read `RestReply.body` explicitly when needed and do not log it.
- Interaction tokens stay in worker job paths in memory. `Delivery` is not printable, and `RunReport.diagnostics_json` contains counters/classifications only.
- `LogRecord.redacted()` replaces values for credential-like field keys (`token`, `secret`, `authorization`, `password`, `passwd`, `pwd`, `cookie`, `url`, `credential`, `key`, `session`, `bearer`, `signature`, `webhook`, `oauth`, `auth` exact/underscore forms, `authentication`, plus `passphrase`, `certificate`, `private`, `mnemonic`, `recovery`, `verifier`, `assertion`, exact `pin`, `otp`, `totp`, `jwt`, `nonce`, `csrf`, `xsrf`, `seed`, `pkce`). `LogRecord` Show and `LogRecord.json` also redact those fields when called directly. **Caller-provided `message` text is not automatically sanitized**; keep secrets out of `message`. SDK-emitted messages never include tokens. CLI error/success response bodies use `redact_sensitive_text` plus terminal sanitization.
- On POSIX, private state, journal, manifest, backup and log files are tightened to owner-only permissions (`0600`) through `file_security.blood`; permission failures fail closed (`permission failed`). Windows has no POSIX mode bits and the helpers are no-ops there. `Log.AsyncFile` requires the caller to fork the worker and call `LogControl.shutdown()` before joining it.
- Raw payload helpers (`Reply.followup_data`, `Reply.edit_original_data`, `DeferredPlan.edit_data`, `Rest.request`, `Rest.request_multipart`, etc.) are the caller's responsibility. Built-in message builders disable automatic mentions with `allowed_mentions: {"parse": []}`; raw payloads must do the same when needed.
- Do not commit `.env` files, tokens, private server/channel IDs, personal filesystem paths, unsanitized logs or local stores. Use the GitHub noreply address for commit author email when possible.

## Authorization and input validation

- Permission checks fail closed: a missing or malformed `member.permissions` reads as 0. Administrator (`1 << 3`) implies every permission. Application permissions (`app_permissions`) are parsed separately and fail closed on missing, malformed, negative or overflowing bitfields; Administrator in `app_permissions` implies every application permission. `default_member_permissions` parsing returns 0 for null/missing/malformed command fields.
- Command deployment APIs default to read-only planning. Destructive write/prune/bulk-replace behavior requires explicit opt-in; bulk replacement validates documented per-type limits and reports planned/attempted/confirmed/failed/ambiguous/unattempted operations.
- `/purge`, `/role`, `/channel` and `/thread` require Manage Messages, Manage Roles, Manage Channels and Create Public Threads respectively at runtime and at registration.
- Parameterized `ComponentRoute` handlers enforce `require_permission`, route checks, module and route guards, module and route middleware, module failure handlers and `owner_param` before the handler runs. Autocomplete evaluates the parent slash command's permission, guards, checks and middleware before the autocomplete route.
- `Client.interaction_scope` can restrict inbound interactions to one guild/channel; invalid scope IDs fail closed.
- REST paths reject traversal, C0/C1 control characters and backslashes; encoded query parameters remain usable while encoded path traversal/separators are rejected. Webhook tokens reject path/query characters; `Rest.get_cached` does not cache `/webhooks/` or `/interactions/` paths; `GatewayTransport.Live` rejects non-Discord or non-`wss://` gateway URLs.
- Duplicate interactions are ignored using a bounded, time-limited record. A deferred command whose acknowledgement is rejected is never executed. Worker queues, caches, rate books, tasks, deferred plans, `StateStore` and collector registration are bounded (`MAX_COLLECTORS` = 256). `StateStore` is in-memory only; cleared rows are zeroed.
- `sanitize_terminal` strips C0/C1 controls, DEL, bidi controls, zero-width/format controls and line/paragraph separators, and normalizes invalid UTF-8 while preserving printable Unicode. CLI output sanitizes API-derived text and successful response bodies.

## Dependency and release integrity

- Blood 0.0.26 is required for `v0.16.0-preview`. Blood 0.0.25 is required for the historical `v0.15.0-preview`, `v0.14.0-preview` and `v0.13.2-preview` releases; `v0.13.1-preview` used Blood 0.0.24. The published `v0.17.0-preview` pre-release (released from branch `feat/voice-audio-0.17.0`) (based on `develop/0.17.0` at `8ce1147`, `origin/main` merged at `4f0edd6`) require **Blood 0.0.29** (verified official Windows x86-64 release SHA-256 `d171ec135ccffc0ef69a218c25bcb349578775ad614adc26799cbc832d1388bb`; Linux x86-64 archive SHA-256 `9b79537d6096747979ea1d63d92a14aacd4a041ab8e1b4c6e8e74329ab421083`) and updates official `.Blood` packages through `package.lock` (`e81cbcb1b714` / `v0.0.29`); `rollback/develop-0.17.0-blood-0.0.28` preserves the prior Blood 0.0.28 baseline (`c3b7430d145e`). Blood 0.0.27/0.0.28/0.0.29 keep the explicit `tls.Tls` provider requirement and remove `http.ClientTls`, `tls.UnauditedStore`, `http.ClientTls.Native`, `http.Client.ReactorWithTls` and the OpenSSL crypto/TLS backends; the SDK wires pure-Blood `tls.Unaudited` in CLI/tests/examples and supports optional official `tls.awslc`/`crypto.awslc` with pinned static archives and `Ffi.archives` without making them mandatory. Blood 0.0.29 also moves pure voice stream descriptor storage to owned `Option<std.os.Fd>` without adding FFI/`std.os.Libc`, and compares numeric command-schema bounds semantically (`0` == `0.0`). No custom cryptography was added. The historical vendored source snapshot was removed from the current tree; its upstream notices and attribution are preserved under `licenses/`.
- The SDK, examples and tests are Blood-native and require no external language runtime.
- Public source and platform archives are built from the public repository tree only. Private development records and internal live tooling are kept outside the repository and are never part of the public tree. `.releaseignore` is enforced by `tools/package-public.ps1`, and `.gitattributes` marks non-distribution metadata with `export-ignore` for `git archive` source packages. Archives also exclude credentials, local stores, logs and generated binaries; Windows packages contain only the documented compiled `bdiscord.exe` and `showcase.exe` binaries plus source, documentation, examples and licenses.
- Release artifacts are published with `SHA256SUMS`. Verify checksums before use:
  - PowerShell: `Get-FileHash <file> -Algorithm SHA256`
  - Linux/macOS: `sha256sum -c SHA256SUMS`

## Known limitations

- **TLS/crypto are unaudited:** Blood's `pkg/tls` and crypto packages are pre-alpha. Use an isolated development application and private guild; do not use production credentials or administrator grants. No audited TLS/crypto, HTTP interaction signature verification, OAuth2 authorization flows or voice/DAVE support is claimed. Blood 0.0.29 continues to require explicit `tls.Tls` provider selection; this tree provides pure-Blood `tls.Unaudited` in CLI/tests/examples and supports optional official `tls.awslc`/`crypto.awslc` providers without making them mandatory. The migrations do not weaken certificate validation, hostname verification or encryption, do not add custom cryptography, and do not claim AWS-LC/Argon2 or pure-Blood TLS/crypto are audited. `tls.Disabled` fails closed and is covered by a regression test; `http.ClientTls`/`tls.UnauditedStore` and OpenSSL providers were removed upstream in 0.0.27/0.0.28.
- Per-command guild application-command permission REST endpoints (`Rest.guild_command_permissions`, `Rest.command_permissions`, `Rest.edit_command_permissions`) are implemented and offline-tested; `Rest.edit_command_permissions` requires a caller-supplied Bearer token with the documented `applications.commands.permissions.update` scope. OAuth2 authorization flows, token acquisition/refresh and local scope verification are not implemented; Discord's batch edit-permissions endpoint is disabled and not implemented.
- **v0.17.0-preview voice/music live-verification limits:** accepted live evidence is limited to M7-B minimal verification at `ac2734b` under Blood 0.0.26 and the M7-C Phase C short encrypted playback smoke test at `3709e5f` under Blood 0.0.28 (DAVE protocol 1, encrypted audible synthetic tone, bounded shutdown/cleanup). No live Discord operation was performed under Blood 0.0.29; M7-C Phase D is paused and broader M7-C controls, reconnect/RESUME, second-participant/authorization, moderator/DJ roles, multi-guild live operation, extended live playback and audio receive/recording remain UNVERIFIED. Private deployment artifacts and the 17 deployed commands/14 pre-existing baseline were untouched.
- **v0.16.0-preview live-verification limits:** the final supervised guided retest covered `/runtime-status`, public/private `/sdk-echo` and cooldown; the operator skipped `/sdk-admin`, `/sdk-confirm` and `/panel` in that retest after they were exercised in the earlier guided attempt without final diagnostics. No destructive live moderation was performed and `/warn` was verified only with isolated synthetic state. The live REST comparison sample was small (n=30 per version) and v0.16 was 2.9% slower in that run; no performance improvement or 500 ms p95 objective is claimed.
- Linux and macOS support remain unverified (no WSL/Docker/Linux host in the Windows verification environment); live Linux networking is unverified. GitHub Actions is not currently running because of the existing billing restriction; see [docs/PLATFORM-SUPPORT.md](docs/PLATFORM-SUPPORT.md).
- Shard coordination is single-process only: the supervisor accepts at most 64 shards, background scheduling/background workers run only on shard zero, and separate processes have independent IDENTIFY gates, rate-limit books, presence pacing and scheduler state (no cross-process lock, leader election, shared IDENTIFY budget or exactly-once scheduled jobs).
- Background jobs are not exactly-once; cancellation is cooperative. Caller-provided log messages and raw payloads are not automatically sanitized or mention-limited. The offline simulator does not execute real REST requests.

## Historical privacy and author metadata

Current documentation and source are sanitized: no real bot/GitHub/API keys, private server/channel/user IDs or personal filesystem paths are tracked. Earlier published tags and Git history included a private test identifier and mixed-encoding documentation; published releases, tags and history were not rewritten. Some historical merge commits use a personal author email address; future commits use the repository's verified GitHub noreply identity. Do not repeat private identifiers or personal contact details in issues, pull requests or logs. Enable GitHub's “Keep my email addresses private” and “Block command line pushes that expose my email” account privacy settings, and review profile email visibility.
