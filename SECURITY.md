# Security

- The bot token comes from `DISCORD_BOT_TOKEN` only; it is never written to a file, logged or
  placed in a payload.
- Interaction tokens are never logged; error strings never include request headers.
- Permission checks fail closed: a missing or malformed `member.permissions` reads as 0.
  Administrator (`1 << 3`) implies every permission.
- `/purge`, `/role` and `/channel` require Manage Messages, Manage Roles and Manage Channels at
  runtime and at registration (`default_member_permissions`).
- Replies and messages carry `allowed_mentions: {"parse": []}`.
- Duplicate interactions are ignored (bounded, time-limited record); a deferred command whose
  acknowledgement is rejected is never executed.
- Message content is not logged by default (`BDISCORD_LOG_CONTENT=1` enables it) and logged text
  is stripped of control characters.
- **TLS is unaudited**: Blood's `pkg/tls` is pre-alpha. Use an isolated test application and a
  private guild; do not use production credentials or administrator grants.
