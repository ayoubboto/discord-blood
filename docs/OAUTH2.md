# OAuth2 framework

> **Status:** included in the published `v0.21.0-preview` and `v0.20.0-preview` pre-releases (introduced in `v0.19.0-preview`). Requires **Blood 0.0.30**.
> No live Discord authentication, token exchange, revocation or OAuth2 provider operation was
> performed for this work. Offline fixtures use Blood's deterministic `http.Client.Stub` and
> `std.sys.Random.Fixed` providers.

Discord Blood now provides an OAuth2 client framework for Discord's documented OAuth2 endpoints.
It is deliberately separate from bot-token clients: `OAuth2Client` holds application credentials
and performs form-encoded token requests, while `Rest.new_bearer` / `OAuth2Token.rest()` construct
bearer REST clients from user or application tokens. No bot token is read or sent by this module.

## Public API overview

- **Scopes:** `OAuth2Scope` covers all documented Discord OAuth2 scopes with
  `OAuth2Scope.as_str()` and `OAuth2Scope.parse()`. `oauth2_scope_string`, `oauth2_parse_scopes`
  and `oauth2_validate_scope_text` validate typed scope lists, reject duplicates/unknown scopes
  and preserve whitespace-normalized token responses.
- **PKCE:** `OAuth2Pkce.generate()` uses `std.sys.Random` for a 32-byte verifier encoded as 43
  base64url characters and `std.crypto.sha256` + base64url-no-padding for the S256 challenge.
  `OAuth2Pkce.from_verifier` validates the RFC 7636 verifier alphabet/length; `Show` redacts the
  verifier. `oauth2_pkce_challenge` verifies the challenge derivation without custom crypto.
- **State:** `oauth2_generate_state()` uses the same established random provider for fresh
  base64url state values.
- **Client:** `OAuth2Client.new(client_id, client_secret, redirect_uri)` for confidential clients
  and `OAuth2Client.new_public(client_id, redirect_uri)` for public PKCE clients. `Show` redacts
  `client_secret`. Optional builders set default scopes and endpoints.
- **Authorization URL:** `OAuth2Client.authorization_url(OAuth2AuthorizeOptions)` builds
  `https://discord.com/oauth2/authorize` with typed scopes, encoded redirect URI, state, prompt,
  integration type, guild/disable-select, permissions and optional S256 PKCE challenge. Public
  clients **must** include PKCE in authorization URLs; confidential clients retain the no-PKCE
  authorization-code flow and may also use PKCE. `role_connections.write` is rejected with PKCE
  and for public clients (it requires a confidential client without PKCE);
  `applications.commands.update` (client credentials only), invalid prompts/integration types, bad
  guild ids and malformed challenges are also rejected before producing a URL.
- **Callback validation:** `OAuth2Callback.parse_query(query)`,
  `OAuth2Callback.validate(callback, expected_state)` and the one-step
  `oauth2_validate_callback_query(query, expected_state)` parse redirect query strings (optional
  leading `?`), reject duplicate/malformed/conflicting parameters and missing code-or-error,
  compare state against the pending session value, require issuer exactly `https://discord.com`,
  and map authorization errors (`access_denied` etc.) into bounded redacted `OAuth2Error`s.
  `OAuth2Callback` `Show` redacts code/state and error descriptions; callers must still store and
  compare the pending state value from the session. Unknown query parameters are ignored for
  forward compatibility.
- **Token exchange:** `OAuth2Client.exchange_code(code, redirect_uri, code_verifier)` uses
  HTTP Basic authentication for confidential clients and `client_id` form authentication for public
  clients. Public clients require a valid PKCE verifier.
- **Refresh:** `OAuth2Client.refresh_token(token)` and `refresh_token_text(refresh_token)` send
  the refresh-token grant; confidential clients authenticate with Basic, public clients send
  `client_id`. The previous refresh token is preserved if Discord omits a replacement.
- **Client credentials:** `OAuth2Client.client_credentials(scopes)` requires a confidential client
  and sends the typed scope list in the form body.
- **Revocation:** `OAuth2Client.revoke_token(token, hint)` posts to
  `https://discord.com/api/oauth2/token/revoke` with optional `access_token` / `refresh_token`
  hint. Revoking either token invalidates the authorization at Discord.
- **Token/expiry:** `OAuth2Token` stores the token type, scope, `expires_in`, `obtained_at_ms`
  and saturating `expires_at_ms`; `is_expired(token, now_ms)` and
  `needs_refresh(token, now_ms, skew_ms)` handle expiration with overflow-safe arithmetic.
  `access_token()`, `refresh_token()` (optional) and `rest()` provide access without exposing
  secrets through `Show`; `Show` prints `<redacted>` placeholders. `OAuth2Token.parse_response`
  validates token responses offline.
- **Structured errors:** `OAuth2Error` carries `kind`, HTTP `status`, Discord numeric `code`,
  OAuth2 `error`/`message`, and `retry_ms` for 429 replies. It never stores tokens, client secrets
  or raw response bodies; `Show` applies bounded sanitize/redact/truncate helpers (redaction occurs
  **before** truncation so a credential near a size boundary is never left partially visible).
  Interpreters include `is_validation`, `is_auth`, `is_transport` and `is_rate_limit`.
- **Local scope/request guard:** `OAuth2Token.require_scopes(required)` checks the token's granted
  scopes locally and fails with `kind = "oauth2"`, `error = "insufficient_scope"` when a scope is
  missing. `OAuth2Token.check_request(required, now_ms, skew_ms)` additionally rejects expired or
  refresh-due tokens; `rest_for_scopes(...)` builds a bearer `Rest` client only after that guard
  passes, and `request_scoped(token, required, method, path, body, now_ms, skew_ms)` performs one
  REST request after enforcing expiry/refresh/scope locally (no HTTP on failure). Additive
  `request_scoped_checked(...)` has the same local guard but returns structured redacted
  `OAuth2Error` values for non-2xx HTTP replies, preserving HTTP status, Discord code, OAuth error
  code, safe message and retry delay; transport failures stay sanitized `transport` errors, and
  neither helper retains tokens or raw response bodies. `oauth2_error_from_rest_reply(reply)`
  exposes the same reply-to-error conversion directly. Callers supply the scopes required by each
  request; these helpers never mix in bot-token clients.
- **Refresh scope sufficiency and scheduling:** `OAuth2Client.refresh_token_for_scopes(client,
  token, required)` refreshes and fails closed with `insufficient_scope` if the new token lacks
  any required scope; when Discord omits `scope` in a refresh response, `refresh_token(token)`
  preserves the previous validated scope. `OAuth2Token.refresh_due_at_ms(skew_ms)`,
  `refresh_due(now_ms, skew_ms)` and `refresh_delay_ms(now_ms, skew_ms)` compute refresh
  scheduling for tokens that have both an expiry and a refresh token.
- **Bounded token store/lifecycle over `StateBackend`:** `oauth2_token_store_key(session)`
  validates a short ASCII session key and adds the `oauth2:token:` prefix (keys and values are
  bounded, including `OAUTH2_TOKEN_STORE_MAX_BYTES`); `oauth2_token_store_save`,
  `oauth2_token_store_load` and `oauth2_token_store_remove` persist versioned records with
  redacted errors and `Show`. `oauth2_token_lifecycle_ensure(session, client, required, now_ms,
  skew_ms, ttl_ms)` loads a stored token, refreshes when due while checking required scopes,
  persists only a successful refresh, and otherwise enforces the local request guard. Unversioned
  legacy Discord token-response JSON is readable for safe migration anchored at `now_ms` without
  being overwritten; saving explicitly upgrades it to the versioned format, and unsupported
  versions or corrupt records fail closed without overwriting data or echoing stored values.
- **Current authorization/application endpoints:** `Rest.oauth2_authorization()` calls
  `GET /oauth2/@me` with a Bearer client (`Rest.new_bearer` / `OAuth2Token.rest()`), returning
  typed `OAuth2Authorization` (`application_id`, `application_name`, `application_icon`,
  `application_description`, `scopes`, `expires`, optional `user`, `has_scope`) and
  `OAuth2Token.authorization()` is a convenience wrapper; bot-token clients are rejected locally.
  `Rest.oauth2_application()` calls `GET /oauth2/applications/@me` with a bot-token `Rest` client
  and returns the existing `Application` model; bearer clients are rejected locally. Both have
  deterministic offline tests; no live Discord request was performed. Application Identity
  Profile and Lobby Social SDK resources remain deferred/out of scope for v1.0 bot SDK.

## Complete offline authorization-code example

```blood
namespace my_app;

pub fn main() -> u8 {
    provide { std.sys.Host } {
        let .Ok(pkce) = bdiscord.OAuth2Pkce.generate() else { return 1u8 }
        let .Ok(state) = bdiscord.oauth2_generate_state() else { return 1u8 }
        let .Ok(client) = bdiscord.OAuth2Client.new_public(
            "332269999912132097",
            "https://example.com/callback",
        ) else { return 1u8 }
        let options = bdiscord.OAuth2AuthorizeOptions.new()
            .with_scopes([bdiscord.OAuth2Scope.Identify, bdiscord.OAuth2Scope.GuildsJoin])
            .with_state(state)
            .with_prompt("consent")
            .with_pkce(pkce)
        let .Ok(url) = client.authorization_url(options) else { return 1u8 }
        std.sys.Stdio.write_out_or_broken_pipe("${url}\n") ?? false
        // Store pkce.verifier() and state in the user's pending session, then on redirect:
        // let .Ok(token) = client.exchange_code(code, redirect_uri, verifier) else { return 1u8 };
        // let api = token.rest(); // Rest.new_bearer(token.access_token())
        0u8
    }
}
```

See `examples/oauth2-tour` for a deterministic offline example using the RFC 7636 test vector.

## Security and integration notes

- Validate the authorization callback `state` against the pending session value before exchanging
  the code, and verify Discord's `iss=https://discord.com` when supporting multiple OAuth providers.
- `role_connections.write` cannot be requested with PKCE (Discord rule) or the implicit grant;
  use a confidential authorization-code flow without PKCE for linked-role updates.
- Token and revocation endpoints accept only `application/x-www-form-urlencoded`; this module
  always sends form-encoded bodies and rejects invalid JSON/scope/token fields safely.
- `applications.commands.update` is a client-credentials-only scope and is rejected by the
  authorization URL builder.
- No OAuth2 authorization-code exchange, client credentials, refresh or revocation request is
  retried automatically; inspect `OAuth2Error.retry_ms` for 429 handling. Callers choose and secure
  the `StateBackend` (Memory/File/Journal/custom) and remain responsible for its access controls:
  stored token records contain the bearer tokens needed to use them and are never logged or shown
  by these helpers. Refresh scheduling can use the `refresh_due*` helpers or
  `oauth2_token_lifecycle_ensure`; tokens without a refresh token are never scheduled for refresh.
- OAuth2 user tokens integrate with existing bearer REST helpers such as
  `Rest.new_bearer`, role connection endpoints and pagination helpers; bot tokens remain on
  `Rest.new` and are never mixed into `OAuth2Client`.

## Verification

`apps/bdiscord/oauth2_tests.blood` adds deterministic offline tests for typed scope parsing and
validation, RFC 7636 PKCE vector and random provider, client validation/redaction, authorization URL
validation/encoding (public-client PKCE required, role-connection public/PKCE incompatibilities,
confidential-client compatibility), callback parsing/state/issuer/authorization-error/redaction
helper cases, `/oauth2/@me` and `/oauth2/applications/@me` endpoints with bot/bearer separation,
redaction-before-truncation boundary hardening, confidential and public code exchange, token
refresh with refresh-token fallback, client-credentials scope serialization, revocation/error
redaction, token response validation, expiry/refresh boundaries and bearer REST separation.

`apps/bdiscord/oauth2_lifecycle_v022_tests.blood` adds focused v0.22 offline regressions for local
per-request expiry/refresh/scope enforcement (including no-HTTP failures), bounded versioned
`StateBackend` save/load/remove and TTL behavior, read-only legacy token migration, fail-closed
unsupported-version/corrupt records without overwriting, refresh scope sufficiency with
scope-preservation on omitted scope, refresh scheduling and lifecycle refresh store atomicity.
