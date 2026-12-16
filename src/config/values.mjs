import "dotenv/config";

const DEFAULT_INTENTS = ["Guilds", "GuildMessages", "GuildMembers"];

const CONNECTION_MODES = ["direct", "daemon", "mcp-client"];

const DAEMON_MODES = ["socket", "mcp", "hybrid"];

const MCP_TRANSPORTS = ["stdio", "http", "https"];

const MCP_AUTH_MODES = ["none", "static", "bearer-passthrough", "oauth2"];

const MCP_CLIENT_TRANSPORTS = ["http", "https", "sse", "stdio"];

export {
  DEFAULT_INTENTS,
  CONNECTION_MODES,
  DAEMON_MODES,
  MCP_TRANSPORTS,
  MCP_AUTH_MODES,
  MCP_CLIENT_TRANSPORTS,
};
