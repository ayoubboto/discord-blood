> Historical review of an earlier version. See TESTING.md, MIGRATION.md and PUBLIC-API.md for the current candidate.

# Engineering review · Discord Blood 0.2.0 preview

## Scope

The input was the uploaded bdiscord.rar. Its nine Blood files included the package manifest, 21 offline tests and a CLI with REST and Gateway support. Most archive bytes were generated local store data. The deliverables exclude that store. The upload included no CI workflow or Git history. This review evaluates the archive and does not assert that a remote branch is identical.

## Findings and changes

| Area | Finding in the upload | Change in this preview |
|---|---|---|
| JSON | Masking each byte with 127 could corrupt accented text, Arabic and emoji. | Use std.json.encode for strings. Read scalar fields through borrowed views. Test a multilingual round trip. |
| Payload tests | Four of 21 tests expected messages without the existing no-mentions policy. | Keep the protective payload and assert the exact JSON. Use the client for CLI sends, edits and deletes. |
| Extensibility | Adding behavior required editing the central dispatch loop. | A separate app imports bdiscord, registers named Blood functions and builds slash metadata from the same route table. |
| Interaction delivery | The accepted-status helper and recent ID tracker existed but were disconnected. The code proceeded after rejected deferrals. | Check receipt before queueing REST work. A short-lived, bounded cache ignores duplicate IDs across reconnects in one process. |
| Responsiveness | No-wait requests avoided rate-limit sleeps but still executed blocking HTTP in the Gateway reader. | Two bounded channels and two scoped workers isolate callbacks and slower sends. The reader keeps handling heartbeat events. |
| Permission handling | Parsing a decimal prefix could accept a malformed permission. Command definitions lacked default permissions. | Validate entire fields with overflow protection. Gate built-in moderation at registration and runtime. Check category type and guild before channel creation. |
| Moderation | The slash path had an age check. The CLI still defaulted zero to ten and attempted bulk deletion for a single message. | Both front ends use the same scope, ID validation, age margin, deduplication and single-versus-bulk plan. Surface uncertain transport outcomes without retrying deletion. |
| Recovery | Invalid sequence and expired sessions kept stale resume data. Invalid-session events discarded resumable sessions. | Reset sequence, session and resume URL on 4007 or 4009. Inspect opcode 9's boolean. Stagger the initial heartbeat, pace Identify and randomize reconnect delays. |
| Privacy | Routine message events copied chat text to the transcript. Error strings could carry request details. | Keep a bounded connection log. Exclude chat text and interaction tokens from normal logs. Skip Authorization on callback and interaction webhook paths. Add an IDs-only CLI view. |
| Rate limits | Hand-scanned numeric values could accept trailing garbage or lose fractional milliseconds. | Parse the response JSON, reject malformed values and round up fractional milliseconds. Client calls retry explicit 429s up to three times with at most 30 seconds per wait. |

## Architectural choices

A client has a vector of route descriptors with named function pointers. This fits Blood's restriction on storing captured closures. The handler takes a typed event and returns a reply description. Route lookup is linear in the number of routes. This favors a small bot and a readable API. No throughput improvement is claimed without a benchmark.

The Gateway owns the WebSocket and duplicate tracker. It uses a 64-item acknowledgement queue and a separate 64-item delivery queue. An accepted deferred acknowledgement admits work to the second queue. The acknowledgement worker reports overload when possible. On shutdown, the client closes and joins the first queue before closing and joining the second. Queue expiry is checked before sending. A timed listen can finish later than its requested duration while in-flight requests finish.

## Boundaries before wider deployment

- **Runtime** · Blood 0.0.22 and its TLS stack are pre-alpha. Use an isolated development server. Never put tokens in the source, CLI command arguments, screenshots or logs.
- **Delivery** · Initial interaction responses must arrive within three seconds. A queue and HTTP timeouts reduce exposure but cannot guarantee this under load. A full queue can drop work. Custom callbacks run synchronously and must return promptly. Built-in slow actions defer automatically. There is no durable exactly-once guarantee. The last 512 IDs are tracked for up to five minutes in memory.
- **Rate limits** · Gateway workers surface 429s without sleeping. There is no global bucket scheduler coordinating all command sources. No automatic retry on ambiguous transport errors. A successful bulk response confirms acceptance but cannot attest to the existence of every requested message.
- **API coverage** · No voice transport, sharding, persisted guild cache, nested slash-command groups, autocomplete or general background-job API. No feature-parity claim with discord.js or discord.py. App-defined routes currently have zero or one text argument. Custom component handlers should enforce authorization appropriate to the operation.
- **Validation** · The offline suite exercises real payloads and the Blood HTTP stub. It does not exercise live TLS, Discord response latency, remote permissions, sustained reconnects, or Windows. Before deployment, test these in a private guild, including loss of connectivity while a command is pending.
- **Integration** · The uploaded package and its CLI remain together for compatibility. A larger release could separate the CLI dependency, add per-bucket scheduling and make deferred custom handlers first-class. No release was published.

## References

- [Blood source snapshot](https://github.com/anomalyco/blood/tree/6e78ffe67d85e5f98313ce158257c69db66a1db1)
- [Discord Gateway](https://docs.discord.com/developers/events/gateway)
- [Discord close codes](https://docs.discord.com/developers/topics/opcodes-and-status-codes)
- [Interaction responses](https://docs.discord.com/developers/interactions/receiving-and-responding)
- [Message deletion](https://docs.discord.com/developers/resources/message)
- [Components](https://docs.discord.com/developers/components/reference)

## Verification record

Linux x86-64 · Blood 0.0.22 · compiler 22a8a91f · Clang 19.1.7

| Check | Outcome |
|---|---|
| Unmodified upload, Blood VM | 17 passed and 4 failed out of 21 |
| Final Blood check, both packages | Passed |
| Final Blood lint, both packages | 0 findings |
| Native test engine, both packages | 36 passed, 0 failed, 0 skipped, 0 refused |
| Development builds | bdiscord.main and hello.main both linked |
| Offline demo | Exit 0, two buttons, three language options, empty allowed mention list |
| Missing token | CLI and demo registration returned exit 2 |
| Invalid purge count | Zero rejected locally with exit 2 |

Tests involving HTTP stubs and worker channels require the native engine. These are local results, independent of GitHub Actions.
