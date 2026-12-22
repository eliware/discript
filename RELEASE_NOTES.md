# Release Notes

## 24.0.0 — 2026-12-22

### Added

- Add MCP health and readiness endpoints.
- Include channel topics in broker and CLI channel reads.

### Changed

- Update the shared Eliware packages to version 24.0.0.

## 20.1.0 — 2026-12-18

### Fixed

- Keep role reads from updating roles.
- Accept bulk message deletion without a separate message ID.
- Return event and timer failures to callers.
- Report invalid broker responses without crashing the client.
- Check inherited Discord permission state.
- Resolve dry-run targets when callers combine `--validate` and `--rest`.
- Calculate token locations without rescanning the source.

### Changed

- Update the Eliware runtime and validation dependencies to 20.1.0.
- Update the MCP SDK to 1.32.3.

## 19.0.0 — 2026-12-16

### Added

- Support explicit local socket paths for separate daemon profiles.
- Allow remote direct commands to pass command options through MCP.
- Find the execution tool across pages of the remote tool catalog.

### Changed

- Use the official MCP SDK and Fastify for MCP transports.
- Share the Gateway runtime between the local broker and the MCP listener.
- Expose help and discovery through MCP resources and prompts.
- Update the Eliware runtime and validation dependencies to version 19.

### Breaking changes

- Replace the Eliware MCP wrapper dependencies with the official MCP SDK.
- Use the `run_discript` tool for execution and MCP resources for help previously available through `discript_info`.

### Migration

- Update integrations that depend on the removed `discript_info` tool to read the corresponding MCP resources.
- Keep direct command arguments in `commandOptions` when calling `run_discript`.

### Fixed

- Require administrator access for destructive moderation and role removal.
- Preserve direct command options during remote execution.
- Release script and broker resources when cleanup callbacks fail.
- Preserve regular files at broker socket paths.
- Release sleep listeners and prevent duplicate MCP discovery requests.

## 1.0.10 — 2026-08-21

### Added

- Add indexed access, compound assignment, destructuring, loop control, and deferred cleanup.
- Add script arguments, source locations, explicit module exports, and lexical closures.
- Add cancellable timers, bounded collection helpers, retries, and async result coordination.
- Add language version checks and hierarchical script permission policies.
- Add hybrid daemon transport documentation and shared execution results.
- Add runnable language, Discord, agent, MCP, safety, and deployment tutorials.
- Add tests for command handlers, configuration, channel lifecycle, and language behavior.

## 1.0.9 — 2026-08-21

### Fixed

- Correct Discord API request handling during daemon startup.
- Correct native string method binding in scripts.
- Isolate tests from user configuration and local credentials.

### Added

- Add agent examples for announcement planning and channel cleanup.
- Expand exit code guidance for scripts, CLI commands, MCP, and harnesses.

## 1.0.8 — 2026-08-21

### Fixed

- Isolate MCP and CLI tests from local Discord credentials and Gateway startup.

## 1.0.7 — 2026-08-21

### Added

- Add MCP server and client modes for stdio, HTTP, and HTTPS.
- Add authentication, TLS, allowed source controls, health checks, timeouts, and bounded execution.
- Add MCP discovery, resources, prompts, command catalogs, and structured results.
- Add dry-run previews, force approval, scope checks, and sanitized errors.
- Add remote client commands and transport integration tests.
- Add a local Gateway broker with daemon lifecycle commands.
- Add Gateway locking, session checks, bounded retries, and shutdown coordination.
- Add Discord API support for reads, selected mutations, and script execution.
- Add Gateway intent settings, connection profiles, dual listeners, and live test gates.
- Add MCP deployment and operations guides.

## 1.0.6 — 2026-08-19

### Added

- Add user configuration with local precedence and Windows and Linux guidance.
- Add coverage for invite, event, and permission handlers.

### Fixed

- Correct synchronous Discord login failure behavior.
- Correct local package installation instructions.

## 1.0.5 — 2026-08-19

### Added

- Add user, developer, operations, MCP, Discord, language, and agent guides.
- Add runnable examples for language syntax, Discord operations, safety, and provisioning.
- Add script access to environment variables.
- Add channel provisioning, ordering, permission settings, and repeatable deployments.
- Complete Discord resource operations and mutation safety tests.
- Add documentation checks, package checks, and gated live guild tests.

### Fixed

- Correct Windows paths in documentation and package checks.

## 1.0.4 — 2026-08-19

### Changed

- Split parser, evaluator, Discord, CLI, and test modules into focused files.
- Preserve public entry points and add command catalogs, aliases, validation, and previews.

### Added

- Add expression precedence, grouped callbacks, conditional branches, and explicit await.
- Complete coverage for evaluator expressions, control flow, and Discord safety.

## 1.0.3 — 2026-08-19

### Fixed

- Correct Windows package installation checks for npm and CLI commands.

## 1.0.2 — 2026-08-19

### Changed

- Move the public package to the `@eliware/discript` scope.
- Update package metadata and installation instructions.

## 1.0.1 — 2026-08-19

### Added

- Add CLI commands, script files, inline source, stdin, and structured results.
- Add variables, collections, control flow, functions, imports, timers, and event handlers.
- Add Discord resource operations and environment configuration.
- Add dry-run previews and explicit approval for destructive operations.
- Add permission checks, hierarchy checks, and protected target safeguards.
- Add JSON output, diagnostics, exit codes, command discovery, and completions.
- Add shared logging, agent examples, packaging, and gated live tests.
