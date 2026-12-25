# Write a bot with Discord Blood

The public API is the set of Blood functions and types another app imports from bdiscord. Everything runs in your process. The bot token stays in the host environment. There is no hosted service or public HTTP endpoint.

## First run

Open the directory containing workspace.blood. Install Blood 0.0.22 and a compatible native linker. Start with apps/hello/package.blood for the dependency declaration and apps/hello/main.blood for the providers required by Client.start. Build the example using the README commands. Run the offline demo before using credentials.

## Add a typed command

Inside apps/hello/main.blood, add this file-level handler.

```blood
priv fn ticket(e: bdiscord.Event) -> bdiscord.Reply {
    bdiscord.ephemeral("Ticket ${e.option("number")}")
}
```

Inside bot(), before its final client expression, add the registration.

```blood
let ticket_spec = bdiscord.SlashBuilder.new("ticket","Look up a ticket number")
ticket_spec.integer_option("number","Ticket number",true,1,9999)
if client.slash(ticket_spec,ticket).is_err() { return bdiscord.Client {} }
```

This example echoes a number privately. It does not connect to a ticket database. Rebuild and use the example's explicit registration mode in a private guild. The same specification supplies the schema and the permission checked during dispatch. Put required options first. Option values arrive as strings, including booleans. Validate inputs again before taking actions.

## Replies and observers

Use one responding route per key. The first matching responder wins. Multiple Client.listen observers can inspect the same event in registration order. Each takes one Event and returns a string. Nonempty strings append to Event.notes in order, so the next listener and the responder can use them. The Verify example labels the context as server or private. They run synchronously, cannot reply, and must stay fast. A denied route returns a private error before observers run. Unmatched events can still reach observers. These callbacks are pure Blood functions with no network provider.

Event.actor() identifies the person interacting. Event.selected_user() accepts exactly one valid snowflake for a select event. Event.guild_ref(), Event.channel_ref() and Event.message_ref() return typed refs (GuildRef, ChannelRef, MessageRef) or None for a missing or malformed snowflake. Use it only for a known user-select route. The helper does not fetch a Discord member or verify guild membership. Verify is a private acknowledgement demo and grants no role.

## Boundaries

Reuse a Rest instance for repeated cached GETs and supply a consistent millisecond clock. Writes clear the local cache. No cross-process sharing or Gateway synchronization is provided. Avoid caching sensitive data. See API.md for the method list and MIGRATION.md for changed signatures.

This preview has no hosted API, full object model, or guarantee of feature parity with discord.js or discord.py. The offline tests use stubs. Run live checks in an isolated guild before deployment.
