# Bounded typed pagination

> **Status:** included in the `v0.21.0-preview` release candidate and published `v0.20.0-preview` (introduced in `v0.19.0-preview`). Requires **Blood 0.0.30**.
> No authenticated Discord requests were made for this work; all checks use deterministic HTTP stubs.

Discord Blood keeps the existing single-page helpers (`Channel.history`, `Page.next_before`,
`CursorPage.next`, `MessagePage.next`, `Rest.messages_page`, `Guild.members_page`,
`Rest.audit_log_page`, `Rest.channel_pins_page`, and the other `*_page` helpers) unchanged. On top
of them, `apps/bdiscord/pagination_collect.blood` adds reusable bounded collectors so callers do not
write unbounded cursor loops by hand.

## Core types

- **`PaginationLimits`** (`max_items`, `max_pages`) with defaults **1,000 items / 10 pages** and
  hard caps **10,000 items / 1,000 pages**. `PaginationLimits.validate()` rejects zero values and
  values above the caps before any request. Limits are `Copy` values.
- **`PageCollector<T>`**: caller-driven reusable accumulator for any page type. It checks duplicate
  item keys across pages, rejects non-progressing cursors (`stalled_cursor`), enforces item/page
  limits, and supports an optional item stop predicate. Direct `PageCollector.new(limits)` and
  `add_page` paths validate the same documented limits as endpoint wrappers: zero/over-cap
  `max_items`/`max_pages` (hard caps 10,000 items / 1,000 pages) fail closed with `validation`
  instead of bypassing bounds.
- **`CollectedPage<T>`**: returned result with `items`, `pages`, `next_cursor`, `has_more`,
  `truncated` and `stop_reason`, plus `is_empty()` and `has_continuation()`.
  `stop_reason` is `"exhausted"`, `"max_items"`, `"max_pages"` or `"predicate"`.
- **`CollectedAuditLog`** and **`CollectedThreadsPage`** preserve audit-log related objects and
  archived-thread members while merging and deduplicating them across pages.

## Endpoint collectors

All wrappers validate limits first and then loop through the existing page helpers:

| Helper | Result |
| --- | --- |
| `Rest.collect_messages(channel, limit, before, after, limits, stop_when)` | `CollectedPage<Message>` |
| `Guild.collect_members(api, limit, after, limits, stop_when)` | `CollectedPage<Member>` |
| `Guild.collect_bans(api, limit, before, limits, stop_when)` | `CollectedPage<Ban>` |
| `Rest.collect_reaction_users(target, after, limit, limits, stop_when)` | `CollectedPage<User>` |
| `Rest.collect_poll_voters(channel, message, answer_id, after, limit, limits, stop_when)` | `CollectedPage<User>` |
| `ScheduledEvent.collect_users(api, limit, with_member, before, after, limits, stop_when)` | `CollectedPage<ScheduledEventUser>` |
| `Thread.collect_members(api, limit, after, limits, stop_when)` | `CollectedPage<ThreadMember>` |
| `Rest.collect_current_user_guilds(options, limits, stop_when)` | `CollectedPage<PartialGuild>` |
| `Rest.collect_entitlements(app, options, limits, stop_when)` | `CollectedPage<Entitlement>` |
| `Rest.collect_sku_subscriptions(sku, options, limits, stop_when)` | `CollectedPage<Subscription>` |
| `Rest.collect_audit_log(guild, options, limits, stop_when)` | `CollectedAuditLog` |
| `Channel.collect_archived_threads(api, kind, before, limit, limits, stop_when)` | `CollectedThreadsPage` |
| `Channel.collect_joined_private_archived_threads(api, before, limit, limits, stop_when)` | `CollectedThreadsPage` |
| `Rest.collect_channel_pins(channel, before, limit, limits, stop_when)` | `CollectedPage<MessagePin>` |

Each `stop_when` is an optional predicate `fn(T) -> bool`. When it matches, the matching item is
kept, the collector stops before requesting another page, and `next_cursor` is derived from the
matching item when more items remain. For truncated pages (`max_items` or `max_pages`) the same
safe continuation cursor is returned when possible.

## Usage

```blood
let limits = bdiscord.PaginationLimits.new(500u64, 5u64)
let .Ok(result) = api.collect_messages("123", 100u64, "", "", limits, .None) else {
    return 1u8
}
for m in result.items.view_of() {
    // process bounded batch
}
if result.has_continuation() {
    // resume later from result.next_cursor with the same direction
}
```

`collect_messages` walks older messages with `before` when `after` is empty (including the initial
newest page); passing an initial `after` switches to ascending newer pages. For endpoint wrappers
that accept options structs (`collect_current_user_guilds`, `collect_entitlements`,
`collect_sku_subscriptions`, `collect_audit_log`), the existing options `limit` remains the page
size, filters are preserved on every request, and `before`/`after` select the starting direction.

## Safety rules

- Limits are always bounded; invalid limits fail with `ApiError.kind == "validation"` before any
  network request.
- Empty pages with `has_more == true` and repeated cursors fail with `stalled_cursor`.
- Duplicate item keys within or across pages fail with `duplicate_item`; malformed page/items
  remain rejected by the existing page parsers.
- Request count is bounded by `min(max_pages, ceil(max_items / page_size) + 1)` in normal progress.
- Archived-thread member merging deduplicates by `(thread id, user id)` together, preserving the
  same user's memberships across different threads while removing exact duplicate memberships.
  Joined-private archived-thread collection uses the same rule.
- **Timestamp cursor limitation:** Discord's archived-thread and channel-pin endpoints use ISO8601
  timestamp cursors. If multiple items share the exact same timestamp at a page boundary, a
  timestamp cursor cannot disambiguate an ordering tie. The SDK fails closed with `stalled_cursor`
  when a returned page does not strictly progress from the requested timestamp (or repeats the
  same next timestamp) rather than looping or silently skipping ties; use snowflake-cursor
  endpoints where available or accept that exact timestamp ties cannot be fully paginated through
  these documented endpoints. Collectors propagate this error from the page helpers.
- Collectors never perform authenticated live operations in tests; stubs cover pagination,
  truncation, continuation, predicates, direct hard-limit validation, identical-timestamp
  stall handling, audit-log merging and archived-thread member dedupe.
