# CLI and Language Contract

## Purpose

Discript has two complementary interfaces: a discoverable command-line interface and a composable scripting language. Both interfaces must use the same underlying Discord operations.

## CLI contract

The CLI must support these broad invocation forms:

```text
discript <resource> <operation> [options]
discript --eval <source>
discript <script-file>
cat script.ds | discript
```

The CLI accepts source from a pipe when no script file is given. There is no separate `--stdin` mode.

The CLI must give:

- `--help` for usage and command discovery
- `--version` for the installed version
- `--json` for machine-readable results
- `--dry-run` for supported mutations
- `--yes` for explicitly approving mutations or destructive operations
- `--rest` for supported `REST` operations without opening a Gateway client
- `--broker` for commands or scripts routed through a continuous local Gateway broker
- `--output jsonl` for newline-delimited results
- `--timeout <ms>` for bounded execution

Finite invocations must connect, execute, write a result, clean up, and exit. Long-running invocations may remain active when the source registers listeners, timers, or loops.

## Language contract

The initial language must support:

- Expressions and command calls
- Variables set from command results
- Property access on structured results
- Sequential execution
- Explicit asynchronous waiting
- Basic conditionals and iteration
- Errors that can be caught or reported
- Event handler declarations for long-running scripts
- Array indexes, computed member access, and member/index assignment
- Compound assignment, modulo, exponentiation, and null-coalescing operators
- `break`, `continue`, `throw`, `finally`, and deferred cleanup callbacks
- Positional script arguments through the `args` array
- Explicit aliased imports and named exports
- Bounded standard-library helpers and bounded asynchronous collection mapping
- Source locations on parser tokens and syntax diagnostics
- Conditional expressions and optional member/index/call access
- Array and object copy expressions
- Array and object destructuring assignments with `rest` capture
- Bounded timeout and callback-based retry helpers
- Runtime failures preserve a sanitized user-function call stack
- Event and timer registrations return idempotent cancellation processes
- Aliased modules execute in isolated per-run scopes and are cached. Legacy side-effect imports remain supported
- Function calls use lexical scopes. Nested functions keep state in captured outer bindings while parameters and new locals remain per-call
- The standard library gives bounded text conversion and delimiter helpers (`split`, `join`, `includes`, `lower`, `upper`, and `trim`)
- Hosts may limit script mutation functions with `DISCRIPT_CAPABILITIES`. Previews require read access, ordinary approved mutations require `discord:write`, and destructive approvals require `discord:admin`
- Scripts can inspect `language.version`, find functions with `language.supports(name)`, and require a compatible version with `language.requireVersion(version)`

Example:

```discript
guilds = discord.guilds.list()
target = guilds.find(guild => guild.name == "discript")
print(target.id)
```

## Shared execution contract

CLI commands and language expressions that describe the same operation must produce equivalent results and enforce the same Discord permissions and safety rules.

The CLI selects input, parses options, formats output, and controls process exit behavior. The language runtime parses and executes source. Discord operations belong to a shared Discord operations for both interfaces.

## Output and failure contract

Machine-readable results must be written to stdout. Diagnostics must be written to stderr where practical.

Failures must give a stable error code, a useful message, and a nonzero exit status. Credentials and other sensitive configuration must not appear in results, diagnostics, or errors.

Scripts receive a read/write `env` standard-library object backed by the Node process environment. Environment variables may be read with `env.NAME` or `env.get("NAME")`, written with `env.set("NAME", value)` or `env.NAME = value`, and removed with `env.clear("NAME")`. Variable names must be valid environment identifiers.

Configuration is loaded from the process environment, the project `.env`, and the user-level `.discript.env` fallback. Existing exported variables are preserved. Project-local values override user-level values when both files define a value. Gateway intent names are configured through `DISCRIPT_INTENTS` and default to `Guilds,GuildMessages,GuildMembers`.
