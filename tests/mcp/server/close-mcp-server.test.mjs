import { jest } from "@jest/globals";
import subject from "../../../src/mcp/server/close-mcp-server.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("closes a standalone server once", async () => {
  const server = { close: jest.fn(async () => {}) };
  await Promise.all([subject(server), subject(server)]);
  expect(server.close).toHaveBeenCalledTimes(1);
});
