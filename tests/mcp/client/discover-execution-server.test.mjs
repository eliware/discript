import subject from "../../../src/mcp/client/discover-execution-server.mjs";
import { expect, test } from "@jest/globals";
import { jest } from "@jest/globals";

test("lists each optional resource once", async () => {
  const client = {
    listTools: async () => ({ tools: [{ name: "run_discript" }] }),
    listResources: jest.fn(async () => ({ resources: [] })),
    listPrompts: jest.fn(async () => ({ prompts: [] })),
  };
  await subject(client, {});
  expect(client.listResources).toHaveBeenCalledTimes(1);
  expect(client.listPrompts).toHaveBeenCalledTimes(1);
});

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});
