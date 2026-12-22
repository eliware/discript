# MCP server configuration

Use the profile in `.env` or `~/.discript.env`:

```dotenv
DISCRIPT_CONNECTION_MODE=daemon
DISCRIPT_DAEMON_MODE=hybrid
DISCRIPT_MCP_TRANSPORT=https
DISCRIPT_MCP_PORT=8443
DISCRIPT_MCP_TLS_KEY_FILE=/run/secrets/mcp.key
DISCRIPT_MCP_TLS_CERT_FILE=/run/secrets/mcp.crt
DISCRIPT_MCP_AUTH_MODE=static
DISCRIPT_MCP_AUTH_TOKEN=replace-me
DISCRIPT_MCP_ALLOWED_ORIGINS=https://agent.example.com
```

Start the configured profile with:

```sh
discript daemon start
```

For OAuth2, set `DISCRIPT_MCP_AUTH_MODE=oauth2` and give issuer, resource, introspection endpoint, and (when required by the provider) client credentials. For HTTP-to-HTTPS redirects, configure both `DISCRIPT_MCP_HTTP_PORT` and `DISCRIPT_MCP_HTTPS_PORT` and set `DISCRIPT_MCP_HTTP_REDIRECT=true`.

HTTPS transport is tested with real TLS key and certificate files in the integration suite. Certificate verification remains a client-side trust decision. Production clients must check the certificate chain with verification enabled.

The listener exposes three read-only endpoints. Host and request source controls apply to all three. The endpoints do not require MCP tool authentication.

| Endpoint       | Status     | Response                                                    |
| -------------- | ---------- | ----------------------------------------------------------- |
| `GET /health`  | 200        | The listener is active.                                     |
| `GET /ready`   | 200 or 503 | The response reports Discord client readiness.              |
| `GET /healthz` | 200        | The response includes the server name and client readiness. |

If the runtime has no Discord client, the listener reports readiness as true. Limit network access when you expose the listener outside localhost.

An authenticated request can include OAuth scopes. The run_discript tool maps inventory and previews to discord:read, approved non-destructive mutations to discord:write, and force-approved destructive operations to discord:admin. Configure the resource server baseline scopes accordingly. Static bearer authentication also supports deployments without scope claims.

Destructive operations include timeouts and role removal. Scripts can read the server environment and import files.
Grant script execution only to callers you trust with the server process.

MCP script calls are finite by default, also when a script registers event handlers or timers. Those registrations are cleaned up when the call returns. Pass `keepAlive: true` only when the caller intentionally wants the request to remain active, and give a timeout or cancellation path for operational control.

Created help resources and prompts are read from the installed command catalog and examples at request time. The server does not maintain a mutable resource cache or write list-change notifications. Clients that require new metadata must request again `resources/list`, `resources/read`, or `prompts/list` after a package/configuration change.
`hybrid` keeps the local socket broker available to usual Discript CLI calls while exposing the same runtime through MCP. Use `mcp` when the MCP listener is the intended daemon interface. Use `socket` for local-only operation.
