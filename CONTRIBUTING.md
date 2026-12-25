# Contributing

- Everything is Blood: no Python, JavaScript, Rust, Go or extra C.
- Build and check from the workspace root (the directory holding `workspace.blood`):

```sh
blood check apps/bdiscord apps/hello
blood lint apps/bdiscord apps/hello
blood test --engine native apps/bdiscord apps/hello
blood build --dev apps/bdiscord -o bdiscord
blood build --dev apps/hello -o showcase
```

- Keep `blood lint` at 0 findings: every public function must be reached by production code
  (the example app counts) and covered by a test.
- Never add a test that needs a real token or hits Discord.
- Document every limit you enforce in a builder with a constant and a test.
