# Night Shift · build a session guide

The [Studio example](../apps/hello/studio.blood) turns a slash command into three pages and a feedback form. It runs offline with Blood 0.0.30 on the published `v0.21.0-preview` tree (the previous published `v0.20.0-preview`, `v0.19.0-preview` and `v0.18.0-preview` remain on Blood 0.0.30; `v0.17.0-preview` remains on Blood 0.0.29 and `v0.16.0-preview` remains on Blood 0.0.26). Start at the workspace root.

```sh
blood build --dev apps/hello -o showcase
./showcase --studio-demo
./showcase --studio-schema
./showcase --extension-demo
```

On Windows, use `.\showcase.exe`. The demo prints one JSON object. Compare the five responses.

| Field | What happened |
| --- | --- |
| first | The caller opened the handbook. Next and Close appear under a red embed. |
| next | Next edits the same message and reveals Previous. |
| denied | Another reader tried the button and received a private explanation. |
| form | The feedback command opened a score and comment modal. |
| thanks | The submitter sees the score privately. No comment is saved or echoed. |

## Build a pager

Use the following named responder with `CommandModule.command`. Keep a single `DispatchState.new()` across calls to `dispatch_at` in offline code. The live loop already owns one.

```blood
priv fn guide(e: bdiscord.Event) -> Result<bdiscord.Reply,str> {
    let deck = bdiscord.Pager {
        title: "Team checklist",
        pages: ["Choose a role.", "Join the lobby."],
        ttl_ms: 120000,
    }
    deck.open(e)
}
```

The response is public. Only the opener can use its controls. For an entirely private summary, try the optional `brief` boolean in the example. Reserve the `db:p:` button prefix. Each button carries an absolute page destination. Repeated clicks on the same rendered Next button lead to the same page.

A pager holds 2–12 text pages of at most 2,000 Unicode characters each. The title limit is 200 characters. The maximum lifetime is 15 minutes, counted from dispatch. Each state holds at most 64 pagers. Full capacity rejects the new panel without charging its cooldown. Close clears the controls. Expiry releases memory, and a later click can receive a private expiry response. No background request removes expired buttons. Pages are lost on replacement READY, shutdown or restart. RESUMED preserves them.

Each click must match the actor, guild, channel and original interaction ID from the source message metadata. The first valid click binds its source message ID. No custom ID alone grants access. Stored pages should contain only content suitable for everyone in the channel. If authorization changes, close or discard the session before reusing state. A pager does not rerun the original slash command's guards.

Pager clicks are answered by the SDK before module routes, permission checks and cooldowns. They never reach a component route and observers subscribed with `Client.listen` are not notified for them. Panels live in the `DispatchState`, not in a module: removing or replacing the module that opened them leaves them working until they expire. Expired slots are recycled, so repeated creation stays at 64 panels. An expired or closed panel answers a later click privately and the state holds no page data.

## Validate inputs

`Event.uint(key,low,high)` requires a canonical unsigned decimal within inclusive bounds. `Event.boolean(key)` accepts true or false. `Event.required_text(key,max_bytes)` rejects blank input. These helpers operate on normalized values and reject duplicate or missing keys. They do not prove a Discord wire type.

Use `TextForm.new`, add up to five required fields with `field(key,label,max_bytes,paragraph)`, then call `open()`. Validate the matching modal event using `accepts(e)` before reading fields. The server enforces UTF-8 byte budgets, so multibyte input may hit a limit earlier than Discord's text counter. A form validates its shape. For sensitive actions also verify the actor, permissions and one-use session state.

## Swap a module

See `extension_demo` in the example. `module.remind(reminder)` attaches a named reminder to its module. Leave the reminder owner at its default when constructing it. The absolute due time is monotonic milliseconds. Use a repeat interval of zero for a one-shot or at least 60,000 ms for a recurring delivery. `client.replace_module(m)` stages new routes and reminders together. A collision preserves the original module. Unmount removes its configured reminders. Configuration changes apply before a run. They do not retract queued deliveries or hot-swap running code.

## Optional live modes

Use an isolated test application. Keep credentials in a local process environment and out of command lines, transcripts and source files. The examples never need an administrator role.

| Command | Scope |
| --- | --- |
| `--studio-plan` | Reads guild commands using DISCORD_BOT_TOKEN, DISCORD_APPLICATION_ID and DISCORD_GUILD_ID. Writes nothing. |
| `--studio` | Listens for up to one hour using DISCORD_BOT_TOKEN, DISCORD_GUILD_ID and DISCORD_CHANNEL_ID. Answers matching interactions in that guild and channel. Requires commands registered separately. |
| `--resume-check` | Uses DISCORD_BOT_TOKEN for a dedicated test bot. Opens a real Gateway session, interrupts its own socket once and exercises the production reconnect path for up to 180 seconds. No registration or message handlers. |

The Studio modes have no registration switch. Inspect the schema before using your own registration workflow. The existing workshop and showcase sync flags target different commands.

The recovery check allows one IDENTIFY permit. It requires READY, two acknowledged heartbeats before interruption, a successful RESUME write, RESUMED on that connection, a subsequent acknowledged heartbeat and a completed run with a normal close requested. A new READY cannot substitute for recovery. The check reports counters, never the session ID. Exit 2 means missing credentials, 1 means the run did not prove recovery and 0 means all those criteria passed. A requested close still cannot prove the peer confirmed the handshake.

Historically verified live on Windows x86-64 (Blood 0.0.22) with an isolated test bot: `connections=2 ready=1 acks=4 interrupted=true resume_sent=1 resumed=1 recovery_acks=2 close=close_requested completion=completed`, exit 0. The close handshake remains unverified.

## Worker limits

Each Gateway run shares observed cooldowns across its two HTTP workers. Interaction responses and bot endpoints have separate books. The lock covers only lookup and observation. A known wait returns a local 429 immediately. Delivery can therefore be skipped. There is no replay of non-idempotent actions. Concurrent in-flight requests can still race before either response arrives. Callback routes are grouped conservatively by method. Independent shards, processes and retained Rest clients do not share these books.

Use [delivery counters](API.md) to distinguish an accepted callback from a later message edit. For example, a full work queue can still deliver a “Busy” response. Check `queue_saturated` even when `deliveries_failed` is zero.

Protocol references include [Discord Gateway](https://docs.discord.com/developers/events/gateway) and [rate limits](https://docs.discord.com/developers/topics/rate-limits).
