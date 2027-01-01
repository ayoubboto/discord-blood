# Developer-experience tour

Offline tour of the SDK additions: config validation, typed commands, middleware, bounded state, component routing with owner/permission checks, declarative scheduled tasks, structured logging redaction (including the 0.15 credential keys), application-permission checks and diagnostics.

This is a small SDK example, not a functional bot. It uses no token, network request or Discord connection. It is a workspace member on the v0.19.0-preview release candidate (unpublished) / current published v0.18.0-preview tree on **Blood 0.0.30** and uses a local workspace `.Path` dependency with workspace root grants. It does not target the published `v0.16.0-preview` tag (Blood 0.0.26).

Run or build it from the workspace root with Blood 0.0.30:

```sh
blood run examples/dx-tour
blood build --dev examples/dx-tour -o dx-tour
./dx-tour
```

The program prints the dispatched command reply, application-permission check, component reply, redacted log JSON, client description and diagnostics JSON, then exits 0.

To use it as an independent-project template, copy `package.blood` and `main.blood` into the project, replace the `.Path` dependency with the `v0.19.0-preview` `.Git` source once published (or the current published `v0.18.0-preview` source or a local snapshot of the same tree) and add the root `Grant` entries (`source:`) shown in [docs/INSTALL.md](../../docs/INSTALL.md). Do not point an independent Blood 0.0.29 project at `v0.16.0-preview`.
