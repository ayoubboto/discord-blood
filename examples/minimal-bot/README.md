# Minimal Discord Blood bot

This folder is a **Blood 0.0.29** template for an independent Blood project. It is a
workspace member on the `v0.17.0-preview` release tree, so its `package.blood` uses a local `.Path`
dependency and relies on `workspace.blood` grants; that workspace shape is why it can be checked
in this repository. It is not compatible with the previous published `v0.16.0-preview` release,
which remains on Blood 0.0.26 and is documented separately in [docs/INSTALL.md](../../docs/INSTALL.md).

## Independent project (Blood 0.0.29)

The Blood 0.0.29-compatible SDK package is published as `v0.17.0-preview`. Create a project and
use the published tag:

```sh
blood new mybot
cd mybot
blood pkg add github:ayoubboto/discord-blood@v0.17.0-preview --path apps/bdiscord --dry-run
blood pkg add github:ayoubboto/discord-blood@v0.17.0-preview --path apps/bdiscord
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
            source: .Git { url: "https://github.com/ayoubboto/discord-blood.git", tag: "v0.17.0-preview", path: "apps/bdiscord" }
            caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
        }
    ]
    grants: [
        Grant { source: .Blood, via: ["bdiscord", "http", "schedule"], caps: [.Clock] }
        Grant { source: .Blood, via: ["bdiscord", "http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

For local development snapshots of unreleased changes, replace the `.Git` source with a local
`file://` snapshot URL/tag; local transitive `file://` consumers need `BLOOD_PKG_ALLOW_LOCAL=1`
for Blood package commands (local testing only).

```sh
blood pkg lock
blood check
blood build --dev mybot.main -o mybot
DISCORD_BOT_TOKEN=... ./mybot
```

`main.blood` is the minimal `/ping` bot with explicit `tls.Unaudited` provider wiring required by
Blood 0.0.29. Without `DISCORD_BOT_TOKEN`, the built program prints `Set DISCORD_BOT_TOKEN` and
exits with code 2. Full manifest/provider details are in [docs/INSTALL.md](../../docs/INSTALL.md)
and [docs/MIGRATION-0.0.29.md](../../docs/MIGRATION-0.0.29.md).

## Inside the repository workspace

From the repository root with Blood 0.0.29:

```sh
blood check examples/minimal-bot
blood lint examples/minimal-bot
blood build --dev examples/minimal-bot -o minimal-bot
```
