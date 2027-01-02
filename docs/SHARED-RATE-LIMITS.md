# Shared rate-limit foundation (v0.20.0-preview third batch)

This guide documents the optional shared rate-limit provider layer. It is derived exclusively
from the existing SDK rate-limit implementation (`rate_limits.blood`, `limits.blood`,
`ratelimit.blood`) and Discord's documented global/route rate-limit behavior. Existing
`RateLimits.Local` and `RateLimits.Shared` behavior and call sites are unchanged.

## Semantics preserved from the SDK

- **Category isolation:** `bot`, `interaction` (`/interactions/...`) and `webhook`
  (`/webhooks/...`) books remain separate; a bot-wide pause never blocks interaction callbacks
  and webhook edits never consume interaction capacity.
- **Sanitized keys and bounds:** existing bounded route/deadline caches, bucket/in-flight caps,
  route keys, bucket mappings and header facts are reused without storing path query strings,
  webhook secrets, tokens or payloads. Interaction callbacks share a sanitized route shape with
  `:id`/`:token` placeholders; webhook routes retain the webhook ID for per-webhook bucketing
  while replacing the token with `:token`.
- **Scope handling:** `X-RateLimit-Scope: global` pauses the whole book (like the global
  header/body flags), while `user` and `shared` 429s remain scoped to their observed
  bucket/resource; bot, interaction and webhook books remain isolated.
- **Global and route accounting:** the existing 50 requests/s global pacing window,
  route/bucket remaining/reset deadlines, 429/global handling and per-route probe behavior are
  preserved inside the provider.
- **Atomic reservations and reconciliation:** `reserve` atomically grants/waits/expires and
  records in-flight ID/epoch/window/deadline; `complete` never refunds and reconciles headers
  with epoch/remaining guards; `complete_ambiguous` releases in-flight only and never refunds;
  `cancel` is the only refund path and only for unsent requests; duplicate/unknown reservation
  operations are rejected without changing accounting.
- **Adoption:** `snapshot`/`adopt` merge state with the same `RateBook.absorb` rules (never
  shortening existing cooldowns).

## Optional provider contract

`RateLimitProvider` is an optional shareable service seam with:

- `reserve(method, path, now, deadline_ms) -> RateReservation`
- `complete(reservation, reply, now) -> bool`
- `complete_ambiguous(reservation, now) -> bool`
- `cancel(reservation, now) -> bool`
- `observe(method, path, reply, now) -> bool`
- `wait(method, path, now) -> u64`
- `global_waiting(path, now) -> bool`
- `snapshot() -> RateLimitState`, `adopt(state, now) -> bool`
- `diagnostics_json(now) -> str`

`RateLimitProvider.Memory(store)` is a deterministic bounded in-memory reference provider
built on `SharedRateLimitStore` handles. `RateLimits.Provider` is an optional `RateLimits`
layer forwarding all calls to the provider, so existing call sites and `rate_limit_acquire`
work unchanged when a provider is supplied.

## Concurrency, retries and provider failures

- Provider operations are mutex-atomic across handles sharing the same reference store;
  concurrent tasks competing for a route/bucket or global budget receive deterministic grants,
  waits or expiry. No lock is held during caller HTTP or sleeps.
- `shared_rate_limit_acquire(method, path, deadline_ms, max_attempts)` sleeps outside locks,
  bounds attempts to `1..=100`, clamps each sleep to `60_000 ms`, stops on grant, zero wait,
  expiry, deadline or provider failure, and never retries a sent request. Sleeps happen only
  between permitted attempts: after the final attempt returns an unsuccessful wait the helper
  returns immediately without sleeping, so `max_attempts=1` performs one attempt and no sleep.
- Provider unavailability **fails closed**: `reserve` returns `provider_failed=true` and
  `expired=true` with no capacity mutation and no HTTP may be sent. `complete`,
  `complete_ambiguous`, `cancel`, `observe` and `adopt` return false without mutating state
  (capacity remains conservatively consumed for an already-sent request). `wait` returns a
  bounded `1_000 ms` retry hint; read-only `snapshot`/diagnostics remain available.
- `RateReservation` adds the additive `provider_failed` flag; existing local reservations
  default it to false.

## Reference provider diagnostics

`diagnostics_json` reports provider kind (`shared_rate_limit_memory`), fault label, operation
counters (`reserved`, `denied`, `completed`, `ambiguous`, `cancelled`, `observed`, `adopted`,
`failed`, `conflicts`) and per-category state counts/global-wait flags. It never emits route
keys, bucket hashes, tokens or payloads.

## Simulations

`shared_rate_limits_tests.blood` covers route/category/global accounting, complete/ambiguous/
cancel reconciliation and duplicate rejection, atomic concurrent reservations, provider fault
fail-closed behavior, bounded retry/deadline/attempt behavior and deterministic attempt-count/
sleep-count assertions (including no sleep after the final permitted attempt).

## Limits

- `SharedRateLimitStore` and `RateLimitProvider.Memory` coordinate tasks within one process
  only (deterministic simulation of multiple logical workers). Core does not claim production
  cross-process rate limiting without a real verified external provider package implementing
  `RateLimitProvider` over shared storage.
- `X-RateLimit-Scope` (`user`/`global`/`shared`) is acted on by the existing `RateBook`
  semantics: `global` pauses the book, `user`/`shared` pause the observed bucket/resource, and
  per-webhook-ID bucket keys isolate webhook resources without retaining tokens. The shared
  provider preserves the same `RateBook` semantics in its single-process reference store.
- No mandatory Redis, database, network service or native dependency is added; no live Discord
  operation or credential access is used by the tests.
