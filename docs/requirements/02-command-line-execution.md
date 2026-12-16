# Command-Line Execution

Discript must support one-shot command-line execution.

For a one-shot command, the tool must start, connect to Discord, execute the command, available its result, stop, and exit.

The process must return the command's exit status. Mutating commands must support `--dry-run`. Destructive commands must require `--yes` or `-y` unless they are only being previewed.
