import "dotenv/config";
import { DEFAULT_INTENTS } from "./config/values.mjs";

export default function parseIntents(value) {
  const raw = String(value ?? "").trim();
  return raw
    ? raw
        .split(",")
        .map((name) => name.trim())
        .filter(Boolean)
    : [...DEFAULT_INTENTS];
}

export { default as loadConfig } from "./config/load-config.mjs";
export { default as redactedConfig } from "./config/redacted/config.mjs";
export { default as validateConfig } from "./config/validate-config.mjs";
export { default as requireTestGuild } from "./config/require-test-guild.mjs";
export {
  DEFAULT_INTENTS,
  CONNECTION_MODES,
  DAEMON_MODES,
  MCP_TRANSPORTS,
  MCP_AUTH_MODES,
  MCP_CLIENT_TRANSPORTS,
} from "./config/values.mjs";
