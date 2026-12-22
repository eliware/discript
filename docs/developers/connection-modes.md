# Discord connection modes

Discript has two Discord transport modes:

It also has three deployment layouts. `socket` is local-only. `mcp` starts the local broker plus the configured MCP listener. `hybrid` makes that same configuration explicit: local CLI invocations select the socket broker, while remote agents select MCP with stdio or HTTP/HTTPS. Both interfaces share one Discord runtime and so do not create a second Gateway Identify session.

## `REST` mode

Use Discord’s HTTP API for supported one-shot operations. HTTP requests do not open a Gateway session.

Use `--rest` for supported resource operations:

```bash
discript --rest guilds list --json
discript --rest channels list --guild "$TEST_GUILD" --json
discript --rest messages send --channel "$CHANNEL_ID" --content "hello" --yes
discript --rest channels delete --channel "$CHANNEL_ID" --yes
discript --broker guilds list --json
```

For supported HTTP mutations, `--dry-run` returns the planned method, route, and body without sending a request. Destructive routes require `--yes` or `-y`.

## Gateway mode

Scripts that add event handlers, use ongoing timers, or explicitly require a live cache use a Discord Gateway client. Gateway connections are continuous and consume session-start capacity when they identify. They must always have a bounded startup timeout and cleanup on every failed startup path.

Discord also limits concurrent Identify requests. Discript serializes Gateway startup through its lock, checks the session-start budget, and supports a continuous broker so multiple commands can share one Gateway client. Gateway reconnects must continue when possible without repeating Identify.

The Gateway limits helper exposes Discord’s current `remaining`, `reset_after`, `max_concurrency`, and shard values. Inspect these values before scheduling Identify requests. If the remaining count is zero, wait for the available session window.

## Operation category

| Operation                                             | Default transport                         | Gateway required |
| ----------------------------------------------------- | ----------------------------------------- | ---------------- |
| Guild/channel/role/member/message CRUD                | `REST`                                    | No               |
| Webhook, invite, emoji, sticker, scheduled-event CRUD | `REST`                                    | No               |
| Voice state changes                                   | `REST` plus voice connection where needed | Sometimes        |
| Script event listeners                                | Gateway                                   | Yes              |
| Member status, member, and message events             | Gateway                                   | Yes              |
| Timers and loops without events                       | No Discord transport after startup        | No               |

The implementation must select the lightest transport that satisfies the operation. A command must not open Gateway solely because it runs a usual `REST` mutation.

Use discript daemon start to start the broker. Pass --broker to Gateway commands or scripts to share the connection. Set DISCRIPT_SOCKET_PATH to specify a protected socket. Local clients can then connect without the Discord token. Give each bot a distinct socket and MCP port profile. Linux deployments can use the `deploy/systemd/discript@.service` unit from the repository.

Keep the socket path unset to use the legacy token-derived endpoint. The explicit --broker option tells agents which session to use. Broker requests have a timeout and return structured BROKER_TIMEOUT or BROKER_UNAVAILABLE errors.

Starting a second daemon for the same explicit socket path is rejected with `BROKER_ALREADY_RUNNING`. Use a distinct socket and MCP port profile for each bot. Startup preserves the existing broker endpoint. A stale endpoint is cleaned up only after no active broker can connect, and connect-time races are reported as the same duplicate-start error.

Broker and MCP execution responses use the same request envelope. Complete executions contain `ok: true`, `requestId`, `exitCode: 0`, `value`, `warnings`, and `diagnostics`. Failures keep the request ID and include a sanitized `code`, `error`, and exit code. This lets agents correlate local and remote execution without transport-specific parsing.

Transient startup contention is retried with bounded exponential backoff. Session-limit errors use Discord’s `reset_after` value when available. Authentication failures, invalid intents, and disallowed intents are reported immediately and receive no automatic retry.

## Read a channel topic through the daemon

Start the daemon with a protected socket. In the directory where you run Discript, create a .env file with these values. Replace the example socket path with the daemon socket path.

```dotenv
DISCRIPT_CONNECTION_MODE=daemon
DISCRIPT_SOCKET_PATH=/run/example/discript.sock
```

Replace CHANNEL_ID with a text channel ID. Run the command from the directory that contains .env.

```sh
printf '%s\n' 'channel = discord.channels.get("CHANNEL_ID")' 'print({topic: channel.topic})' | discript
```

The client needs no Discord token or connection flags. If .env does not define a value, Discript checks `~/.discript.env` after the process environment. A text channel without a topic returns null. A missing channel or socket reports an error.
