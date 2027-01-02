# Minimal Discord Blood bot

This folder is a **Blood 0.0.30** template for an independent Blood project. It is a
workspace member on the published `v0.21.0-preview` release tree (previous published `v0.20.0-preview`, `v0.19.0-preview` and `v0.18.0-preview` remain on Blood 0.0.30), so its `package.blood` uses a local `.Path`
dependency and relies on `workspace.blood` grants; that workspace shape is why it can be checked
in this repository. The earlier published `v0.17.0-preview` release remains on Blood 0.0.29, and
the earlier `v0.16.0-preview` release remains on Blood 0.0.26; both are documented in
[docs/INSTALL.md](../../docs/INSTALL.md).

## Independent project (Blood 0.0.30)

The Blood 0.0.30-compatible SDK package is published as `v0.21.0-preview` (previous published `v0.20.0-preview` remains available). Create a project and
use the published release tag:

```sh
blood new mybot
cd mybot
blood pkg add github:ayoubboto/discord-blood@v0.21.0-preview --path apps/bdiscord --dry-run
blood pkg add github:ayoubboto/discord-blood@v0.21.0-preview --path apps/bdiscord
```

Write this `package.blood`, copy `main.blood` from this folder, then lock, check, build and run:

```blood
Package {
    name: "mybot"
    version: "0.1.0"
    entry: "mybot.main"
    deps: [
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Dep { name: "tls", source: .Blood, caps: [.Fs] }
        Dep {
            name: "bdiscord"
            source: .Git { url: "https://github.com/ayoubboto/discord-blood.git", tag: "v0.21.0-preview", path: "apps/bdiscord" }
            caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
        }
    ]
    grants: [
        Grant { source: .Blood, via: ["bdiscord", "http", "schedule"], caps: [.Clock] }
        Grant { source: .Blood, via: ["bdiscord", "http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

For local development, replace the `.Git` source with a local
`file://` snapshot URL/tag; local transitive `file://` consumers need `BLOOD_PKG_ALLOW_LOCAL=1`
for Blood package commands (local testing only).

```sh
blood pkg lock
blood check
blood build --dev mybot.main -o mybot
DISCORD_BOT_TOKEN=... ./mybot
```

`main.blood` is the minimal `/ping` bot with explicit `tls.Unaudited` provider wiring required by
Blood 0.0.30 (the requirement introduced in 0.0.28/0.0.29 is unchanged). Without
`DISCORD_BOT_TOKEN`, the built program prints `Set DISCORD_BOT_TOKEN` and exits with code 2. Full
manifest/provider details are in [docs/INSTALL.md](../../docs/INSTALL.md),
[docs/MIGRATION-0.0.30.md](../../docs/MIGRATION-0.0.30.md) and
[docs/MIGRATION-0.0.29.md](../../docs/MIGRATION-0.0.29.md).

## Inside the repository workspace

From the repository root with Blood 0.0.30:

```sh
blood check examples/minimal-bot
blood lint examples/minimal-bot
blood build --dev examples/minimal-bot -o minimal-bot
```
