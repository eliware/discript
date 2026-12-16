import subject from "../../../src/mcp/client/discover-execution-server.mjs";
import { expect, test } from "@jest/globals";
import { jest } from "@jest/globals";

test("executes discovery without requesting optional resources or prompts", async () => {
  const client = {
    listTools: async () => ({ tools: [{ name: "run_discript" }] }),
    listResources: jest.fn(async () => ({ resources: [] })),
    listPrompts: jest.fn(async () => ({ prompts: [] })),
  };
  await subject(client, {});
  expect(client.listResources).not.toHaveBeenCalled();
  expect(client.listPrompts).not.toHaveBeenCalled();
});

test("rejects a server without the execution tool", async () => {
  await expect(subject({ listTools: async () => ({ tools: [] }) }, {})).rejects.toMatchObject({
    code: "REMOTE_TOOL_UNAVAILABLE",
  });
});

test("finds the execution tool on later pages and stops repeated cursors", async () => {
  const listTools = jest
    .fn()
    .mockResolvedValueOnce({ tools: [], nextCursor: "next" })
    .mockResolvedValueOnce({ tools: [{ name: "run_discript" }] });
  await subject({ listTools }, {});
  expect(listTools).toHaveBeenLastCalledWith({ cursor: "next" });
  await expect(
    subject(
      {
        listTools: async () => ({ tools: [], nextCursor: "repeat" }),
      },
      {},
    ),
  ).rejects.toMatchObject({ code: "REMOTE_TOOL_UNAVAILABLE" });
});

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});
