# Tests

Store unit tests under `tests/` with the same relative module name as the implementation. Keep one test file for each module. Put only genuinely cross-cutting behavior in aggregate files. For example, parser modules belong beside parser tests, while CLI command modules belong under `tests/cli/commands/`.

Prefer deterministic tests with injected adapters and fixtures. Assert returned values, converted Discord payloads, exit codes, safety decisions, and cleanup behavior without implementation details. Cover success, checks failures, destructive approval, dry-run previews, and transport errors where the module owns those decisions.

useful commands are:

```bash
npm test
npm run test:gaps
npm run docs:check
```

Tests must not read the developer's home environment or require a real token. Live Discord work must be opt-in, use `TEST_GUILD`, and be isolated from the default suite. See the [test guild guide](../developers/test-guild.md).

Run `npm run test:live` only after you configure the private test guild.
Run `npm run test:live:mutations` only when you intend to allow the live mutation tests.
The live runner enables live tests for each command.
Set `DISCRIPT_LIVE_MUTATIONS` to `0` before running read-only live tests.
