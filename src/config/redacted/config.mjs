import "dotenv/config";
import loadConfig from "../load-config.mjs";
import redact from "../redact.mjs";
import redactedHeaders from "./headers.mjs";

export default function redactedConfig(config = loadConfig()) {
  return {
    ...config,
    token: redact(config.token),
    mcp: {
      ...config.mcp,
      authToken: redact(config.mcp.authToken),
      oauthClientSecret: redact(config.mcp.oauthClientSecret),
      tlsKey: redact(config.mcp.tlsKey),
      tlsCert: redact(config.mcp.tlsCert),
      tlsCa: redact(config.mcp.tlsCa),
    },
    client: {
      ...config.client,
      token: redact(config.client.token),
      headers: redactedHeaders(config.client.headers),
    },
  };
}
