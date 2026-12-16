# Exit codes

The CLI returns the Discript engine's final status as its process exit code. Scripts can call `exit(code, message)` intentionally, set results, and branch on checks outcomes before choosing if to continue or stop.

Use `0` for success and non-zero codes for failure or an intentional decision. In JSON mode, consume the structured status and also check the process code. See [CLI statuses](../cli/exit-statuses.md) and [language errors](../language/errors-and-status.md).
