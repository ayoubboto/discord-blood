# Testing

## 0.8.0 preview candidate · Windows x86-64 (review verification)

Blood 0.0.22, Windows x64, branch `review/0.8.0`. Check passed, zero lint findings, 206 native
tests passed with zero failed, skipped or refused (150 from 0.7.0, 21 from the 0.8.0 candidate,
12 review regression tests, 3 independent-review regression tests, 19 interaction-callback
regression tests and 1 close-reporting regression test). Both development builds succeeded.

| Command | Result |
| --- | --- |
| `blood check apps/bdiscord apps/hello` | `ok: check` |
| `blood lint apps/bdiscord apps/hello` | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/hello` | `picked=206 executed=206 passed=206 failed=0 skipped=0 refused=0` |
| `blood build --dev apps/bdiscord -o bdiscord` | ok (`bdiscord.exe` 4943872 B) |
| `blood build --dev apps/hello -o showcase` | ok (`showcase.exe` 4240384 B) |
| `./bdiscord.exe --help` | usage text, exit 0 |
| `./showcase.exe --demo` | valid Components V2 JSON (`flags` 32768), exit 0 |
| `./showcase.exe --workshop-schema` | one command `notice` with `default_member_permissions` `8192` and a required `message` option (type 3, `max_length` 1500) |
| `./showcase.exe --workshop-demo` | five keys: private denial, embed with author and `notice:read:v1` button, 25-second private wait, private acknowledgement, reopened payload equal to the published one, mentions suppressed |
| `./showcase.exe --schedule-demo` | reminder message data with `allowed_mentions` `{"parse":[]}`, exit 0 |
| `./showcase.exe --plan 4 2 2` | 2 rows on stderr, exit 0 |
| `./showcase.exe --plan 4 2 4` | 4 rows on stderr, exit 0 |
| `./showcase.exe --plan 2 1 1` | 1 row on stderr, exit 0 |
| `./showcase.exe --probe` | `Gateway probe HTTP 200`, exit 0 |
| `./showcase.exe --sync-plan` and `--sync-changes` without credentials | exit 2 |
| `./showcase.exe --workshop` and `--workshop-register` without credentials | exit 2 |
| `./showcase.exe --smoke` without credentials | exit 2 |

Defects found during review and fixed:

- `Schedule.tick` used `due_ms == std.u64.MAX` as the removal marker for a fired one-shot reminder
  and then dropped every reminder carrying that value. A reminder configured with a deadline of
  `u64.MAX` was therefore deleted as soon as any other reminder fired. The tick now records the
  finished indices in a list and rebuilds the schedule without them, so a configured deadline is
  never used as a sentinel.
- `Client.sync_guild` treated a remote command whose `options` value was malformed (a string
  instead of an array, or a malformed nested option) as a schema difference and wrote an update.
  `valid_remote_options` now validates the remote option tree (array shape, at most 25 options,
  nesting depth, non-empty name and description, numeric type, boolean `required`/`autocomplete`,
  array `choices`/`channel_types`) before planning any write and returns `malformed remote
  command` without issuing a POST. This is structural validation, not a full Discord schema
  validator.
- The sequential HTTP test provider kept its last default reply when the queue emptied, so an
  unexpected extra request silently returned the previous reply. `SeqHttpClient` now installs a
  transport error for unscripted requests in `open` and `execute_all` (test fixture only).
- An interaction handler returning an empty `Reply {}` reached the empty-data early return in
  `enqueue`: the interaction got no acknowledgement while the cooldown slot had already been
  written. `dispatch_at` now validates an interaction reply against the interaction that produced
  it before committing a cooldown slot (`reply_valid_for`). Discord callback compatibility:
  callback types 4 and 5 answer any interaction; update callbacks 6 and 7 edit the source message,
  so they need a component interaction or a modal submission that carries a source message; 9
  opens a modal and cannot answer a modal submission; autocomplete answers only 8 with a valid
  `choices` array of at most 25 entries (each with a name and a string or number value); callback
  data must be one JSON object, so malformed JSON is rejected. An invalid reply returns one safe
  ephemeral fallback through the failure hook (`handler`/`empty_reply`) and consumes no cooldown;
  deferred 5 and 6 may omit `data`; intentional silent non-interaction handlers still send
  nothing; an invalid reply is acknowledged once across duplicate deliveries.
- `RunReport` gained `close` (`CLOSE_NONE`, `CLOSE_ABORTED`, `CLOSE_REQUESTED`) so a completed run
  is never confused with a confirmed WebSocket close handshake: `http.WsConn.close` returns no
  status, so a graceful run records only that a 1000 close frame was requested. `merge_worker_failure`
  preserves it.

Review regression tests (43): far-future reminder survives another reminder firing; the default
dispatch table bounds at 4,096 active keys and recovers at expiry; a backwards timestamp cannot
bypass an active cooldown; slash and component routes may share a key; parent command permission
denies autocomplete until granted; the gateway queue denies a module command before the handler
and replies privately once; sync detects reordered options; a re-plan after a failed apply lists
only the remaining differences; sequential sync writes stop at the first failed POST with one
confirmed write, no third POST and a re-plan that lists only the remaining commands; a transport
failure after a confirmed write stops sync and reports it; a stable button route answers again
after the client is recreated; channel cooldown is shared by the channel and isolated across
channels and guilds; malformed remote options cause no write; an exhausted sequential reply queue
answers with a transport error instead of replaying success; a malformed nested remote option
blocks every pending write; empty interaction replies get one safe ephemeral fallback without
consuming a cooldown; deferred callbacks 5 and 6 may omit data; silent non-interaction handlers
stay silent; autocomplete keeps its choices requirement; an invalid reply is acknowledged once
across duplicate deliveries; slash accepts 4, 5 and 9 but rejects 6 and 7 with or without data;
slash rejects modal callbacks without data and unknown callback kinds; component interactions
accept 4, 5, 6, 7 and 9 and reject 8; modal submissions cannot open another modal; modal
submission updates need a source message (4 and 5 always allowed); autocomplete accepts 8 with
choices up to 25 entries and rejects 26 entries, non-array choices and malformed entries;
malformed JSON callback data is rejected; deferred callbacks omit data only where the context
allows it; an invalid callback kind consumes no cooldown; a deferred component acknowledgement is
queued without a data field; an invalid slash update callback is queued as a private fallback;
a completed run never implies a confirmed close handshake (close field, worker merge).

Sequential HTTP responses for the sync tests come from a project-local, test-only provider in the
test batch (`apps/bdiscord/seq_http_tests.blood`: the `SeqHttpCtrl` queue plus `SeqHttpClient`, a
one-hop `http.Client` layer over `http.Client.Stub`, every declaration `priv`). `*_tests.blood`
files are not part of a production build: `blood build` ignores them while `blood check` and
`blood test` cover them. The vendored `pkg/http` is unchanged.

## 0.8.0 preview candidate · Windows x86-64 live verification (automated)

Run 2026-12-25 with a dedicated test bot in a dedicated test guild through a temporary Blood-only
harness kept outside the repository (hidden token input, token never stored; guild, category and
channel ids not recorded here). Sanitized results: 16 PASS, 0 FAIL, 1 UNVERIFIED, exit code 0.

| Area | Check | Result |
| --- | --- | --- |
| REST | Bot authentication and application id (`GET /users/@me`, bot flag, id equals the app id) | PASS |
| REST | Guild access and channel isolation (channel `guild_id`/`parent_id`, guild channel list) | PASS |
| REST | Embed create, read back and edit in the authorised channel | PASS |
| REST | Dry-run guild sync `create=1 update=0 unchanged=0 written=0` | PASS |
| Production Gateway loop (`Client.run_report`, shipped `listen_loop`) | HELLO, IDENTIFY, READY | PASS |
| Production Gateway loop | 3 heartbeat acknowledgements in 110 seconds | PASS |
| Production Gateway loop | `RunReport` `ok=true`, `established=true`, `completion=completed` | PASS |
| Production Gateway loop | WebSocket close handshake | UNVERIFIED |
| Separate test loop (`GatewaySession` + `http.WsConn`, not the production loop) | Controlled socket interruption | PASS |
| Separate test loop | `RESUMED` dispatch after reconnect (RESUME sent) | PASS |
| Production run | Scheduled reminder delivered, cancelled reminder absent (unique per-run marker) | PASS |
| Offline dispatch | Permission denial is private; channel cooldown wait and expiry | PASS |

Distinctions that matter:

- Production Gateway results: HELLO, IDENTIFY, READY, three heartbeat acknowledgements and
  `RunReport` completion came from the shipped `listen_loop` (`Client.run_report`).
- Production-loop reconnection and RESUME were **not** verified live. The interruption and
  `RESUMED` result came from a separate test loop that drives the production `GatewaySession`
  state machine and `http.WsConn` directly, because the SDK has no transport injection seam.
- Permission and cooldown results are deterministic offline dispatch tests, not live Discord
  permission checks.
- The close handshake stays UNVERIFIED: `http.WsConn.close` returns no status, so the run records
  only that a 1000 close frame was requested (`RunReport.close = close_requested`). Exit code 0
  covers the required checks; the UNVERIFIED line is an optional diagnostic.

## 0.8.0 preview candidate · Windows x86-64 interactive workshop verification

Run 2026-12-25 after the automated run, with the same dedicated test bot and guild, through the
temporary workshop launcher kept outside the repository (hidden token input, token never stored;
ids, usernames and message content not recorded here). Sanitized report: 12 PASS, 0 FAIL, 0 SKIP.

| Check | Result |
| --- | --- |
| Preflight: bot identity and application id, guild/category/channel membership, existing guild commands, `/notice` absent | PASS |
| Single-command registration (`POST` for `/notice` only, no other command touched) | PASS |
| Publish a notice with `/notice message:<text>` | PASS |
| Embed appearance (red Server notice, author, **Got it** button) | PASS |
| Click **Got it** | PASS |
| Private acknowledgement shown only to the clicking user | PASS |
| Second `/notice` inside 30 s answered with the cooldown wait message | PASS |
| `/notice` after the 30 s cooldown publishes | PASS |
| Listener restart | PASS |
| Previously created **Got it** button still answers after the restart | PASS |
| Mentions remain suppressed in the published notice | PASS |
| Cleanup: only the `/notice` command created by the launcher was removed | PASS |

The harness listener dropped interactions outside the authorised guild and channel before
dispatch, so nothing was sent outside the test scope. The harness copies of the workshop guard and
the pre-dispatch filter are not part of the repository.

Not verified live: production-loop reconnection and RESUME, multi-sharding, the repository
showcase registration path (`--workshop-register`), moderation and upload paths.

## 0.8.0 preview candidate · Linux x86-64 (independent review)

Blood 0.0.22 and Clang 19. The reviewed source at `d41a1e4` passed 183 native tests on that host;
after the two fixes it passed 186. Check and lint passed. The original Linux applications built
and the revised showcase built. The native public probe failed at DNS resolution on that host. A
separate HTTPS client verified a scoped bot identity, guild and category, created one
demo-derived embed, read it back, edited it and verified the edit. No authenticated native
Gateway session, command registration, moderation action, live scheduler, button interaction or
reconnect test took place.

## 0.8.0 preview candidate · Linux x86-64

Blood 0.0.22, Clang 19. Check passed, zero lint findings, 171 native tests passed including the original 150. Both development builds succeeded. CLI help and the JSON output from --demo, --workshop-schema, --workshop-demo and --schedule-demo were checked. Shard plans 4 2 2, 4 2 4 and 2 1 1 produced two, four and one row respectively. Without credentials --sync-plan, --sync-changes, --workshop, --workshop-register and --smoke exited with code 2.

The new tests cover module collisions, observer removal, permissions, autocomplete denial, error redaction, actor and channel isolation, capacity recovery, exact expiry, worker delivery deduplication, scheduling under queue pressure and stubbed sync requests. HTTP stubs exercise reads and writes locally.

The public probe stopped at DNS resolution on that host. Windows, authenticated interactions, actual guild writes, reconnect and RESUME remained unverified on that host; the Windows live record above applies to the named run only. The earlier results below apply only to their named versions.

## 0.7.0 · Windows x86-64 (release verification)

Blood 0.0.22, Windows x64, branch `review/0.7.0`.

| Command | Result |
| --- | --- |
| `blood check apps/bdiscord apps/hello` | `ok: check` |
| `blood lint apps/bdiscord apps/hello` | `ok: 0 lint findings` |
| `blood test --engine native apps/bdiscord apps/hello` | 150 picked, 150 executed, 150 passed, 0 failed, 0 skipped, 0 refused |
| `blood build --dev apps/bdiscord -o bdiscord` | ok |
| `blood build --dev apps/hello -o showcase` | ok |
| `./bdiscord.exe --help` | usage lists the CLI commands |
| `./showcase.exe --demo` | valid Components V2 JSON (`flags` 32768, one component) |
| `./showcase.exe --plan 4 2 2` | 2 rows (shards 0-1, bucket 0-1 at 0 ms) |
| `./showcase.exe --plan 4 2 4` | 4 rows (shards 2-3 at 5000 ms) |
| `./showcase.exe --plan 2 1 1` | 1 row (shard 0 at 0 ms) |
| `./showcase.exe --probe` | `Gateway probe HTTP 200` |
| `./bdiscord.exe whoami` without a token | `bdiscord: DISCORD_BOT_TOKEN is not set` (fails closed) |

### Authenticated live verification - PASS

Run with a dedicated test bot in a dedicated test server (Windows x86-64, Blood 0.0.22, native
client; token entered through hidden input and kept only in process memory). No commands were
registered, no messages sent, no uploads, no channel or moderation changes. Bot id, guild id and
credentials are intentionally not recorded here.

| Live check | Result |
| --- | --- |
| Bot authentication (`GET /users/@me`) | PASS |
| Authenticated identity is a bot user | PASS |
| Read-only guild access (`GET /users/@me/guilds` lists the test guild) | PASS |
| Gateway WebSocket connection and HELLO received | PASS |
| IDENTIFY sent (GUILDS intent only) | PASS |
| READY received | PASS |
| Session established (`GatewaySession.established`) | PASS |
| Two heartbeat acknowledgements in 120 seconds | PASS |
| Graceful shutdown (normal close at the time budget) | PASS |
| `RunReport` `completion=completed`, `ok=true`, `fatal=false` | PASS |

The 120 second Gateway run used a minimal Blood-only client: no command handlers, no built-in
responses, GUILDS intent only (`intents` 1).

Still unverified against Discord: reconnection and RESUME after a disconnect, live multi-sharding,
`--sync`, `--upload-demo`, `--audit-count`, `--auto-shards`, file uploads and moderation actions.
Those paths are covered only by the offline state-machine, wire-framing and simulated-HTTP tests
below.

GitHub Actions did not run for this commit (account billing lock); the same commands pass locally
as recorded above.

## 0.7.0 · Windows x86-64 (review fixes)

Blood 0.0.22, Windows x64. `blood check` passed, `blood lint` reported 0 findings, `blood test
--engine native` executed 140 tests with 140 passed and zero failed, skipped or refused (131 from
the maintenance pass plus 9 review regression tests). Both development builds succeeded; `--help`,
JSON `--demo`, `--plan 4 2 2` (2 rows), `--plan 4 2 4` (4 rows) and `--probe` HTTP 200 ran.

Review fixes covered by new tests (9):

- Disconnect semantics: `conn.close(normal)` (1000) is used only for an intentional graceful
  shutdown; missed heartbeat ACK, server-requested reconnect, transport failure, invalid session
  and fatal close all abort the socket without a Close frame (`WsConn.abort`, peer sees 1006), so
  Discord keeps the session resumable. `GatewaySession.close_reason` records the reason and
  `closes_normally(reason)` is the production decision. A 1000/1001 close from the server now
  invalidates the resumable session like 4007/4009.
- Fatal shard retry classification: fatal close codes (4004, 4010-4014) set `fatal`/`fatal_code`
  on `GatewaySession` and `RunReport`; `RunReport.retryable()`, `should_retry` and
  `gate_should_retry` decide retries from structured flags (never from log text); local
  configuration errors are `invalid` and not retried.
- Budget refresh race: `StartGate.generation` is bumped by every reservation and accepted refresh;
  `refresh(shard_count, body, expected_generation)` refuses stale or out-of-order responses;
  `gate_generation(gate)` captures the generation before the discovery request.
- Rate book merge: `RateBook.absorb(a, b, now_ms)` keeps the later global and per-bucket
  deadlines, never overwrites a live local route mapping, and only fills a missing route mapping
  when no local direct deadline would be shadowed; `Rest.adopt` merges instead of replacing and
  needs the clock.

## 0.7.0 · Windows x86-64 (final stabilization pass)

Blood 0.0.22, Windows x64. `blood check` passed, `blood lint` reported 0 findings, `blood test
--engine native` executed 150 tests: 150 passed, zero failed, skipped or refused (146 from the
earlier passes plus 4 regression tests). Both development builds succeeded; `--help`, JSON
`--demo`, `--plan 4 2 2` (2 rows), `--plan 4 2 4` (4 rows) and `--probe` HTTP 200 ran.

Final stabilization fixes covered by new tests (4):

- Disconnect classification: `exit_disconnect(cause)` maps a loop exit cause to a disconnect
  reason. Only the empty cause (the loop reached its time budget with no failure) is graceful;
  `heartbeat_send_failed`, `identify_budget`, `transport`, `timeout`, `missed_ack`,
  `server_reconnect`, `invalid_session` and `fatal` all abort the socket. Every break in
  `listen_loop` now records a cause before the close decision (the server-requested heartbeat
  send failure and the IDENTIFY budget exhaustion previously left it empty and closed 1000).
- IDENTIFY cooldown exhaustion: when `identify_after >= deadline` the loop sets
  `transport_exhausted` before breaking, so an established session classifies as
  `transport_exhausted`, a run that never established stays `startup_failed`, and intentional
  completion remains `completed` (tested separately).
- Local deadline expiration: `RateBook.deadlines` uses `ttl_ms: 0`, so the expiry is the entry
  value. `absorb` prunes elapsed local deadlines (`prune_deadlines`) and counts active deadlines
  by value (`live_deadlines`) before capacity checks: 256 expired local deadlines free capacity
  for a valid incoming cooldown, mixed active/expired caches keep every active cooldown and drop
  the expired ones, an expired direct-route cooldown no longer blocks a valid incoming route
  mapping, and genuinely active cooldowns are preserved (later incoming deadline wins, shorter is
  ignored).

## 0.7.0 · Windows x86-64 (second review pass)

Blood 0.0.22, Windows x64. `blood check` passed, `blood lint` reported 0 findings, `blood test
--engine native` executed 146 tests: 146 passed, zero failed, skipped or refused (140 from the
earlier passes plus 6 regression tests). Both development builds succeeded; `--help`, JSON
`--demo`, `--plan 4 2 2` (2 rows), `--plan 4 2 4` (4 rows) and `--probe` HTTP 200 ran.

Second review fixes covered by new tests (6):

- Run completion semantics: `GatewaySession.established` is set only when a READY or RESUMED
  dispatch arrives. `run_completion(RunSignals)` classifies a run as `completed` (the time budget
  elapsed with an established session), `startup_failed` (never established: repeated dial or
  HELLO failures, or an IDENTIFY permit never obtained), `transport_exhausted` (established, but
  reconnect backoff or the IDENTIFY budget ran out before the deadline), `cancelled` or `fatal`.
  `outcome_report` derives `ok` from the completion, so a run that never reached READY cannot
  report success. The launcher reports a cancelled start delay as `RunReport.cancelled()`.
- Worker failure merge: `merge_worker_failure(outcome, WorkerStatus { acks_failed, sends_failed })`
  preserves `fatal`, `fatal_code`, `invalid`, `established` and `completion` (a completed run
  becomes `worker_failed`), appends the worker diagnostics to the transcript and keeps `ok` false,
  so a simultaneous worker failure cannot turn a fatal Gateway failure into a retryable one.
- Rate book expiration: `RateBook.absorb` drops incoming route mappings that are expired at
  `now_ms` (exact TTL boundary: live at `expires_ms - 1`, expired at `expires_ms`), skips elapsed
  deadlines and elapsed global deadlines, and never evicts an active local mapping or cooldown
  from a full cache.

## 0.7.0 · Windows x86-64 (maintenance pass)

Blood 0.0.22, Windows x64. `blood check` passed, `blood lint` reported 0 findings, `blood test
--engine native` executed 131 tests with 131 passed and zero failed, skipped or refused (109
candidate + 2 earlier regression tests + 20 new: 7 Gateway session, 5 shard coordination,
2 shared rate books, 6 stability). Both development builds succeeded.

| Command | Result |
| --- | --- |
| `./bdiscord.exe --help` | usage text, exit 0 |
| `./showcase.exe --demo` | valid Components V2 JSON, exit 0 |
| `./showcase.exe --plan 4 2 2` | 2 rows, exit 0 |
| `./showcase.exe --plan 4 2 4` | 4 rows, exit 0 |
| `./showcase.exe --probe` | `Gateway probe HTTP 200`, exit 0 |

Changes in this pass:

- `GatewaySession` (session.blood) now holds all Gateway protocol state; `listen_loop` only does
  WebSocket I/O. Deterministic tests drive HELLO timeout, duplicate/invalid HELLO, IDENTIFY vs
  RESUME (no permit on resume), missing heartbeat ACK, server-requested heartbeat, sequence and
  duplicate dispatch rejection, invalid session, close codes 4007/4009/fatal, backoff schedule
  and per-connection reset.
- Zero-concurrency is normalized to one bucket in `SessionStartLimit.parse`, consistent with
  `StartGate.new`, `session_start_plan` and `Discovery.parse`.
- Safe budget refresh (`StartGate.refresh`, `refresh_gate`) and bounded failed-shard recovery
  (`StartGate.may_retry`, `gate_may_retry`, `MAX_SHARD_ATTEMPTS = 2`); `--auto-shards` refreshes
  the budget from a fresh discovery payload before one recovery attempt.
- Shared rate-limit coordination by snapshot merge: `Rest.book`, `RateBook.absorb`, `Rest.adopt`,
  `RateBook.global_waiting`. `Rest` keeps its value semantics (a linear `Shared<Mutex<...>>`
  inside `Rest` would change its copy behaviour).
- Stability: bounded caches (GET cache cap 128, display-name cache cap 256, eviction of the oldest
  entry), `StreamState.sweep` releases 200 expired collectors without another event, bounded
  interaction dedupe window (cap), non-blocking `try_send` saturation for the work queues.
- Measurements on this host: 200 000 `MESSAGE_CREATE` ingests took ~222 ms more than an empty
  loop (~1.1 us/event including JSON event extraction, cache lookups and collector matching).

Not verified: no authenticated Gateway session, registration, upload or moderation; the loop's
WebSocket transport is still exercised only by the wire tests; blocking channel helpers
(`acquire_identify`, `refresh_gate`, `gate_may_retry`) need VM fibers and are covered only through
their pure `StartGate` counterparts.

## 0.7.0 · Linux x86-64

Blood 0.0.22 and Clang 19. Check passed, lint reported zero findings, and 109 native tests passed with no skips or refusals. Both development builds succeeded. The CLI help, JSON demo and offline plans for 4 shards with budgets of 2 and 4 succeeded. The automatic launcher rejected a missing token.

The public HTTPS probe stopped at DNS resolution in the build environment. No authenticated sessions were started. The wire test sends an HTTP upgrade and fragmented frames through the native WebSocket parser in memory. It does not run the live socket loop. Windows builds, actual Discord command registration, multi-shard operation, uploads and audit access still require separate verification.

## 0.7.0 · Windows x86-64

Blood 0.0.22, Windows x64. `blood check apps/bdiscord apps/hello` passed, `blood lint` reported zero
findings, `blood test --engine native apps/bdiscord apps/hello` executed 111 tests with 111 passed and
zero failed, skipped or refused (109 from the candidate plus 2 regression tests for the fix below).
Both development builds succeeded (`bdiscord.exe`, `showcase.exe`).

| Command | Result |
| --- | --- |
| `./bdiscord.exe --help` | usage text, exit 0 |
| `./showcase.exe --demo` | valid Components V2 JSON (`flags` 32768, 1 component), exit 0 |
| `./showcase.exe --plan 4 2 2` | 2 rows: shards 0-1 at 0 ms, exit 0 |
| `./showcase.exe --plan 4 2 4` | 4 rows: shards 0-1 at 0 ms, shards 2-3 at 5000 ms, exit 0 |
| `./showcase.exe --probe` | `Gateway probe HTTP 200`, exit 0 (native DNS, TLS with certificate validation, HTTP) |

`--probe` returning HTTP 200 only shows the public Gateway endpoint is reachable; no authenticated
session was started and no live Discord credentials were used.

Defect found during review and fixed: `StartGate.new` built zero concurrency slots when
`max_concurrency` was 0, so no shard could ever acquire an IDENTIFY permit (while
`session_start_plan` and `SessionStartLimit.parse` treat 0 as 1). `StartGate.new` now clamps to at
least one bucket; `start gate treats zero concurrency as one bucket` and
`gateway opcodes reject strings and negative numbers` are the two regression tests.

## 0.6.1 preview candidate · Linux x86-64

Blood 0.0.22 and Clang 19. Type check passed, lint reported zero findings, and all 98 native tests passed with none skipped or refused. Both development builds succeeded. CLI help, the offline Components V2 demo and the 4/2/2 shard plan ran. The previous source passed 89 tests. Nine new tests cover interaction validation, permission context, expiration, cache refresh and retry behavior. Two previous tests now expect cache invalidation on new messages and READY.

The native public Gateway probe reported a DNS failure. Host name resolution also failed in the test environment. A separate REST client verified bot identity, channel scope, cursor pagination and sending, editing and reading back a version of the demo panel with disabled buttons. This does not establish live native Gateway or interaction behavior.

## 0.6.1 preview candidate · Windows x86-64

Blood 0.0.22, Windows x64. `blood check apps/bdiscord apps/hello` passed, `blood lint` reported zero
findings, `blood test --engine native apps/bdiscord apps/hello` executed 98 tests with 98 passed and
zero failed, skipped or refused (89 from 0.6.0 plus the nine 0.6.1 tests). Both development builds
succeeded (`bdiscord.exe`, `showcase.exe`).

| Command | Result |
| --- | --- |
| `./showcase.exe --demo` | Components V2 panel JSON, exit 0 |
| `./showcase.exe --probe` | `Gateway probe HTTP 200`, exit 0 (native DNS, TLS with certificate validation, HTTP) |
| `./showcase.exe --plan 4 2 2` | `shard 0 bucket 0 at 0 ms` / `shard 1 bucket 1 at 0 ms`, exit 0 |

Cache invalidation cost on this host: `invalidates_rest_cache` is a short string comparison chain; a
100M-call loop took about 0.8 s more than an empty loop (~8 ns per event), and the epoch bump is one
integer increment. `Rest.sync_epoch` clears the local cache only when the epoch changed, so any
number of gateway events between two syncs costs one clear (at most 128 entries). The tradeoff is
cache lifetime, not CPU: a client that syncs before each cached read in a busy channel will miss more
often (documented in MIGRATION.md).


## 0.6.0 preview · Windows x86-64

Blood 0.0.22, Windows x64. `blood check apps/bdiscord apps/hello` passed, `blood lint` reported
zero findings, `blood test --engine native apps/bdiscord apps/hello` executed 89 tests with 89
passed and zero failed, skipped or refused. Both development builds succeeded
(`bdiscord.exe`, `showcase.exe`).

Runtime checks after the final edits:

| Command | Result |
| --- | --- |
| `./showcase.exe --demo` | Components V2 panel JSON, exit 0 |
| `./showcase.exe --probe` | `Gateway probe HTTP 200`, exit 0 (native DNS, TLS with certificate validation, HTTP) |
| `./showcase.exe --plan 4 2 2` | two shard starts within the remaining-session budget, exit 0 |

Four further regression tests (89 total) cover the permission overwrite algorithm (conflicting role
overwrites, role-order independence, member deny over role allow, Administrator bypass,
mismatched guild/member contexts failing closed) and the collector session lifecycle (initial READY
keeps configured collectors, RESUMED keeps them, a replacement READY cancels them, idle sweep
releases expired data without a new event).

The 17 tests added since 0.5.0 cover transport stage labels and a stubbed DNS failure through
`Rest.checked`, permission resolution (@everyone, roles, owner, role hierarchy, channel
overwrites), session-start plan (buckets, 5 s cooldown, session budget, clamping), pagination
(duplicates, stalled cursor, loop guard), collector cancel/complete/sweep without another
message, the Gateway-to-REST cache epoch bridge, expired and saturated work queues, duplicate
interaction delivery, nowait 429 and the retry cap, malformed payloads, autocomplete limits and
READY cache clearing.

Known limitations: no live Discord credentials were used, so Gateway interactions, command
registration and moderation paths remain covered by offline fixtures and HTTP stubs only. There
is no WebSocket test double in `pkg/http`; the Gateway loop is exercised through its real worker
functions (`enqueue`, `respond`, `work`, `callbacks`, `rest_call_nowait`) rather than a fake
socket. Shard session-start coordination is a deterministic planner; each process still runs one
shard and the operator schedules them.

## 0.5.0 preview · Linux x86-64

## 0.4.0 preview verification

Linux x86-64, Blood 0.0.22 and Clang 19. Local check passed. Lint returned zero findings. Native tests executed 51, passed 51, failed 0, skipped 0, refused 0. Both development builds succeeded. The CLI printed help and showcase --demo rendered a Components V2 panel. No live credentials or remote CI used.

The nine additional tests cover the Verify response, actor versus selection, empty selection, observer order, built-in registration, cache invalidation, wire parsing, typed command dispatch and private preview.

All tests are offline and deterministic: payloads, JSON, permissions, purge planning, builders,
cache and dispatch. HTTP-level tests use Blood's HTTP stub; nothing contacts Discord.

```sh
blood test --engine native apps/bdiscord apps/hello
```

Previous 0.3.0 result on Windows x86-64, Blood 0.0.22: **42 passed, 0 failed, 0 skipped, 0 refused**.

- `bdiscord_tests.blood` — payloads, JSON helpers, rate limits, permissions, purge, gateway
  decisions, slash commands.
- `client_tests.blood` — dispatch, events, registration metadata, prefix parsing.
- `builders_tests.blood` — embed/row/modal/panel/slash builders and the cache.
- `apps/hello/main.blood` — the example's modal dispatch.

Tests that touch workers/channels need the native engine (`--engine native`).

## Earlier maintenance record

### Maintenance record - 0.4.0 preview

Compiler: Blood 0.0.22 (blood.exe), Windows x86-64 (Git Bash). Date: 2026-12-25.

### Baseline reproduced before changes

    blood check apps/bdiscord apps/hello                          -> ok: check
    blood lint apps/bdiscord apps/hello                           -> ok: 0 lint findings
    blood test --engine native apps/bdiscord apps/hello           -> picked=51 passed=51 failed=0
    blood build --dev apps/bdiscord -o bdiscord                   -> ok
    blood build --dev apps/hello -o showcase                      -> ok
    ./showcase --demo                                             -> Components V2 panel JSON, exit 0

### Reviewed against the handoff list

1. Verify / Who / selections: `verify_click` returns one private acknowledgement (`flags: 64`) and
   changes no roles; `selected_member` reports the selected snowflake separately from `actor()`;
   `selected_user()` requires exactly one valid snowflake (empty, malformed and multi-value
   selections give `.None`). Wire JSON parsing through `event_from` is covered by tests.
2. Typed slash registration: duplicates, invalid names/descriptions, integer bounds (low > high,
   > 2^53-1), boolean `false` parsing, `default_member_permissions` and runtime denial are tested.
   **Defect found and fixed:** a required option after an optional one was accepted, although
   Discord requires required options first. `SlashBuilder.option_start` now marks the command
   invalid ("required option must come before optional options") and `Client.slash` refuses it.
   Purge: integer option 1..=100, single DELETE for one eligible id, no bulk request for zero,
   ids at or past 14 days excluded (`bulk_eligible`), thread permission `1<<35` registered and
   checked.
3. Gateway worker path: `respond` checks expiry and acknowledgement acceptance before a job is
   admitted to the delivery queue; `work` re-checks expiry and the queue deadline; a failed or
   rejected deferral schedules nothing (stub test). Duplicate interaction ids are tracked
   (bounded, 512, 5 min); queues are bounded at 64 with an explicit "queue full" path; heartbeat
   ACK loss reconnects; backoff is jittered and capped at 10 s; close codes 4007/4009 and a
   non-resumable op 9 clear session, resume URL and sequence so the next hello identifies fresh.
   These are offline fixtures and helper tests - live Gateway behaviour was not exercised.
4. Observers run in registration order before a permitted responder and append to `Event.notes`;
   denied routes return a private error before observers run; unmatched events still reach
   observers. One initial response per interaction is preserved.
5. Rest: cache is per instance (no global state), GET-only, TTL 60 s, cap 128, cleared before any
   write even if the write fails. Tested: reuse, write invalidation, per-instance isolation,
   TTL expiry with stubbed HTTP.
6. Public API addition: `Event.guild_ref()`, `Event.channel_ref()`, `Event.message_ref()` ->
   `Option<GuildRef | ChannelRef | MessageRef>` (listeners.blood), used by `/verify` and the new
   prefix command `!quote` in apps/hello, with invalid-id tests.

### Files changed

- apps/bdiscord/builders.blood - required-before-optional validation
- apps/bdiscord/listeners.blood - GuildRef, ChannelRef, MessageRef and accessors
- apps/bdiscord/client_tests.blood - 4 new tests
- apps/hello/main.blood - refs in verify_click, new `quote` prefix handler and test
- CHANGELOG.md, MIGRATION.md, API.md, API.md, TESTING.md

### Final verification (after changes)

    blood check apps/bdiscord apps/hello                          -> ok: check
    blood lint apps/bdiscord apps/hello                           -> ok: 0 lint findings
    blood test --engine native apps/bdiscord apps/hello           -> picked=55 passed=55 failed=0
    blood build --dev apps/bdiscord -o bdiscord                   -> ok
    blood build --dev apps/hello -o showcase                      -> ok
    ./showcase --demo                                             -> exit 0

### Untested / remaining

- No live Discord connection (no tokens used, no network calls made).
- Windows only; Linux/macOS not run here.
- GitHub Actions not run (account billing lock reported earlier); workflow unchanged.
- Still no sharding, voice, presence, autocomplete, subcommand groups, per-bucket REST scheduler
  or event-driven cache invalidation (see TESTING.md).
