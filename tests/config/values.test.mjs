import * as subject from "../../src/config/values.mjs";
import { expect, test } from "@jest/globals";

test("exports the module values", () => {
  expect(Object.keys(subject)).toEqual([
    "CONNECTION_MODES",
    "DAEMON_MODES",
    "DEFAULT_INTENTS",
    "MCP_AUTH_MODES",
    "MCP_CLIENT_TRANSPORTS",
    "MCP_TRANSPORTS",
  ]);
});
