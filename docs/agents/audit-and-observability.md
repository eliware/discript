# Audit and observability

Agent workflows must keep a compact, record of what was requested, inspected, and changed. Prefer structured output to scraping human-readable text.

Capture request ID, command or script mode, target IDs, preview/applied mode, exit code, elapsed time, and final action. do not record tokens, authorization headers, TLS key material, or not necessary message content.

For MCP calls preserve `requestId`, `ok`, `exitCode`, `warnings`, and `diagnostics`. For CLI calls preserve stdout and stderr separately and read the process exit code as authoritative.

```ds
guild = discord.guilds.get(env.TEST_GUILD)
print({operation: "inventory", guildId: guild.id, status: "complete"})
```

See [sanitized-output.ds](../../examples/agents/sanitized-output.ds) and [result-envelope.ds](../../examples/agents/result-envelope.ds). Monitor authentication, permission, timeout, queue, approval, Gateway-limit, and shutdown failures.
