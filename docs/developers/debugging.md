# Debugging Discript

Reproduce the smallest failing invocation first. Prefer an inline or stdin script, `--json` output, and a dry-run for mutations. Record the connection mode, command, exit status, and sanitized error payload. do not include `DISCORD_TOKEN` or bearer credentials in reports.

For gateway issues, check configured intents, login readiness, reconnect behavior, and if a second process owns the configured session. For daemon issues, check the systemd or foreground logs, socket permissions, endpoint and TLS options, and if the client is using the intended transport. MCP failures must be reduced to a single initialize request followed by one tool call.

Use `TEST_GUILD` for safe live diagnostics and begin with read-only inventory. Unit tests must inject a fake Discord adapter without depending on that guild. After a failure, check that the process exits or releases its client cleanly. A hung Node process indicates a lifecycle bug when the command returns exit code 0.
