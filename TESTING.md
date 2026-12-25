# Testing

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
