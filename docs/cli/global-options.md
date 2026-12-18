# Global options

| Option                  | Meaning                                                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `--json`                | Write one structured JSON result.                                                                                        |
| `--output jsonl`        | Write newline-delimited JSON values.                                                                                     |
| `--pretty`              | Prefer human-readable output.                                                                                            |
| `--dry-run`             | Preview a supported mutation without changing Discord.                                                                   |
| `--validate`            | With dry-run, resolve targets and validate required inputs.                                                              |
| `--yes`, `-y`           | Require explicit approval for a mutation. Required for guarded and destructive operations.                               |
| `--timeout <ms>`        | Bound a script or event process lifetime.                                                                                |
| `--rest`                | Use the Discord HTTP API (`REST`) for supported operations. Start a Gateway client only when the operation requires one. |
| `--broker`              | Send a Gateway-required command to the continuous local Gateway broker.                                                  |
| `-e`, `--eval <source>` | Run inline Discript source.                                                                                              |

Options apply to direct commands. Script code can pass `{dryRun: true}` or `{force: true}` to API methods, allowing approval to be part of the script itself.

When you use `--dry-run --validate --rest`, Discript uses the Gateway runtime to resolve targets and check permissions.
The Gateway is Discord's continuous connection. The preview makes no changes.

The daemon start command starts one Gateway broker for the token. The --broker option routes commands and scripts to that broker. The daemon status and daemon stop commands inspect or stop the broker. A second broker returns BROKER_ALREADY_RUNNING without removing the active endpoint.
