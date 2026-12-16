import { jest } from "@jest/globals";
import subject from "../../../src/mcp/client/call-mcp-client.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("calls tools, reads resources, and gets prompts", async () => {
  const client = {
    callTool: jest.fn(async (value) => value),
    readResource: jest.fn(async (value) => value),
    getPrompt: jest.fn(async (value) => value),
    close: jest.fn(),
  };
  const clientFactory = async () => client;
  await expect(
    subject({}, { action: "call", name: "run", arguments: '{"a":1}', clientFactory }),
  ).resolves.toMatchObject({ result: { name: "run", arguments: { a: 1 } } });
  await expect(
    subject({}, { action: "read-resource", uri: "discript://help", clientFactory }),
  ).resolves.toMatchObject({ result: { uri: "discript://help" } });
  await expect(
    subject({}, { action: "get-prompt", name: "inventory", clientFactory }),
  ).resolves.toMatchObject({ result: { name: "inventory" } });
  await expect(subject({}, { action: "unknown", clientFactory })).rejects.toMatchObject({
    code: "INVALID_MCP_CLIENT_ACTION",
  });
  await expect(subject({}, { action: "call", arguments: "{", clientFactory })).rejects.toThrow();
  expect(client.close).toHaveBeenCalledTimes(5);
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
  const { default: run } = await import("../../../src/mcp/client/call-mcp-client.mjs");
  await expect(run({})).rejects.toMatchObject({ code: "INVALID_MCP_CLIENT_ACTION" });
  expect(client.close).toHaveBeenCalledTimes(1);
});
