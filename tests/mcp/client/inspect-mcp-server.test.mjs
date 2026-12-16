import { jest } from "@jest/globals";
import subject from "../../../src/mcp/client/inspect-mcp-server.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("lists each MCP capability and closes the client after failures", async () => {
  const client = {
    listTools: jest.fn(async () => ["tool"]),
    listResources: jest.fn(async () => ["resource"]),
    listPrompts: jest.fn(async () => ["prompt"]),
    close: jest.fn(),
  };
  const clientFactory = async () => client;
  const config = {};
  await expect(subject(config, { action: "tools", clientFactory })).resolves.toMatchObject({
    tools: ["tool"],
  });
  await expect(subject(config, { action: "resources", clientFactory })).resolves.toMatchObject({
    resources: ["resource"],
  });
  await expect(subject(config, { action: "prompts", clientFactory })).resolves.toMatchObject({
    prompts: ["prompt"],
  });
  await expect(subject(config, { clientFactory })).resolves.toMatchObject({
    tools: ["tool"],
    resources: ["resource"],
    prompts: ["prompt"],
  });
  await expect(subject(config, { action: "unknown", clientFactory })).rejects.toMatchObject({
    code: "INVALID_MCP_CLIENT_ACTION",
  });
  client.listTools.mockRejectedValueOnce(new Error("failed"));
  await expect(subject(config, { action: "tools", clientFactory })).rejects.toThrow("failed");
  expect(client.close).toHaveBeenCalledTimes(6);
});

test("uses the default client factory and options", async () => {
  jest.resetModules();
  const client = {
    listTools: async () => ({ tools: [] }),
    listResources: async () => [],
    listPrompts: async () => [],
    close: jest.fn(),
  };
  jest.unstable_mockModule("../../../src/mcp/sdk-client.mjs", () => ({
    default: async () => client,
  }));
  const { default: run } = await import("../../../src/mcp/client/inspect-mcp-server.mjs");
  await expect(run({})).resolves.toMatchObject({ tools: { tools: [] } });
  expect(client.close).toHaveBeenCalledTimes(1);
});
