import enumValue from "./enum-value.mjs";
import stringValue from "./string-value.mjs";
import numberValue from "./number-value.mjs";
import booleanValue from "./boolean-value.mjs";
import headersValue from "./headers-value.mjs";
import jsonArrayValue from "./json-array-value.mjs";
import { MCP_CLIENT_TRANSPORTS } from "./values.mjs";

export default function createClientConfig(env) {
  const clientTransport = enumValue(
    env.DISCRIPT_CLIENT_TRANSPORT,
    MCP_CLIENT_TRANSPORTS,
    "http",
    "DISCRIPT_CLIENT_TRANSPORT",
  );
  return {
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
  };
}
