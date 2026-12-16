# Configuration reference

Configuration comes from the process environment and .env loading. DISCORD_TOKEN is required for connection. TEST_GUILD scopes examples and tests. DISCRIPT_LIVE and DISCRIPT_LIVE_MUTATIONS enable live test suites. Script variables are process-local.

Precedence is: explicitly exported process environment, project `.env`, user `~/.discript.env`, profile defaults, then one-shot CLI overrides. Loading dotenv files does not overwrite existing environment values.

## MCP server profile

Set DISCRIPT_CONNECTION_MODE=daemon and DISCRIPT_DAEMON_MODE to socket, mcp, or hybrid to start the daemon. Set DISCRIPT_SOCKET_PATH to a Unix socket or Windows named pipe for separate daemon profiles. Clients using that path do not require the Discord token. If the path has no value, the daemon uses the legacy token-derived endpoint.

The daemon owns one Discord Gateway connection and its local socket broker. The mcp and hybrid modes also start the configured MCP listener. Hybrid mode supports local socket clients and remote MCP clients. Set `DISCRIPT_MCP_TRANSPORT` to `http` or `https`.

Use DISCRIPT_MCP_PORT for the primary listener. Use DISCRIPT_MCP_HTTP_PORT and DISCRIPT_MCP_HTTPS_PORT for separate listeners and redirects.
HTTPS requires DISCRIPT_MCP_TLS_KEY_FILE and DISCRIPT_MCP_TLS_CERT_FILE.

For multiple Linux daemons, keep one profile for each bot under `/etc/discript/<name>.env`. Give each profile a distinct `DISCRIPT_SOCKET_PATH`, MCP ports, and credentials. Install the repository's `deploy/systemd/discript@.service` unit and run it as `discript@<name>.service`. Use `/run/discript-<name>/` for sockets when using the template's `RuntimeDirectory`.

Select `DISCRIPT_MCP_AUTH_MODE=none`, `static`, `bearer-passthrough`, or `oauth2`. OAuth2 additionally requires issuer, resource, and introspection endpoint options. `DISCRIPT_MCP_ALLOWED_ORIGINS` is a comma-separated CORS allowlist.

## MCP client profile

Set `DISCRIPT_CONNECTION_MODE=mcp-client` with `DISCRIPT_CLIENT_URL` for HTTP/HTTPS/SSE, or `DISCRIPT_CLIENT_TRANSPORT=stdio` with `DISCRIPT_CLIENT_COMMAND` and JSON `DISCRIPT_CLIENT_ARGS`. `DISCRIPT_CLIENT_TOKEN` and JSON `DISCRIPT_CLIENT_HEADERS` configure authentication. Reconnect, timeout, and output-size options bound remote work.
