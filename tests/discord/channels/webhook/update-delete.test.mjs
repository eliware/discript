import "../../../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";
import subject from "../../../../src/discord/channels/webhook/update-delete.mjs";
import createDiscordApi from "../../../../src/discord.mjs";

describe("Discord capability layer", () => {
  test("supports guarded channel webhook operations", async () => {
    const createWebhook = jest.fn(async (settings) => ({
      id: "w2",
      name: settings.name,
      channelId: "1",
      delete: jest.fn(),
    }));
    const fetchedWebhook = {
      id: "w1",
      name: "old",
      channelId: "1",
      delete: jest.fn(async () => undefined),
    };
    const channel = {
      id: "1",
      name: "general",
      type: 0,
      guild: { id: "g1", members: { me: { permissions: { has: () => true } } } },
      fetchWebhooks: jest.fn(async () => new Map([["w1", fetchedWebhook]])),
      createWebhook,
    };
    const client = {
      channels: { cache: new Map([["1", channel]]) },
      fetchWebhook: jest.fn(async () => fetchedWebhook),
    };
    const api = createDiscordApi(client, { yes: true });
    await expect(api.channels.get("1").webhooks.list()).resolves.toEqual([
      { id: "w1", name: "old", channelId: "1", type: null },
    ]);
    await expect(api.channels.get("1").webhooks.create("new")).resolves.toMatchObject({
      id: "w2",
      created: true,
    });
    await expect(api.channels.get("1").webhooks.delete("w1")).resolves.toEqual({
      id: "w1",
      deleted: true,
    });
    expect(createWebhook).toHaveBeenCalledWith({ name: "new", reason: undefined });
    expect(fetchedWebhook.delete).toHaveBeenCalledWith(undefined);
  });
  test("requires ManageWebhooks and previews webhook mutations", async () => {
    const channel = {
      id: "1",
      guild: { members: { me: { permissions: { has: () => false } } } },
      createWebhook: jest.fn(),
    };
    const denied = createDiscordApi(
      { channels: { cache: new Map([["1", channel]]) } },
      { yes: true },
    );
    await expect(denied.channels.get("1").webhooks.create("new")).rejects.toMatchObject({
      code: "MISSING_PERMISSION",
      exitCode: 5,
    });
    const preview = createDiscordApi(
      {
        channels: {
          cache: new Map([
            ["1", { ...channel, guild: { members: { me: { permissions: { has: () => true } } } } }],
          ]),
        },
      },
      { dryRun: true },
    );
    await expect(preview.channels.get("1").webhooks.create("new")).resolves.toMatchObject({
      dryRun: true,
      created: true,
    });
  });
});

test("updates and deletes webhooks with approval and previews", async () => {
  const webhook = { id: "2", name: "hook", edit: jest.fn(async () => webhook), delete: jest.fn() };
  const deps = {
    channel: { id: "1" },
    client: { fetchWebhook: jest.fn(async () => webhook) },
    requireChannelPermission: jest.fn(),
    requireApproval: jest.fn(),
  };
  const api = subject(deps);
  await expect(api.update("2")).rejects.toMatchObject({ code: "NAME_REQUIRED" });
  await expect(api.update("2", { name: "new" })).resolves.toMatchObject({ updated: true });
  await expect(api.delete("2")).resolves.toMatchObject({ deleted: true });
  const preview = subject({ ...deps, dryRun: true });
  await expect(preview.update("2", { name: "new" })).resolves.toMatchObject({ dryRun: true });
  await expect(preview.delete("2")).resolves.toMatchObject({ dryRun: true });
  const unsupported = subject({ ...deps, client: {} });
  await expect(unsupported.update("2", { name: "new" })).rejects.toMatchObject({
    code: "WEBHOOKS_UNSUPPORTED",
  });
  await expect(unsupported.delete("2")).rejects.toMatchObject({ code: "WEBHOOKS_UNSUPPORTED" });
});

function channelCollection(entries) {
  const cache = new Map(entries);
  cache.map = (callback) => [...cache.values()].map(callback);
  return cache;
}
describe("channel organization and types", () => {
  test("exercises fallback values and every optional mutation shape", async () => {
    const edit = jest.fn(async (changes) => ({
      ...changes,
    }));
    const webhook = {
      edit: jest.fn(async () => ({})),
      delete: jest.fn(),
    };
    const thread = {
      edit: jest.fn(async () => ({})),
      delete: jest.fn(),
    };
    const channel = {
      id: "10",
      type: 0,
      guild: {
        members: {
          me: {
            permissions: {
              has: () => true,
            },
          },
        },
      },
      edit,
      fetchWebhooks: jest.fn(async () => new Map([["w", webhook]])),
      permissionOverwrites: {
        cache: new Map(),
        edit: jest.fn(async () => ({
          id: "r",
          allow: {
            toArray: () => [],
          },
          deny: {
            toArray: () => [],
          },
        })),
        delete: jest.fn(),
      },
      threads: {
        cache: new Map([["t", thread]]),
      },
      send: jest.fn(),
    };
    const guild = {
      id: "1",
      channels: {
        cache: channelCollection([["10", channel]]),
        create: jest.fn(async (settings) => settings),
      },
      roles: {
        cache: new Map(),
      },
      members: {
        me: {
          permissions: {
            has: () => true,
          },
        },
      },
    };
    const client = {
      guilds: {
        cache: new Map([["1", guild]]),
      },
      channels: {
        cache: new Map([["10", channel]]),
      },
      fetchWebhook: jest.fn(async () => webhook),
    };
    const target = createDiscordApi(client, {
      yes: true,
    }).channels.get("10");
    await target.update(
      {
        name: "x",
        topic: undefined,
      },
      {},
    );
    await target.webhooks.update("w", {
      name: "x",
    });
    await target.permissions.set("r", {
      allow: ["ViewChannel"],
    });
    await target.permissions.set("r", {
      deny: ["SendMessages"],
    });
    await expect(target.permissions.delete()).rejects.toMatchObject({
      code: "TARGET_REQUIRED",
    });
    await target.threads.update("t", {
      name: "x",
    });
    await target.threads.update(
      "t",
      {
        name: "x",
      },
      {},
    );
    expect(edit).toHaveBeenCalled();
  });
});
