# Management tour

An offline Blood example for the 0.11.0 management, moderation, event, collector and attachment APIs. It builds payloads and parses fixtures without a token, network request or Discord connection.

This is a workspace member on the v0.19.0-preview release candidate (unpublished) / current published v0.18.0-preview tree on **Blood 0.0.30** and uses a local workspace `.Path` dependency with workspace root grants. It does not target the published `v0.16.0-preview` tag (Blood 0.0.26). Run it from the workspace root:

```sh
blood run examples/management-tour
blood build --dev examples/management-tour -o management-tour
./management-tour
```

The example prints permission calculations, an audit-log summary, a scheduled-event payload, a reaction-collector result, a multipart upload size, and parsed invite/emoji/sticker fixtures. It does not call Discord and does not perform destructive operations.

For an independent project, copy `package.blood` and `main.blood`, replace the `.Path` dependency with the `v0.19.0-preview` `.Git` source once published (or the current published `v0.18.0-preview` source or a local snapshot of the same tree) and add the `source:` root grants from [docs/INSTALL.md](../../docs/INSTALL.md); do not use the published `v0.16.0-preview` tag with Blood 0.0.30.
