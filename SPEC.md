# Discript

## Vision

Discript is a scripting language and command-line tool for interacting with Discord programmatically.

Discript serves AI agents, coding harnesses, automation, and developers. It provides a concise method to inspect or operate Discord without a complete bot application.

Discript must make common Discord operations easy to express while remaining scriptable, composable, machine-readable, and safe.

## Execution model

Discript supports both one-shot commands and shared scripts.

Examples of supported input modes include:

- A single command entered on the command line
- An expression supplied with an execution option
- A script read from standard input
- A script stored in a file

For finite scripts, Discript must:

1. Load configuration and credentials.
2. Connect to Discord.
3. Execute the requested operation or script.
4. Return the result.
5. Stop cleanly.

Scripts that add event handlers, timers, or explicit loops may remain running until they are stopped or receive an exit signal.

## Language goals

The language must give a small, approachable set of general coding functions:

- Variables and expressions
- Functions and shared scripts
- Conditional logic and iteration
- Sequential and asynchronous operations
- Error processing
- Event listeners and handlers
- Timers and long-running execution
- Imports or other lightweight composition mechanisms

Discord functionality must mainly be exposed through a standard library and object model without a large collection of special language keywords.

## Discord functions

The standard library must cover the major Discord resource areas, such as:

- Guilds
- Channels and threads
- Messages and reactions
- Members and users
- Roles and permissions
- Moderation
- Invites
- Emojis and stickers
- Scheduled events
- Voice state operations
- Bot identity and connection state

Operations must return useful structured values so that the result of one operation can be used by later operations.

## Composition and data flow

Scripts must support option command results to variables and passing those values into later commands.

Common workflows must be expressible as a sequence such as:

```text
list resources → select a resource → perform an operation → print the result
```

The language may also support pipelines where the output of one operation becomes the input to a second.

## Events and asynchronous behavior

Discord operations are asynchronous, but scripts can express sequential workflows naturally.

The language must support both:

- Sequential execution, where each operation completes before these operation begins
- Concurrent execution, where separate operations can run together

Event handlers can process Discord events such as messages, interactions, member changes, and other supported gateway events.

The runtime must remain alive only when the script has active listeners, timers, loops, or other pending work.

## CLI and agent integration

The command-line interface is a primary interface, not merely a development convenience.

It must work also when invoked by an AI agent or coding harness:

- Accept source through files, standard input, or inline execution
- Produce structured output applicable for parsing
- Keep diagnostics separate from command results where practical
- Use predictable exit codes
- Prevent interactive prompts by default
- Support explicit approval for mutations and destructive operations
- do not expose credentials in output
- Give useful error information without requiring human-oriented formatting

Human-readable output may be available as an alternative output format, but machine-readable output must be reliable and stable.

Long-running scripts can write structured event and operation results incrementally.

## Safety and permissions

Discript must respect Discord permissions, role hierarchy, protected resources, and API constraints.

Read operations and mutations must be distinguishable. Destructive actions must support safeguards such as explicit approval, dry-run behavior, and explicit failure reporting.

Authorization failures must fail closed without being silently ignored.

Mutating operations must support dry-run previews. Destructive operations require explicit force approval, represented by `--yes` or `-y` in the CLI and an equivalent internal directive in scripts. Scripts can inspect operation exit codes, branch on them, and explicitly stop with a chosen status.

## Runtime lifecycle

Connection management and shutdown must be owned by the runtime without repeated in every script.

The runtime must process:

- Discord connection setup
- Required gateway intents
- Authentication failures
- Pending asynchronous work
- Rate limits and related retries
- Clean shutdown after finite execution
- Signal-based shutdown for long-running scripts
- Unexpected errors and rejected promises

Shared Eliware utilities must be used for common logging, error processing, filesystem access, path resolution, and signal-aware lifecycle management.

## Initial direction

The first implementation must focus on a small, reliable runtime.

An initial useful version can:

1. Accept a command or script from the CLI or standard input.
2. Connect using `DISCORD_TOKEN`.
3. Inspect guilds and other basic Discord resources.
4. Set command results in variables. Use the values in later commands.
5. Run selected mutations with explicit safeguards.
6. Print structured results.
7. Stop automatically when execution is complete.

The language and Discord standard library must expand to support real automation use cases while keeping the execution model simple and predictable.

The CLI and language contracts are defined in [specs/11-cli-and-language-contract.md](docs/requirements/11-cli-and-language-contract.md). Both interfaces must use the same underlying Discord operations.

## Transport contract

The daemon may expose a local Unix socket (or Windows named pipe), MCP stdio, MCP HTTP/HTTPS, or a hybrid profile. Hybrid mode runs the local broker and MCP server with the same Discord runtime: local Discript commands use the socket, while remote clients use MCP. Each command or script execution returns a request ID, `ok`, an integer `exitCode`, and one of `value` or a structured error. Warnings and diagnostics are arrays.

Unknown CLI options are errors without implicit booleans. Long-form resource identifiers accept documented aliases such as `--guild-id` for `--guild`. Scripts can use the constrained `json.parse` and `json.stringify` helpers for portable data conversion without exposing the full host `JSON` object.
