import "../../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";

describe("command dispatcher", () => {
  test("handles catalog commands without connecting", async () =>
    expect(executeDirectCommand(["commands", "list"], {})).resolves.toEqual(expect.any(Array)));
});

describe("command dispatcher boundaries", () => {
  test("returns a dry-run preview before creating a runtime", async () => {
    const runtime = { client: {}, shutdown: jest.fn() };
    await expect(
      executeDirectCommand(
        ["channels", "create"],
        { dry_run: true, guild: "1", name: "preview" },
        { runtime },
      ),
    ).resolves.toMatchObject({ dryRun: true });
    expect(runtime.shutdown).not.toHaveBeenCalled();
  });

  test("reports unknown commands with suggestions and always cleans owned runtimes", async () => {
    const shutdown = jest.fn();
    await expect(
      executeDirectCommand(["guilds", "lst"], {}, { runtime: { client: {}, shutdown } }),
    ).rejects.toMatchObject({
      code: "UNKNOWN_COMMAND",
      details: { suggestions: expect.any(Array) },
    });
    expect(shutdown).not.toHaveBeenCalled();
  });

  test("returns a guild list from an injected runtime", async () => {
    const channel = { id: "10", name: "general", type: 0 };
    const channels = new Map([["10", channel]]);
    channels.map = (callback) => [...channels.values()].map(callback);
    const guild = { id: "1", name: "Test Guild", channels: { cache: channels } };
    const runtime = {
      client: {
        guilds: { cache: new Map([["1", guild]]) },
        channels: { cache: new Map([["10", channel]]) },
      },
      shutdown: jest.fn(),
    };
    await expect(
      executeDirectCommand(["channels", "list"], { guild: "1" }, { runtime }),
    ).resolves.toEqual([{ id: "10", name: "general", type: 0 }]);
    expect(runtime.shutdown).not.toHaveBeenCalled();
  });
});

const request = jest.fn(async (route, options) => ({ route, options }));
const shutdown = jest.fn();
jest.unstable_mockModule("../../../src/rest.mjs", () => ({ default: () => ({ request }) }));
jest.unstable_mockModule("../../../src/runtime.mjs", () => ({
  default: async () => ({ client: {}, shutdown }),
}));
const { default: executeDirectCommand } = await import("../../../src/cli/commands/index.mjs");
test("validates dry-run targets when REST is requested", async () => {
  const runtime = { client: { channels: { cache: new Map() } } };
  await expect(
    executeDirectCommand(
      ["channels", "delete"],
      { dry_run: true, validate: true, rest: true, channel: "missing" },
      { runtime },
    ),
  ).rejects.toMatchObject({ code: "CHANNEL_NOT_FOUND" });
  await expect(
    executeDirectCommand(
      ["channels", "get"],
      { dry_run: true, validate: true, rest: true, channel: "missing" },
      { runtime },
    ),
  ).rejects.toMatchObject({ code: "CHANNEL_NOT_FOUND" });
  expect(request).not.toHaveBeenCalled();
});
test("routes REST reads and mutations without starting a gateway", async () => {
  await expect(executeDirectCommand(["guilds", "get"])).rejects.toMatchObject({
    code: "GUILD_REQUIRED",
  });
  await expect(executeDirectCommand(["guilds", "list"])).resolves.toMatchObject({
    route: ["", "users", "@me", "guilds"].join("/"),
  });
  await expect(executeDirectCommand(["guilds", "get"], { guild: "1" })).resolves.toMatchObject({
    route: "/guilds/1",
  });
  await expect(executeDirectCommand(["channels", "list"], { rest: true })).rejects.toMatchObject({
    code: "GUILD_REQUIRED",
  });
  await expect(executeDirectCommand(["channels", "get"], { rest: true })).rejects.toMatchObject({
    code: "CHANNEL_REQUIRED",
  });
  await expect(
    executeDirectCommand(["channels", "list"], { rest: true, guild: "1" }),
  ).resolves.toMatchObject({ route: "/guilds/1/channels" });
  await expect(
    executeDirectCommand(["channels", "get"], { rest: true, channel: "2" }),
  ).resolves.toMatchObject({ route: "/channels/2" });
  await expect(
    executeDirectCommand(["messages", "send"], { rest: true, channel: "2", content: "hello" }),
  ).resolves.toMatchObject({ route: "/channels/2/messages" });
  await expect(
    executeDirectCommand(["roles", "list"], { rest: true, guild: "1" }),
  ).resolves.toMatchObject({ route: "/guilds/1/roles" });
});

test("closes owned runtimes on command failure", async () => {
  shutdown.mockClear();
  await expect(executeDirectCommand(["unknown", "command"])).rejects.toMatchObject({
    code: "UNKNOWN_COMMAND",
  });
  expect(shutdown).toHaveBeenCalledTimes(1);
});

test("falls back to runtime dispatch for unknown REST commands", async () => {
  await expect(
    executeDirectCommand(["unknown"], { rest: true }, { runtime: { client: {} } }),
  ).rejects.toMatchObject({ code: "UNKNOWN_COMMAND" });
});
