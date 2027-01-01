# OAuth2 offline tour

This Blood 0.0.30 example builds a deterministic Discord OAuth2 authorization URL with the
RFC 7636 PKCE test vector. It requires no credentials, network connection or Discord operation.

```sh
blood check examples/oauth2-tour
blood lint examples/oauth2-tour
blood run examples/oauth2-tour
```

Output includes the authorization URL, PKCE challenge/method (`S256`) and typed scope string.

For real applications, generate fresh values per authorization request with
`OAuth2Pkce.generate()` and `oauth2_generate_state()`, keep the verifier secret until the code
exchange, and store tokens with `OAuth2Token`'s redacted `Show` representation or your own secure
storage. See [docs/OAUTH2.md](../../docs/OAUTH2.md) for authorization-code, PKCE, client
credentials, refresh, revocation, expiry and role-connection scope rules.

From the repository workspace:

```sh
blood check examples/oauth2-tour
blood lint examples/oauth2-tour
blood build --dev examples/oauth2-tour -o oauth2-tour
```
