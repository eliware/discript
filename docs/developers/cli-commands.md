# CLI command development

CLI commands are small adapters around the shared engine. Each command must parse arguments and options, check required inputs, and select the connection mode. The command then invokes the engine and returns its serialized result and exit status.

Keep command-specific behavior in `src/cli/commands/` and put tests in the matching `tests/cli/commands/` file. Cover usual output, `--json`, stdin or inline scripts where supported, invalid input, dry-run previews, and destructive approval. Prevent duplicating Discord API logic in command handlers.

When adding a command, update the command catalog and help text, the CLI reference, related examples, and `shell completion` definitions. Preserve stable aliases and exit-code behavior because agents commonly compose commands with shell conditionals and pipelines.

See [CLI architecture](../cli/commands.md), [JSON output](../cli/json-output.md), and [exit statuses](../cli/exit-statuses.md).
