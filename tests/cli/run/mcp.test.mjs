import { expect, jest, test } from "@jest/globals";
import "../../../test-fixtures/setup-env.mjs";

const start = jest.fn(async (options) => options);
jest.unstable_mockModule("../../../src/mcp/server/start-mcp-server.mjs", () => ({
  default: start,
}));
const { default: runMcp } = await import("../../../src/cli/run/mcp.mjs");

test("starts the MCP server with the requested transport", async () => {
  await expect(runMcp({ stdio: true })).resolves.toMatchObject({ stdio: true });
  await expect(runMcp({})).resolves.toMatchObject({ stdio: false });
});
