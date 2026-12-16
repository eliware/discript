import "dotenv/config";
import parseIntents from "../config.mjs";
import enumValue from "./enum-value.mjs";
import stringValue from "./string-value.mjs";
import numberValue from "./number-value.mjs";
import booleanValue from "./boolean-value.mjs";
import listValue from "./list-value.mjs";
import headersValue from "./headers-value.mjs";
import jsonArrayValue from "./json-array-value.mjs";
import {
  CONNECTION_MODES,
  DAEMON_MODES,
  MCP_TRANSPORTS,
  MCP_AUTH_MODES,
  MCP_CLIENT_TRANSPORTS,
} from "./values.mjs";

export default function loadConfig(env = process.env) {
  const token = String(env.DISCORD_TOKEN ?? "").trim();
  const testGuild = String(env.TEST_GUILD ?? "").trim();
  const intents = parseIntents(env.DISCRIPT_INTENTS);
  const capabilities = listValue(env.DISCRIPT_CAPABILITIES);
  const connectionMode = enumValue(
    env.DISCRIPT_CONNECTION_MODE,
    CONNECTION_MODES,
    "direct",
    "DISCRIPT_CONNECTION_MODE",
  );
  const daemonMode = enumValue(
    env.DISCRIPT_DAEMON_MODE,
    DAEMON_MODES,
    "socket",
    "DISCRIPT_DAEMON_MODE",
  );
  const mcpTransport = enumValue(
    env.DISCRIPT_MCP_TRANSPORT,
    MCP_TRANSPORTS,
    "http",
    "DISCRIPT_MCP_TRANSPORT",
  );
  const mcpAuthMode = enumValue(
    env.DISCRIPT_MCP_AUTH_MODE,
    MCP_AUTH_MODES,
    "none",
    "DISCRIPT_MCP_AUTH_MODE",
  );
  const clientTransport = enumValue(
    env.DISCRIPT_CLIENT_TRANSPORT,
    MCP_CLIENT_TRANSPORTS,
    "http",
    "DISCRIPT_CLIENT_TRANSPORT",
  );
  return {
    token: token || null,
    testGuild: testGuild || null,
    intents,
    capabilities,
    connectionMode,
    daemonMode,
    socketPath: stringValue(env.DISCRIPT_SOCKET_PATH, null),
    mcp: {
      transport: mcpTransport,
      host: stringValue(env.DISCRIPT_MCP_HOST, "127.0.0.1"),
      port: numberValue(env.DISCRIPT_MCP_PORT, 8765, "DISCRIPT_MCP_PORT"),
      httpPort: numberValue(env.DISCRIPT_MCP_HTTP_PORT, null, "DISCRIPT_MCP_HTTP_PORT"),
      httpsPort: numberValue(env.DISCRIPT_MCP_HTTPS_PORT, null, "DISCRIPT_MCP_HTTPS_PORT"),
      endpoint: stringValue(env.DISCRIPT_MCP_ENDPOINT, "/mcp"),
      authMode: mcpAuthMode,
      authToken: stringValue(env.DISCRIPT_MCP_AUTH_TOKEN, null),
      oauthIssuer: stringValue(env.DISCRIPT_MCP_OAUTH_ISSUER, null),
      oauthResource: stringValue(env.DISCRIPT_MCP_OAUTH_RESOURCE, null),
      oauthRequiredScopes: listValue(env.DISCRIPT_MCP_OAUTH_REQUIRED_SCOPES),
      oauthIntrospectionEndpoint: stringValue(env.DISCRIPT_MCP_OAUTH_INTROSPECTION_ENDPOINT, null),
      oauthClientId: stringValue(env.DISCRIPT_MCP_OAUTH_CLIENT_ID, null),
      oauthClientSecret: stringValue(env.DISCRIPT_MCP_OAUTH_CLIENT_SECRET, null),
      tlsKeyFile: stringValue(env.DISCRIPT_MCP_TLS_KEY_FILE, null),
      tlsCertFile: stringValue(env.DISCRIPT_MCP_TLS_CERT_FILE, null),
      tlsCaFile: stringValue(env.DISCRIPT_MCP_TLS_CA_FILE, null),
      tlsKey: stringValue(env.DISCRIPT_MCP_TLS_KEY, null),
      tlsCert: stringValue(env.DISCRIPT_MCP_TLS_CERT, null),
      tlsCa: stringValue(env.DISCRIPT_MCP_TLS_CA, null),
      httpRedirect: booleanValue(env.DISCRIPT_MCP_HTTP_REDIRECT, false),
      allowedOrigins: listValue(env.DISCRIPT_MCP_ALLOWED_ORIGINS),
      executionTimeout: numberValue(
        env.DISCRIPT_MCP_EXECUTION_TIMEOUT,
        300000,
        "DISCRIPT_MCP_EXECUTION_TIMEOUT",
      ),
      maxConcurrent: numberValue(env.DISCRIPT_MCP_MAX_CONCURRENT, 4, "DISCRIPT_MCP_MAX_CONCURRENT"),
      maxPending: numberValue(env.DISCRIPT_MCP_MAX_PENDING, 32, "DISCRIPT_MCP_MAX_PENDING"),
      maxOutputBytes: numberValue(
        env.DISCRIPT_MCP_MAX_OUTPUT_BYTES,
        1048576,
        "DISCRIPT_MCP_MAX_OUTPUT_BYTES",
      ),
    },
    client: {
      url: stringValue(env.DISCRIPT_CLIENT_URL, null),
      transport: clientTransport,
      token: stringValue(env.DISCRIPT_CLIENT_TOKEN, null),
      headers: headersValue(env.DISCRIPT_CLIENT_HEADERS),
      command: stringValue(env.DISCRIPT_CLIENT_COMMAND, null),
      args: jsonArrayValue(env.DISCRIPT_CLIENT_ARGS, "DISCRIPT_CLIENT_ARGS"),
      reconnect: booleanValue(env.DISCRIPT_CLIENT_RECONNECT, true),
      reconnectBaseDelay: numberValue(
        env.DISCRIPT_CLIENT_RECONNECT_BASE_DELAY,
        1000,
        "DISCRIPT_CLIENT_RECONNECT_BASE_DELAY",
      ),
      reconnectMaxDelay: numberValue(
        env.DISCRIPT_CLIENT_RECONNECT_MAX_DELAY,
        60000,
        "DISCRIPT_CLIENT_RECONNECT_MAX_DELAY",
      ),
      maxReconnectAttempts: numberValue(
        env.DISCRIPT_CLIENT_MAX_RECONNECT_ATTEMPTS,
        null,
        "DISCRIPT_CLIENT_MAX_RECONNECT_ATTEMPTS",
      ),
      timeout: numberValue(env.DISCRIPT_CLIENT_TIMEOUT, 300000, "DISCRIPT_CLIENT_TIMEOUT"),
      maxOutputBytes: numberValue(
        env.DISCRIPT_CLIENT_MAX_OUTPUT_BYTES,
        1048576,
        "DISCRIPT_CLIENT_MAX_OUTPUT_BYTES",
      ),
    },
  };
}
