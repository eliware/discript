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
- [Fully complete] Discript is a public CLI package for npm, Git SSH, and `npm pack`. It includes an isolated installation check. Tags trigger provenance publishing.

## Release and project status

- [Fully complete] Repository visibility is public on GitHub.
- [Fully complete] Main-branch CI passes on Ubuntu and Windows for the last pushed checkpoint.
- [Fully complete] The latest release commit was pushed and checked by GitHub Actions on Ubuntu and Windows.
- [Fully complete] The package is configured as public `@eliware/discript` with `publishConfig.access=public`. The current repository version is `1.0.9` and the release workflow checks tarball installation before publishing.
- [Fully complete] Resolve public npm registry visibility for the published scoped package.
- [Fully complete] Run release checks for the post-1.0.3 local changes. Later local changes continue to pass package, docs, lint, and CI checks.
- [Fully complete] Push the accumulated local release-prepared commits after approval.
- [Fully complete] Publish and check these operation npm patch release after npm visibility is resolved.

## Current verification results

- [Fully complete] `npm test` passes with 508 tests passed and 9 skipped at the latest local checkpoint.
- [Fully complete] Script permission policies, such as `DISCRIPT_CAPABILITIES`, read/write/admin enforcement, and script introspection, are implemented and documented.
- [Fully complete] Language compatibility metadata, function detection, and version requirements are implemented and documented.
- [Fully complete] `npm run docs:check` passes with 114 Markdown files, 66 CLI commands, and 157 parsed examples at the latest local checkpoint.
- [Fully complete] `npm run package:check` passes with an isolated tarball install and packaged `docs/README.md` assertion.
- [Fully complete] CI runs `npm run docs:check` before tests on both configured operating systems.
- [Fully complete] Executable documentation tests parse every `.ds` example and execute representative fundamentals.
- [Fully complete] CLI command-handler modules have direct operation-level coverage. The command-handler scope reports 100% statements, functions, and lines, with remaining branch gaps in checks/preview/catalog paths.
- [Fully complete] Read-only smoke cases used the configured `TEST_GUILD`, Examples include guild lookup, runtime lifecycle, dry-run checks, protected moderation, webhook and permission reads, and voice status.
