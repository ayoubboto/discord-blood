# Role connections and linked-role metadata

> **Status:** included in the `v0.21.0-preview` release candidate and published `v0.20.0-preview` (introduced in `v0.19.0-preview`). Requires **Blood 0.0.30**.
> No live OAuth2 or Discord operation was performed for this work.

Discord linked roles use two related APIs:

1. **Application role connection metadata** (`GET/PUT /applications/{application.id}/role-connections/metadata`)
   defines up to five metadata fields (key, name, description, comparison type and localizations).
2. **Current user application role connection** (`GET/PUT/DELETE /users/@me/applications/{application.id}/role-connection`)
   stores one user's platform name, username and metadata values using an OAuth2 user token with
   the `role_connections.write` scope.

The SDK keeps bot-token clients unchanged. Create a dedicated bearer client for user-token
operations with `Rest.new_bearer(token)`, and never log or commit OAuth2 tokens.

## Register metadata (bot or bearer client)

```blood
let api = bdiscord.Rest.new(bot_token)

let level = bdiscord.RoleConnectionMetadata.new(
    bdiscord.ROLE_CONNECTION_METADATA_INTEGER_GREATER_THAN_OR_EQUAL,
    "level",
    "Profile level",
    "The level shown on the linked platform profile",
)
let localized = level.localize_name("fr", "Niveau du profil")

let .Ok(updated) = api.update_application_role_connection_metadata(application_id, [localized]) else {
    // Handle validation or HTTP ApiError.
    return
}

let .Ok(records) = api.application_role_connection_metadata(application_id) else { return }
for record in records.view_of() {
    std.sys.Stdio.write_out("${record.key}: ${bdiscord.role_connection_metadata_type_name(record.kind)}\n") ?? ()
}
```

Validation is local and fail-closed before HTTP:

- metadata `type` is `1..=8` (constants and `role_connection_metadata_type_name` are provided);
- keys are 1–50 characters of `a-z`, `0-9` or `_`;
- names are 1–100 characters and descriptions 1–200 characters;
- localizations use Discord locales, non-empty text within the field length and no duplicate
  locales;
- at most 5 records are accepted and duplicate keys across records are rejected.

`RoleConnectionMetadata.parse` uses the same validation, so malformed remote metadata becomes an
`ApiError` with `kind = "parse"` rather than a partially trusted model.

## Read, update or delete a user's connection (OAuth bearer only)

```blood
let oauth = bdiscord.Rest.new_bearer(user_access_token) // scope: role_connections.write

let .Ok(current) = oauth.current_user_role_connection(application_id) else { return }
if current.metadata_value("level") is .Some(value) {
    std.sys.Stdio.write_out("level=${value}\n") ?? ()
}

let edit = bdiscord.ApplicationRoleConnectionEdit {
    platform_name: .Some("My Platform"),
    platform_username: .Some("ada"),
    metadata: .Some([("level", "7"), ("verified", "1")]),
}
let .Ok(updated) = oauth.update_current_user_role_connection(application_id, edit) else { return }
let .Ok(deleted) = oauth.delete_current_user_role_connection(application_id) else { return }
```

- All three user endpoints require `api.is_bearer()`; bot-token `Rest` clients return a local
  `validation` `ApiError` without making an HTTP request.
- `ApplicationRoleConnectionEdit.build` sends empty platform strings as JSON `null` and
  `metadata: Some([])` as `{}`. At least one field is required; platform names are limited to 50
  characters, usernames to 100, metadata entries to 64 with 1–50 character keys and values up to
  100 characters, with duplicate keys rejected.
- `ApplicationRoleConnection.metadata_value(key)` reads a decoded metadata entry safely.
- `OAUTH_SCOPE_ROLE_CONNECTIONS_WRITE` exposes the `"role_connections.write"` scope string.

The published v0.19.0-preview release also adds a separate `OAuth2Client` framework for authorization-code/PKCE,
refresh, client credentials and revocation, with `OAuth2Token.rest()` producing the Bearer client
used by these endpoints. Public clients must use PKCE and cannot request
`role_connections.write`; authorization callback parsing/validation is available through
`OAuth2Callback.parse_query`/`.validate` and `oauth2_validate_callback_query`. The framework does
not perform local per-request scope verification, and no live OAuth2 or Discord operation was
performed in the test suite; keep token storage and scope choices in application code. See
[ENDPOINT-COVERAGE.md](ENDPOINT-COVERAGE.md) and [API.md](API.md) for the full endpoint list.
