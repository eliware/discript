import { jest } from "@jest/globals";
import subject from "../../../src/mcp/client/run-remote-discript.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("executes remote scripts and closes the connection on discovery errors", async () => {
  const client = {
    listTools: jest.fn(async () => ({ tools: [{ name: "run_discript" }] })),
    listResources: jest.fn(async () => ({ resources: [] })),
    listPrompts: jest.fn(async () => ({ prompts: [] })),
    getInstructions: jest.fn(),
    callTool: jest.fn(async () => ({ structuredContent: { ok: true, value: 42 } })),
    close: jest.fn(),
  };
  const clientFactory = async () => client;
  await expect(
    subject(
      {},
      { source: "42", dryRun: true, force: true, rest: true, timeout: 1000, clientFactory },
    ),
  ).resolves.toMatchObject({ ok: true, value: 42 });
  expect(client.callTool).toHaveBeenCalledWith({
    name: "run_discript",
    arguments: { source: "42", dryRun: true, force: true, rest: true, timeout: 1000 },
  });
  await subject({}, { command: ["guilds", "list"], clientFactory });
  await subject(
    {},
    {
      command: ["messages", "send"],
      commandOptions: { channel: "1", content: "hello" },
      clientFactory,
    },
  );
  expect(client.callTool).toHaveBeenLastCalledWith({
    name: "run_discript",
    arguments: {
      command: ["messages", "send"],
      commandOptions: { channel: "1", content: "hello" },
      dryRun: false,
      force: false,
      rest: false,
    },
  });
  client.listTools.mockResolvedValueOnce({ tools: [] });
  await expect(subject({}, { clientFactory })).rejects.toMatchObject({
    code: "REMOTE_TOOL_UNAVAILABLE",
  });
  expect(client.close).toHaveBeenCalledTimes(4);
});

test("uses the default client factory and options", async () => {
  jest.resetModules();
  const client = {
    listTools: async () => ({ tools: [] }),
    listResources: async () => [],
    listPrompts: async () => [],
    close: jest.fn(),
  };
  client.listTools = async () => ({ tools: [{ name: "run_discript" }] });
  client.callTool = async () => ({ structuredContent: { ok: true, value: 1 } });
  jest.unstable_mockModule("../../../src/mcp/sdk-client.mjs", () => ({
    default: async () => client,
  }));
  const { default: run } = await import("../../../src/mcp/client/run-remote-discript.mjs");
  await expect(run({})).resolves.toMatchObject({ ok: true, value: 1 });
  expect(client.close).toHaveBeenCalledTimes(1);
});
