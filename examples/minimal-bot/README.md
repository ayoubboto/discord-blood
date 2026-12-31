# Minimal Discord Blood bot

This folder is a **Blood 0.0.28** development template for an independent Blood project. It is a
workspace member on the unreleased 0.17.0 tree, so its `package.blood` uses a local `.Path`
dependency and relies on `workspace.blood` grants; that workspace shape is why it can be checked
in this repository. It is not compatible with the published `v0.16.0-preview` tag, which remains
on Blood 0.0.26 and is documented separately in [docs/INSTALL.md](../../docs/INSTALL.md).

## Independent project (Blood 0.0.28)

No 0.17.0 tag or Blood 0.0.28-compatible published SDK package exists yet. Create a local
snapshot tag from a local 0.17.0 checkout (local only; do not push or publish it):

```sh
git clone <path-to-local-0.17.0-checkout> discord-blood-snapshot
cd discord-blood-snapshot
git tag local-0.17.0-snapshot
cd ..
blood new mybot
cd mybot
```

Replace `<absolute-path-to-discord-blood-snapshot>` below with the forward-slash absolute path of
your local snapshot, write this `package.blood`, copy `main.blood` from this folder, then lock,
check, build and run:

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
            source: .Git { url: "file:///<absolute-path-to-discord-blood-snapshot>", tag: "local-0.17.0-snapshot", path: "apps/bdiscord" }
            caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
        }
    ]
    grants: [
        Grant { source: .Blood, via: ["bdiscord", "http", "schedule"], caps: [.Clock] }
        Grant { source: .Blood, via: ["bdiscord", "http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

```sh
blood pkg lock
blood check
blood build --dev mybot.main -o mybot
DISCORD_BOT_TOKEN=... ./mybot
```

`main.blood` is the minimal `/ping` bot with explicit `tls.Unaudited` provider wiring required by
Blood 0.0.28. Without `DISCORD_BOT_TOKEN`, the built program prints `Set DISCORD_BOT_TOKEN` and
exits with code 2. Full manifest/provider details are in [docs/INSTALL.md](../../docs/INSTALL.md)
and [docs/MIGRATION-0.0.28.md](../../docs/MIGRATION-0.0.28.md).

## Inside the repository workspace

From the repository root with Blood 0.0.28:

```sh
blood check examples/minimal-bot
blood lint examples/minimal-bot
blood build --dev examples/minimal-bot -o minimal-bot
```
