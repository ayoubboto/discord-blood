# Testing

All tests are offline and deterministic: payloads, JSON, permissions, purge planning, builders,
cache and dispatch. HTTP-level tests use Blood's HTTP stub; nothing contacts Discord.

```sh
blood test --engine native apps/bdiscord apps/hello
```

Result on Windows x86-64, Blood 0.0.22: **42 passed, 0 failed, 0 skipped, 0 refused**.

- `bdiscord_tests.blood` — payloads, JSON helpers, rate limits, permissions, purge, gateway
  decisions, slash commands.
- `client_tests.blood` — dispatch, events, registration metadata, prefix parsing.
- `builders_tests.blood` — embed/row/modal/panel/slash builders and the cache.
- `apps/hello/main.blood` — the example's modal dispatch.

Tests that touch workers/channels need the native engine (`--engine native`).
