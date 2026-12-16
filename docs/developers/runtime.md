# Runtime architecture

The runtime coordinates parsing, execution, Discord connectivity, result serialization, and shutdown. A one-shot CLI invocation creates or gets a client, executes the script, reports its result and exit status, and releases the connection. A script may keep the process alive only when it explicitly installs an event listener, timer, loop, or daemon-facing server.

Connection ownership depends on the transport. Direct CLI execution can use a local Gateway session. Daemon mode can provide the local socket and MCP transports from the same runtime. Remote clients use MCP with stdio or HTTP/HTTPS. When a broker is configured, use its connection for each request.

Runtime errors must become stable internal statuses and process exit codes. Always explicit listeners, timers, clients, and server processes on success, failure, and interrupted execution. See [execution model](../overview/execution-model.md), [lifecycle](../language/runtime-lifecycle.md), and [connection modes](connection-modes.md).
