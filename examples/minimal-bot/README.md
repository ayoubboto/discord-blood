# Minimal Discord Blood bot

This folder is a template for an independent Blood project. It is not a workspace member. It is
updated for **Blood 0.0.28** on the isolated `migration/blood-0.0.28` branch; the published
`v0.16.0-preview` tag remains on Blood 0.0.26 and direct tag installation from it is unchanged.

Follow [docs/INSTALL.md](../../docs/INSTALL.md) and
[docs/MIGRATION-0.0.28.md](../../docs/MIGRATION-0.0.28.md) for the exact commands. In short for
the unreleased Blood 0.0.28 branch/snapshot:

```sh
blood new mybot
cd mybot
# add bdiscord from the unreleased 0.0.28 branch/snapshot, then add the manifest dependency/
# grant entries shown in package.blood here (source: on Grants, direct http + tls deps, and
# no old bdiscord -> http -> tls transitive grant)
blood pkg lock
# copy main.blood from this folder (includes tls.Unaudited in the root provide)
blood check
blood build --dev mybot.main -o mybot
DISCORD_BOT_TOKEN=... ./mybot
```

The `package.blood` in this folder shows the final Blood 0.0.28 manifest shape (direct `http` and
`tls` dependencies, `source:` grants). `main.blood` is the minimal `/ping` bot with explicit
`tls.Unaudited` provider wiring required by Blood 0.0.28. Without `DISCORD_BOT_TOKEN`, the built
program prints `Set DISCORD_BOT_TOKEN` and exits with code 2.
