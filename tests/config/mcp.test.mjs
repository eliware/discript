import { expect, test } from "@jest/globals";
import "../../test-fixtures/setup-env.mjs";
import createMcpConfig from "../../src/config/mcp.mjs";

test("reads server transport and authentication settings", () => {
  expect(
    createMcpConfig({
      DISCRIPT_MCP_TRANSPORT: "https",
      DISCRIPT_MCP_AUTH_MODE: "static",
      DISCRIPT_MCP_PORT: "9000",
    }),
  ).toMatchObject({ transport: "https", authMode: "static", port: 9000 });
});

test("rejects an unknown server authentication mode", () => {
  expect(() => createMcpConfig({ DISCRIPT_MCP_AUTH_MODE: "invalid" })).toThrow();
});
