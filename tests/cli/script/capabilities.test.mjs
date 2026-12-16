import subject from "../../../src/cli/script/capabilities.mjs";
import "../../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";
import { EventEmitter } from "node:events";
const executeInput = (await import("../../../src/cli/script.mjs")).default;
function runtime() {
  const client = new EventEmitter();
  return {
    client,
    waitForStop: () => new Promise(() => {}),
    shutdown: async () => {},
  };
}
test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});
describe("capabilities behavior", () => {
  test("exposes supported REST operations under discord.rest in REST mode", async () => {
    const active = runtime();
    const request = jest.fn(async () => [
      {
        id: "guild-1",
        name: "Test Guild",
      },
    ]);
    await expect(
      executeInput(
        {
          kind: "source",
          source: "discord.rest.guilds.list()",
        },
        {
          rest: true,
        },
        {
          runtime: active,
          token: "test-token",
          rest: {
            request,
          },
          stdout: () => {},
        },
      ),
    ).resolves.toEqual([
      {
        id: "guild-1",
        name: "Test Guild",
      },
    ]);
    expect(request).toHaveBeenCalledWith({
      method: "GET",
      fullRoute: ["", "users", "@me", "guilds"].join("/"),
    });
  });
  test("exposes hierarchical capability introspection to scripts", async () => {
    const active = runtime();
    await expect(
      executeInput(
        {
          kind: "source",
          source:
            '{write: capabilities.has("discord:write"), read: capabilities.has("discord:read"), admin: capabilities.has("discord:admin")}',
        },
        {},
        {
          runtime: active,
          capabilities: ["discord:admin"],
        },
      ),
    ).resolves.toEqual({
      write: true,
      read: true,
      admin: true,
    });
  });
  test("treats an empty capability list as the default unrestricted policy", async () => {
    const active = runtime();
    await expect(
      executeInput(
        {
          kind: "source",
          source:
            '{read: capabilities.has("discord:read"), write: capabilities.has("discord:write"), admin: capabilities.has("discord:admin")}',
        },
        {},
        {
          runtime: active,
          capabilities: [],
        },
      ),
    ).resolves.toEqual({
      read: true,
      write: true,
      admin: true,
    });
  });
});

test("resolves inherited capabilities and rejects missing permissions", () => {
  const capabilities = subject(["discord:admin"]);
  expect(capabilities.list()).toEqual(["discord:admin"]);
  expect(capabilities.has("discord:read")).toBe(true);
  expect(capabilities.has("discord:write")).toBe(true);
  expect(capabilities.has("unknown")).toBe(false);
  expect(capabilities.require("discord:admin")).toBe(true);
  expect(() => capabilities.require("discord:read")).toThrow("Capability required");
  expect(subject().has("any")).toBe(true);
  expect(subject(["discord:read"]).has("discord:write")).toBe(false);
});

test("lists the default set of capabilities", () => {
  expect(subject().list()).toEqual(["discord:read", "discord:write", "discord:admin"]);
});
