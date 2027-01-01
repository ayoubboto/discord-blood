# Feature tour

Offline tour of the 0.10.0 additions: context menu dispatch, modern modal controls, extended select/button rows, advanced Components V2, polls, webhook URL parsing, thread parsing and slash metadata/localization.

This is a workspace member on the v0.19.0-preview release candidate (unpublished) / current published v0.18.0-preview tree on **Blood 0.0.30** and uses a local workspace `.Path` dependency with workspace root grants. It does not target the published `v0.16.0-preview` tag (Blood 0.0.26). Run it from the workspace root:

```sh
blood run examples/feature-tour
blood build --dev examples/feature-tour -o feature-tour
./feature-tour
```

The program prints one line per feature and exits 0. It makes no network request and needs no Discord token.

For an independent project, copy `package.blood` and `main.blood`, replace the `.Path` dependency with the `v0.19.0-preview` `.Git` source once published (or the current published `v0.18.0-preview` source or a local snapshot of the same tree) and add the `source:` root grants from [docs/INSTALL.md](../../docs/INSTALL.md); do not use the published `v0.16.0-preview` tag with Blood 0.0.30.
