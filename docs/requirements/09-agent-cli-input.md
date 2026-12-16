# Agent-Oriented CLI Input

Discript must be usable by AI agents and coding harnesses through the command line.

It must support source supplied as:

- A file
- Standard input
- An inline execution expression
- A direct command type where applicable

The input mechanism must not require source to be written to a physical file first.

The CLI must preserve the engine's final exit status so agent harnesses can make decisions from process results. `--yes` and `-y` are the explicit force directives for destructive operations.

The CLI supports `--rest` for supported HTTP operations, `--broker` for routing Gateway-backed work through the continuous local broker, `--output jsonl` for incremental machine-readable output, and `--timeout <ms>` for bounded execution. Read source from a file, `-e`/`--eval`, or standard input when no file is given.
