import "dotenv/config";
import loadConfig from "./load-config.mjs";
import configurationError from "./configuration-error.mjs";

export default function validateConfig(config = loadConfig()) {
  const mcp = config.mcp ?? {};
  if (
    mcp.authMode === "oauth2" &&
    (!mcp.oauthIssuer || !mcp.oauthResource || !mcp.oauthIntrospectionEndpoint)
  ) {
    throw configurationError(
      "OAuth2 MCP auth requires issuer, resource, and introspection endpoint.",
    );
  }
  if (config.daemonMode === "mcp" && mcp.transport === "stdio") {
    throw configurationError("DISCRIPT_DAEMON_MODE=mcp requires an HTTP or HTTPS MCP transport.");
  }
  if (mcp.httpRedirect && (!mcp.httpPort || !mcp.httpsPort)) {
    throw configurationError(
      "DISCRIPT_MCP_HTTP_REDIRECT requires DISCRIPT_MCP_HTTP_PORT and DISCRIPT_MCP_HTTPS_PORT.",
    );
  }
  if (mcp.httpsPort && ((!mcp.tlsKeyFile && !mcp.tlsKey) || (!mcp.tlsCertFile && !mcp.tlsCert))) {
    throw configurationError(
      "An HTTPS MCP listener requires DISCRIPT_MCP_TLS_KEY_FILE and DISCRIPT_MCP_TLS_CERT_FILE.",
    );
  }
  const client = config.client ?? {};
  if (config.connectionMode === "mcp-client" && client.transport !== "stdio" && !client.url) {
    throw configurationError("DISCRIPT_CONNECTION_MODE=mcp-client requires DISCRIPT_CLIENT_URL.");
  }
  if (client.url) {
    try {
      const url = new URL(client.url);
      if (!["http:", "https:", "file:"].includes(url.protocol))
        throw new Error("unsupported protocol");
    } catch {
      throw configurationError("DISCRIPT_CLIENT_URL must be a valid HTTP, HTTPS, or file URL.");
    }
  }
  if (config.connectionMode === "mcp-client" && client.transport === "stdio" && !client.command) {
    throw configurationError("DISCRIPT_CLIENT_TRANSPORT=stdio requires DISCRIPT_CLIENT_COMMAND.");
  }
  return config;
}
