# Discript 10,000-Foot Examine

Examined against the current `main` worktree and the latest `npm run test:gaps` output.

## Executive summary

Discript combines a Discord scripting language with direct CLI commands and shared scripts. It supports environment access, structured output, guarded mutations, permission policies, and runtime compatibility metadata. The parser and evaluator have separate modules. The project also has documentation, examples, package publishing, and a disposable test-guild workflow.

The main goal is confidence in the code paths that connect user input to live Discord behavior. Tests cover parser and evaluator internals. Runtime startup and shutdown, script execution, CLI routes, command handlers, and some Discord adapters have low coverage. The requirements checklist claims more coverage of these integration and safety boundaries than the test results support.

## Current coverage

Latest command:

```sh
npm run test:gaps
```

Result: passed with exit code `0`.

| Scope           | Statements | Branches | Functions |   Lines |
| --------------- | ---------: | -------: | --------: | ------: |
| Overall         |     89.80% |   83.03% |    92.78% |  95.58% |
| `src`           |     89.26% |   78.52% |    91.66% |  93.22% |
| `src/discord`   |     90.51% |   84.81% |    99.18% |  99.58% |
| `src/evaluator` |    100.00% |   99.26% |   100.00% | 100.00% |
| `src/parser`    |     99.25% |   98.16% |   100.00% | 100.00% |

The suite currently reports 508 passing tests and 9 skipped tests across 82 passing suites, with the live suite passing when explicitly on.

## Highest-priority areas

### 1. Runtime and CLI integration coverage

The largest risk is the path that turns a user invocation into a Discord operation:

| Module                       | Statements |
| ---------------------------- | ---------: |
| `src/runtime.mjs`            |         0% |
| `src/cli/script.mjs`         |      3.33% |
| `src/input.mjs`              |     37.50% |
| `src/output.mjs`             |     40.00% |
| `src/cli/commands/index.mjs` |     40.00% |
| `src/cli/lifecycle.mjs`      |     50.00% |

Add mocked end-to-end tests for file, stdin, inline, and direct-command input. Cover connection failures, script built-ins, JSON/JSONL output, timeouts, signal processing, and cleanup.

### 2. Mutation safety consistency

The project has the right safety model—dry-run for previews and explicit `--yes`/`force: true` for destructive work—but every command path must prove that model consistently. Some handlers have historically forwarded approval and dry-run options differently, so the safety policy must be tested as a matrix:

| Mode              | Expected behavior                                  |
| ----------------- | -------------------------------------------------- |
| No approval       | Reject before mutation.                            |
| Dry-run           | Return a plan and make no Discord change.          |
| Explicit approval | Invoke the adapter and return the mutation result. |

This must cover every mutating command, not only the underlying adapter methods.

### 3. Remaining adapter and command-path coverage

The channel adapter has focused lifecycle, dry-run, checks, webhook,
permission, and `thread` tests in its existing 1:1 test file. The remaining
lower-confidence areas are smaller command-route branches and error paths
in multiple Discord resource adapters. Continue adding tests to the existing
mapped files without creating edge-case test files.

### 4. CLI command-handler coverage

Many command handlers are between 10% and 43% statement coverage. The handlers provide the user-facing routes. Test required options, aliases, operation selection, option forwarding, and structured errors directly.

### 5. Live Discord verification

Live tests are intentionally gated, for standard CI runs. Mocked tests cannot prove Discord permission behavior, role hierarchy, channel ordering, voice connectivity, webhook availability, or cleanup semantics. Maintain a small, deterministic live smoke suite against `TEST_GUILD`, run it before releases, and report cleanup failures.

### 6. Documentation and behavior checks

The repository has `npm run docs:check`, which checks:

- Relative Markdown links
- All 66 CLI catalog commands are named in the CLI reference
- All 157 `.ds` examples parse

This checks document structure but can miss behavior differences such as incorrect option forwarding, permissions, return shapes, or examples that parse but fail at runtime. Add documentation checks that run representative read-only, dry-run, and approved workflows.

### 7. Packaging and release scope

The package is public and has an isolated tarball-install check. The npm package includes source, binaries, examples, README, `SPEC.md`, and `specs`. It does not include the new `docs/` tree. Select explicitly if documentation is GitHub-only or must ship with the package, then align `package.json.files` and release checks.

CI currently runs tests, lint, package packing, and tarball installation, but does not run `npm run docs:check`. Adding it is a small, high-use improvement.

## Strengths

- Parser modules are decomposed and very also tested.
- Evaluator modules have effectively complete coverage.
- The language supports composition, imports, callbacks, timers, event handlers, exit-code branching, lexical closures, function introspection, and runtime compatibility checks.
- Discord range of capabilities is good for an initial release.
- Channel provisioning supports text, voice, categories, parent changes, uncategorized channels, and ordering.
- Destructive operations have an explicit approval model.
- JSON, JSONL, structured errors, aliases, command discovery, and `shell completion` support agent use.
- Examples cover fundamentals, Discord operations, agent workflows, clever automation, events, and composition.
- The test guild and opt-in live tests support safe mutation checks.
- Documentation has a broad audience-oriented structure and automated structural checks.

## Recommended order of work

1. Expand remaining command-route and Discord-adapter error-path tests.
2. Run a deterministic live smoke suite against `TEST_GUILD` before releases.
3. Add documentation checks that run representative read-only, dry-run, and approved workflows.
4. Select if `docs/` belongs in the npm package.
5. Refresh the requirements checklist using separate implementation, test, live-test, documentation, and CI results.

## Summary

Discript is capability-rich and directionally coherent, but this development phase must emphasize hardening the execution and mutation boundaries without adding more surface area. Improving confidence in runtime lifecycle, CLI route, safety enforcement, and live Discord behavior will produce the largest increase in real-world reliability.
