# Build a community notice board

[Home](index.md) · [Working example](../apps/hello/workshop.blood) · [SDK](../apps/bdiscord/modules.blood) · [Regression tests](../apps/bdiscord/module_tests.blood)

A moderator runs `/notice message:Community night starts at 20:00 UTC`. The bot posts an embed with a **Got it** button. Readers can acknowledge it privately. The example stores no attendance data. A second moderator posting in the same channel within 30 seconds gets a private wait time.

## Try it offline

Use Blood 0.0.30 from the workspace root for the `v0.21.0-preview` release candidate (the published `v0.20.0-preview` and previous published `v0.19.0-preview` and `v0.18.0-preview` remain on Blood 0.0.30; `v0.17.0-preview` remains on Blood 0.0.29 and `v0.16.0-preview` remains on Blood 0.0.26).

```
blood build --dev apps/hello -o showcase
./showcase --workshop-schema
./showcase --workshop-demo
./showcase --schedule-demo
```

On Windows invoke `.\showcase.exe`. None of these commands contacts Discord. The workshop demo prints one JSON object with five responses.

| Key | What to inspect |
| --- | --- |
| denied | Missing Manage Messages permission produces a private reply. |
| published | A staff byline, linked title and button appear. Automatic mentions are disabled. |
| cooldown | Five simulated seconds later the second post has 25 seconds to wait. |
| ack | The reader receives a private acknowledgement. |
| reopened | The same channel accepts another notice at exactly 30 seconds. |

## Define an extension

This is a minimal standalone module definition for an application importing bdiscord. The full workshop adds a linked embed, observer and custom error renderer.

```blood
priv fn server(e: bdiscord.Event) -> bool {
    bdiscord.valid_id(e.guild)
}

priv fn publish(e: bdiscord.Event) -> Result<bdiscord.Reply,str> {
    let message = e.option("message")
    if message.len() == 0 { return .Err("empty") }
    .Ok(bdiscord.reply(message))
}

priv fn install(mut client: bdiscord.Client) -> Result<(),str> {
    let board = bdiscord.CommandModule.new("community")
    board.guard(server)
    let spec = bdiscord.SlashBuilder.new("notice","Publish a notice")
    spec.permission(bdiscord.PERM_MANAGE_MESSAGES)
    spec.text_option("message","Notice text",true,1500)
    let limit = bdiscord.Cooldown {ms:30000,scope:"channel"}
    if board.command(spec,limit,publish) is .Err(err) { return .Err(err) }
    client.mount(board)
}
```

Call `install(mut client)` and check its result before starting the client. Build modules at startup. They are compiled into the application. Mount validates every route and the combined slash schema before changing the client. A failed mount leaves the original routes intact. `client.unmount("community")` removes owned routes locally. It does not unregister anything in Discord.

## Understand dispatch

1. The dispatcher checks Discord permissions, then runs module guards in registration order. Guards are synchronous predicates. Keep them short and side-effect free. Autocomplete checks the parent command too. Denials return an empty choice list.
2. A cooldown checks the root command, guild and selected user, channel or guild scope. The duration is 0–86,400,000 ms. Zero disables the check. Missing scope IDs fail closed.
3. Observers contribute ordered notes. `client.subscribe(kind,key,handler)` returns a client-local integer. Keep that handle for `client.unsubscribe(id)`. Zero indicates failure. Legacy listeners stay installed. Configure subscriptions before connecting.
4. One handler produces the reply. Only an Ok result consumes a cooldown. This happens before the worker queues an HTTP response. Network failure cannot roll it back.
5. A checked handler can return an error code. `client.on_failure` maps structured failures into user-facing text. Use fixed messages. Never include raw diagnostics or tokens. Failure kinds are permission, guard, context, capacity, state_required, cooldown and handler.

For local testing reuse `let state = bdiscord.DispatchState.new()` and call `client.dispatch_at(mut state,event,now_ms)` with monotonic milliseconds. Each Gateway loop holds its own state across reconnects. A new run starts empty. At 4,096 active entries the default table rejects additional scopes until a slot expires. The original `dispatch` method has no retained clock state and refuses commands with a nonzero cooldown.

## Schedule a reminder

```blood
let due = std.sys.Clock.now() / 1_000_000 + 300_000
let reminder = bdiscord.Reminder {
    name:"meeting", channel:channel_id.clone(),
    text:"Team meetup in five minutes.", due_ms:due
}
let accepted = client.schedule.add(reminder)
```

Check `accepted` before connecting. The caller needs std.sys.Clock. Use `client.schedule.cancel("meeting")` to remove a configured reminder before launch. Schedules hold 32 entries. A positive repeat_ms must be at least 60,000. Shard zero checks due work after READY or RESUMED. Queue saturation keeps an occurrence pending. An accepted occurrence is best effort. Delivery can fail or expire. Missed intervals coalesce into one reminder. A fresh run copies the original schedule again, so do not rely on durable or exactly-once delivery.

## Plan a guild sync

For the original showcase, `--sync-plan` reads the remote commands and reports managed slash commands to create or update. `--sync-changes` reads again, upserts only the differences and exits. Both need DISCORD_BOT_TOKEN, DISCORD_APPLICATION_ID and DISCORD_GUILD_ID. The original `--sync` still upserts every managed command before listening. These modes are separate from the workshop.

The comparison ignores generated IDs and versions. It compares option order, nested definitions, constraints and permissions. Localizations and fields outside the builder schema are outside the comparison. Renamed or unrelated commands are never deleted. Writes are sequential. An error reports how many writes were confirmed. Re-run the plan after a partial failure.

## Optional live workshop

Use an isolated Discord application and guild. Supply credentials through the process environment. `--workshop-register` upserts the workshop command and exits. `--workshop` listens for workshop interactions independently of the original example. It can publish real notices. The bot needs access to the channel, Send Messages and Embed Links. Grant Manage Messages to the human moderator for this example. No administrator permission is needed.
Discord may hide `/notice` from members who lack Manage Messages, so a missing command in their
picker is expected; the application-level denial itself is covered by the offline dispatch tests.

The button uses a stable custom ID and responds after restart when the same module is mounted. It does not persist per-message state or validate the identity of an individual notice. Add source-message and actor checks to sensitive workflows.
