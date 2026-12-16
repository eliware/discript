# Examples

Runnable examples live in the repository’s top-level `examples/` directory. This index describes what to look for without duplicating source files.

- `fundamentals/` — language basics.
- `discord/` — direct Discord workflows.
- `agents/` — stdin, JSON, checks, and automation patterns.
- `clever/` — higher-level operational workflows.
- `events/` — event listeners.
- `composition/` — imports and shared functions.

Every mutating example must document if it previews by default, requires `--yes`, or uses an internal force option. Destructive examples must identify their target and cleanup behavior.

The [examples README](../../examples/README.md) is the searchable catalog. It links runnable .ds files and groups them by fundamentals, Discord operations, safety, events, MCP, and agent workflows.
