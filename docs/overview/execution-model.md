# Execution model

Discript loads environment configuration, connects the Discord client, runs one command or script, writes results, and stops. Event handlers intentionally keep the process alive. Use `--timeout` or an exit signal to bound them.

In daemon mode, startup creates the shared runtime and configured socket/MCP listeners, then waits for requests. Each request has an isolated execution context while sharing the gateway connection. Cleanup covers listeners, timers, child processes, and the Discord client.
