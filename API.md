# API reference (0.4.0)

See [Public API quickstart](PUBLIC-API.md) for the typed command example.

- `Client.slash(spec, handler) -> Result<(),str>` accepts a SlashBuilder and binds its responder.
- `Client.listen(kind, key, observer)` runs matching synchronous observers before a permitted responder. The observer returns a string to append to Event.notes, or an empty string to skip.
- `Event.actor()` and `Event.selected_user()` return `Option<UserRef>`. Read the snowflake through `.id`. Use the second helper only for single user selectors.
- `Event.guild_ref()`, `Event.channel_ref()`, `Event.message_ref()` return `Option<GuildRef>`, `Option<ChannelRef>`, `Option<MessageRef>`; invalid or missing ids give `.None`.
- `SlashBuilder` enforces required-before-optional option order; `.build()` returns an error otherwise.
- `SlashBuilder.integer_option(name, description, required, low, high)` uses inclusive nonnegative bounds. Boolean and attachment options are also available.

## Client (`client.blood`)
- `Client {}` — `intents`, `prefix` ("!"), `routes`, `builtins`
- `Client.command(name, description, handler)`, `Client.on_command(name, description, argument, permission, handler)`
- `Client.on(kind, key, handler)` — kinds: `button`, `select`, `modal`, `slash`, `prefix`
- `Client.dispatch(Event) -> Option<Reply>`, `Client.commands() -> Result<str, str>`
- `reply(text)`, `ephemeral(text)`, `announce(channel, text)`, `Event.option(key)`

## Builders (`builders.blood`)
- `EmbedBuilder.new()` → `.title`, `.description`, `.color`, `.footer`, `.image`, `.thumbnail`, `.field(name, value, inline)`, `.build()`, `.reply()`
- `RowBuilder.new()` → `.button(id, label, style)`, `.link(label, url)`, `.select(id, placeholder, labels)`, `.user_select(id, placeholder)`, `.build()`, `.reply()`
- `ModalBuilder.new(id, title)` → `.input(id, label, style 1|2, required, max_length)`, `.build()`, `.reply()` (kind 9)
- `PanelBuilder.new()` → `.accent(rgb)`, `.text(s)`, `.separator(divider, spacing 1|2)`, `.section(text, button_id, button_label)`, `.gallery(urls)`, `.build()` (flag 32768), `.reply()`
- `SlashBuilder.new(name, description)` → `.permission(bit)`, `.text_option(name, description, required, max_length)`, `.build()`

## REST (`api.blood`, `discord.blood`)
- `Rest.new(token)`, `.request(method, path, body)`, `.send(channel, Card)`, `.edit(channel, id, text)`, `.delete_message(channel, id)`, `.react(channel, id, emoji)`, `.get_cached(path, now_ms), .clear_cache()`
- `Client.register(mut api, app_id, guild_id)`, `Client.start(seconds, register)`
- `rest_call(RestRequest)` (429 retry, bounded), `rest_call_nowait`, `rate_limit_of`, `retry_after_ms`, `seconds_to_ms`, `backoff_ms`, `jitter_offset`

## Cache (`cache.blood`)
- `Cache.new(cap, ttl_ms)`, `Cache.get(c, key, now_ms)`, `Cache.put(mut c, key, value, now_ms)`

## Permissions (`permissions.blood`)
- `PERM_ADMINISTRATOR`, `PERM_MANAGE_CHANNELS`, `PERM_MANAGE_MESSAGES`, `PERM_MANAGE_ROLES`
- `has_permission(bits, bit)`, `member_permissions(d)`, `valid_id(id)`, `required_permission(name)`, `command_allowed(name, bits)`
