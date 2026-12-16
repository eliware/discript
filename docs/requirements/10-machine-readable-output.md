# Machine-Readable Output

Discript must give stable, structured output applicable for consumption by AI agents, coding harnesses, and shell pipelines.

Diagnostics must be separate from command results. The CLI must give predictable exit statuses, non-interactive operation by default, and safe error reporting without exposing credentials.

Long-running scripts can write structured results incrementally.

Operation and process failures must include stable exit codes. Dry-run previews must be structured results and must not be confused with applied changes.

The current CLI writes one JSON result with `--json`, newline-delimited values with `--output jsonl`, and human-readable output with `--pretty`. Structured failures include an error message, stable `code`, and `exitCode`. Sanitized Discord request metadata may be included without credentials. Script operation results can be inspected and branched on internally, while an explicit script `exit(...)` controls the final process status.
