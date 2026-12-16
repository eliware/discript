import enumValue from "./enum-value.mjs";
import stringValue from "./string-value.mjs";
import numberValue from "./number-value.mjs";
import booleanValue from "./boolean-value.mjs";
import listValue from "./list-value.mjs";
import { MCP_TRANSPORTS, MCP_AUTH_MODES } from "./values.mjs";

export default function createMcpConfig(env) {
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
  return {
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
  };
}
