import { expect, test } from "@jest/globals";
import "../../test-fixtures/setup-env.mjs";
import createClientConfig from "../../src/config/client.mjs";

test("reads client transport and command arguments", () => {
  expect(
    createClientConfig({
      DISCRIPT_CLIENT_TRANSPORT: "stdio",
      DISCRIPT_CLIENT_COMMAND: "node",
      DISCRIPT_CLIENT_ARGS: '["server.mjs"]',
      DISCRIPT_CLIENT_RECONNECT: "false",
    }),
  ).toMatchObject({
    transport: "stdio",
    command: "node",
    args: ["server.mjs"],
    reconnect: false,
  });
});

test("rejects invalid client arguments", () => {
  expect(() => createClientConfig({ DISCRIPT_CLIENT_ARGS: "{}" })).toThrow();
});
