# Discript Requirements Checklist

Each line represents one requirement and is marked `Fully complete`, `Half complete`, or `Not started`.

- [Fully complete] Discript gives a Discord-focused scripting language.
- [Fully complete] Discript runs as a command-line tool.
- [Fully complete] Discript supports one-shot startup, connection, execution, shutdown, and exit.
- [Fully complete] Discript executes shared script files, such as nested imports resolved relative to each importing file.
- [Fully complete] Discript accepts inline source with `--eval` / `-e`.
- [Fully complete] Discript accepts source through standard input.
- [Fully complete] Discript supports direct resource-operation commands.
- [Fully complete] Discript supports variables and sequential use of results.
- [Fully complete] Discripts can read, set, and explicit Node process environment variables through the `env` standard library object.
- [Fully complete] Discript supports structured values, arrays, objects, basic collection helpers, and bounded `for-in` iteration.
- [Fully complete] Discript supports asynchronous operations.
- [Fully complete] Discript supports explicit async helpers such as `sleep` and `parallel`.
- [Fully complete] Discript supports conditionals, comparisons, arithmetic, bounded `while` loops, and bounded `for-in` loops.
- [Fully complete] Discript supports arrow callback syntax, callback blocks, and general-purpose async `map`, `filter`, and `reduce` helpers.
- [Fully complete] Discript supports array indexes, computed member access, and assignment to variables, members, and indexes.
- [Fully complete] Discript supports compound assignment, modulo, exponentiation, and null-coalescing operators.
- [Fully complete] Discript supports `break`, `continue`, `throw`, `try/catch/finally`, and reverse-order deferred cleanup callbacks.
- [Fully complete] Discript exposes positional script arguments through the `args` array for file, inline, and stdin execution.
- [Fully complete] Discript supports explicit named exports and aliased imports while preserving legacy shared-scope imports.
- [Fully complete] Discript gives bounded `length`, `keys`, `values`, `range`, `now`, `race`, `allSettled`, and `mapLimit` helpers.
- [Fully complete] Parser tokens and syntax failures include source location metadata when a source location is available.
- [Fully complete] Discript supports lazy conditional expressions and optional member, index, and call access.
- [Fully complete] Discript supports array and object copy expressions with non-mutating composition.
- [Fully complete] Discript supports array and object destructuring assignments with `rest` capture.
- [Fully complete] Discript gives bounded timeout and callback-based retry helpers with documented mutation-safety guidance.
- [Fully complete] Runtime failures from user functions expose a sanitized script call stack.
- [Fully complete] Event and timer registrations return idempotent cancellation processes while retaining shutdown cleanup.
- [Fully complete] Aliased modules are isolated and cached for each execution while legacy side-effect imports remain compatible.
- [Fully complete] Discript supports shared `fn` functions, `return`, and shared-scope source imports.
- [Fully complete] Discript supports event listener declarations with `on("event") { ... }`, payload binding, continuous runtime wait, and signal-based cleanup.
- [Fully complete] Discript supports `every` and `after` timers, intentional long-running execution, and timer cleanup during shutdown.
- [Fully complete] Finite CLI executions stop their Discord client.
- [Fully complete] Discript supports API-level and direct CLI dry-run previews with command-field checks, plus opt-in connected target/permission checks through `--validate`. No mutation is made.
- [Fully complete] Destructive operations require explicit `--yes`/`-y` CLI approval or `force: true` inside scripts across the current mutation surface.
- [Fully complete] CLI commands return stable process exit codes, such as structured invalid-input failures on stderr.
- [Fully complete] Scripts can capture operation exit codes and branch on them internally.
- [Fully complete] Scripts can explicitly stop with a chosen exit code and message, such as exit that cannot be swallowed by `try` recovery.
- [Fully complete] Discript writes machine-readable JSON results and structured JSON errors on stderr.
- [Fully complete] Discript writes opt-in structured JSONL records with `--output jsonl`, such as incremental script output.
- [Fully complete] Discript covers guilds, channels, messages, members, roles, and basic moderation.
- [Fully complete] Channel provisioning supports text, voice, and category creation, parent assignment/removal, and explicit location changes through scripts and CLI options.
- [Fully complete] Discript covers threads, invites, emoji/sticker lifecycle operations, scheduled events, guarded voice join/keep/status operations, and member voice controls.
- [Fully complete] Discript exposes converted bot identity through the API and `bot get` command.
- [Fully complete] Discript enforces Discord permissions and authorization safeguards for mutations involving messages, threads, webhooks, invites, roles, moderation, channels, events, expressions, and voice/member controls.
- [Fully complete] Discript enforces protected-role, permission, role-hierarchy, and moderation-target safeguards for the current mutation groups.
- [Fully complete] Discript uses `@eliware/common` for shared lifecycle and logging foundations.
- [Fully complete] Discript has a `TEST_GUILD` configuration value.
- [Fully complete] Discript has gated read-only live Discord tests scoped to `TEST_GUILD`, and each smoke case passes when on.
- [Fully complete] Discript has gated that you can opt-in mutation tests scoped to `TEST_GUILD` with cleanup. The suite guarantees cleanup. Destructive runs require separate opt-in.
- [Fully complete] Discript gives agent-oriented structured errors and diagnostics, such as stable exit codes and sanitized Discord API metadata in JSON errors.
- [Fully complete] Discript gives command discovery, common aliases, typo suggestions, and Bash/Zsh/Fish shell completions.
- [Fully complete] Discript has unit and integration tests for the current parser, runtime, CLI, command handlers, safety matrix, and functions.
- [Fully complete] The parser and command lookup modules each have 100% coverage for statements, branches, functions, and lines.
- [Fully complete] Discript has agent-focused examples and usage documentation covering lookup, guarded mutation workflows, exit processing, events, timers, callbacks, imports, and JSONL output.
- [Fully complete] Discript is a public CLI package for npm, Git SSH, and `npm pack`. It includes an isolated installation check. The package enables provenance for approved publishing.

## Release and project status

The package version is recorded in `package.json`. The GitHub workflow runs validation on Ubuntu.
The Knit deployment runs `npm ci` and `npm test` on the development host.

## Verification

Run these checks from the repository root:

`sh
npm test
npm run docs:check
npm run package:check
npm run lint
npm run audit
``

Check the CI result for the exact release commit.
Follow the [release checklist](../contributing/release-checklist.md) before publishing.
