import createMcpConfig from "./mcp.mjs";
import createClientConfig from "./client.mjs";
import "dotenv/config";
import parseIntents from "../config.mjs";
import enumValue from "./enum-value.mjs";
import stringValue from "./string-value.mjs";
import listValue from "./list-value.mjs";
import { CONNECTION_MODES, DAEMON_MODES } from "./values.mjs";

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
  return {
    token: token || null,
    testGuild: testGuild || null,
    intents,
    capabilities,
    connectionMode,
    daemonMode,
    socketPath: stringValue(env.DISCRIPT_SOCKET_PATH, null),
    mcp: createMcpConfig(env),
    client: createClientConfig(env),
  };
}
