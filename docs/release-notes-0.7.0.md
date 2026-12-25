# Discord Blood v0.7.0 — Gateway & SDK Evolution

Discord Blood is a Discord SDK and bot CLI written entirely in Blood. Version 0.7.0 turns the
Gateway client into a deterministic, testable state machine and adds the SDK features that bots
need to run reliably on more than one server.

## Highlights

- **Deterministic Gateway session state machine** — `GatewaySession` (`apps/bdiscord/session.blood`)
  holds every protocol decision; the socket loop only performs I/O. Tests drive HELLO timeout,
  duplicate or invalid HELLO, RESUME without an IDENTIFY permit, missing heartbeat ACK,
  server-requested heartbeat, sequence and duplicate dispatch, invalid session, close codes
  4007/4009/1000/1001 and fatal closes, backoff and per-connection reset.
- **Honest disconnect semantics** — only an intentional graceful shutdown closes with code 1000.
  Missed ACK, server reconnect, transport failure, invalid session and fatal closes abort the
  socket (`WsConn.abort`), keeping the session resumable where Discord permits it.
- **Structured run outcomes** — `RunReport` reports `ok`, `established`, `fatal`, `invalid`,
  `fatal_code`, `completion` and `transcript`. A run that never established a session (READY or
  RESUMED) cannot report success. Fatal close codes 4004 and 4010–4014 are never retried
  automatically, and worker failures never hide a fatal classification.
- **Race-safe shard coordination** — `StartGate` reservations, zero-concurrency normalisation and
  generation-checked budget refresh; stale discovery responses cannot restore consumed permits.
  Failed shards recover with bounded retries (`MAX_SHARD_ATTEMPTS`) only while the budget allows.
- **Shared rate-limit book** — `Rest` observes Discord rate-limit headers, remembers up to 256
  route mappings and 256 cooldowns, returns a local 429 when the wait exceeds 30 s, and can be
  merged across clients by snapshot (`Rest.book`, `RateBook.absorb`, `Rest.adopt`). Merging never
  shortens a cooldown, never overwrites a newer bucket assignment, and never resurrects expired
  route mappings or elapsed deadlines.
- **SDK additions** — grouped slash commands (`SlashBuilder.group`), scoped component collectors
  for buttons and menus, one-file binary uploads (`Rest.upload`), audit-log pages
  (`Rest.audit`), channel-scoped cache invalidation and an event-driven cache refresh
  (`Rest.apply_event`, `Rest.sync_epoch`).
- **Example upgrades** — the sample bot offers opt-in shard discovery (`--auto-shards`), startup
  command registration, audit counts and one-file uploads, plus `--plan`, `--demo` and `--probe`.

## Compatibility

- Requires Blood 0.0.22 and a native linker toolchain. All application, example and test source is
  Blood; no foreign runtime is used.
- `Client.run_managed` keeps its `Result<str, str>` signature; `Client.run_report` is the new
  structured form.
- `StartGate.refresh`, `RateBook.absorb` and `Rest.adopt` changed shape before 0.7.0 shipped;
  see the [migration notes](MIGRATION.md).
- Windows x86-64 binaries import `VCRUNTIME140.dll`; install the Microsoft Visual C++
  Redistributable for Visual Studio 2015–2022 (x64) if they do not start.

## Verification (0.7.0, Windows x86-64, Blood 0.0.22)

| Check | Result |
| --- | --- |
| `blood check apps/bdiscord apps/hello` | `ok: check` |
| `blood lint apps/bdiscord apps/hello` | `0 lint findings` |
| `blood test --engine native apps/bdiscord apps/hello` | **150 passed**, 0 failed, 0 skipped, 0 refused |
| `blood build --dev apps/bdiscord -o bdiscord` | ok |
| `blood build --dev apps/hello -o showcase` | ok |
| `./bdiscord.exe --help` | usage lists the CLI commands |
| `./showcase.exe --demo` | valid Components V2 JSON |
| `./showcase.exe --plan 4 2 2` / `4 2 4` / `2 1 1` | 2 / 4 / 1 rows |
| `./showcase.exe --probe` | `Gateway probe HTTP 200` |
| Archive clean extraction | check ok, lint 0, 150/150 tests, probe 200 |

Full command log: [TESTING.md](TESTING.md).

### Authenticated live verification (PASS)

Run with a dedicated test bot in a dedicated test server (Windows x86-64, Blood 0.0.22, native
client, GUILDS intent only, no handlers and no built-in responses). No commands were registered,
no messages sent, no uploads, no channel or moderation changes.

| Live check | Result |
| --- | --- |
| Bot authentication (`GET /users/@me`) | PASS |
| Authenticated identity is a bot user | PASS |
| Read-only guild access (`GET /users/@me/guilds` lists the test guild) | PASS |
| Gateway WebSocket connection and HELLO received | PASS |
| IDENTIFY sent (GUILDS intent only) | PASS |
| READY received | PASS |
| Session established | PASS |
| Two heartbeat acknowledgements in 120 seconds | PASS |
| Graceful shutdown (normal close at the time budget) | PASS |
| `RunReport` `completion=completed`, `ok=true`, `fatal=false` | PASS |

## Known limitations

- **Unverified live:** reconnection and RESUME after a disconnect, live multi-sharding,
  `--sync`, `--upload-demo`, `--audit-count`, `--auto-shards`, file uploads and moderation
  actions. Those paths are covered only by offline state-machine, wire-framing and
  simulated-HTTP tests.
- Socket dial/send/timeout I/O is not injected into `listen_loop`; the state machine, exit
  classification and wire framing are tested offline, but there is no fake transport into the
  loop.
- Blocking channel helpers (`acquire_identify`, `gate_generation`, `refresh_gate`,
  `gate_should_retry`) need VM fibers; native tests cover their pure `StartGate` counterparts.
- Shared rate coordination is snapshot merge, not lock-step; Gateway worker REST calls keep no
  book.
- `pkg/tls` is unaudited.
