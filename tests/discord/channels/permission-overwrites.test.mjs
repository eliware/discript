import "../../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";
import subject from "../../../src/discord/channels/permission-overwrites.mjs";
import createDiscordApi from "../../../src/discord.mjs";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("manages permission overwrites and previews changes", async () => {
  const edit = jest.fn(async (id) => ({ id, type: 1 }));
  const remove = jest.fn();
  const channel = { id: "1", permissionOverwrites: { cache: new Map(), edit, delete: remove } };
  const deps = {
    channel,
    mapCache: () => [],
    normalizeOverwrite: (value) => value,
    requireChannelPermission: jest.fn(),
    requireApproval: jest.fn(),
  };
  const api = subject(deps).permissions;
  expect(api.list()).toEqual([]);
  await expect(api.set()).rejects.toMatchObject({ code: "TARGET_REQUIRED" });
  await expect(api.set("2")).rejects.toMatchObject({ code: "PERMISSIONS_REQUIRED" });
  await expect(api.set("2", { allow: ["ViewChannel"] }, { reason: "test" })).resolves.toMatchObject(
    { id: "2", updated: true },
  );
  expect(edit).toHaveBeenCalledWith("2", { allow: ["ViewChannel"] }, { reason: "test" });
  await expect(api.delete()).rejects.toMatchObject({ code: "TARGET_REQUIRED" });
  await expect(api.delete("2")).resolves.toMatchObject({ deleted: true });
  const preview = subject({ ...deps, dryRun: true }).permissions;
  await expect(preview.set("2", { deny: [] })).resolves.toMatchObject({ dryRun: true, deny: [] });
  await expect(preview.delete("2")).resolves.toMatchObject({ dryRun: true });
  const unsupported = subject({ ...deps, channel: { id: "1" } }).permissions;
  await expect(unsupported.set("2", { allow: [] })).rejects.toMatchObject({
    code: "PERMISSIONS_UNSUPPORTED",
  });
  await expect(unsupported.delete("2")).rejects.toMatchObject({ code: "PERMISSIONS_UNSUPPORTED" });
});

function channelCollection(entries) {
  const cache = new Map(entries);
  cache.map = (callback) => [...cache.values()].map(callback);
  return cache;
}
describe("extracted behavior", () => {
  test("previews every guild-channel mutation without Discord calls", async () => {
    const methods = {
      edit: jest.fn(),
      delete: jest.fn(),
      send: jest.fn(),
      createWebhook: jest.fn(),
      permissionEdit: jest.fn(),
      permissionDelete: jest.fn(),
      threadCreate: jest.fn(),
      threadArchive: jest.fn(),
      threadEdit: jest.fn(),
      threadDelete: jest.fn(),
    };
    const channel = {
      id: "10",
      name: "general",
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
      edit: methods.edit,
      delete: methods.delete,
      send: methods.send,
      fetchWebhooks: jest.fn(async () => new Map()),
      createWebhook: methods.createWebhook,
      permissionOverwrites: {
        cache: new Map(),
        edit: methods.permissionEdit,
        delete: methods.permissionDelete,
      },
      threads: {
        cache: new Map(),
        create: methods.threadCreate,
      },
    };
    const guild = {
      id: "1",
      channels: {
        cache: channelCollection([["10", channel]]),
        create: jest.fn(),
      },
      members: {
        me: {
          permissions: {
            has: () => true,
          },
        },
      },
      roles: {
        cache: new Map(),
      },
    };
    const api = createDiscordApi(
      {
        guilds: {
          cache: new Map([["1", guild]]),
        },
        channels: {
          cache: new Map([["10", channel]]),
        },
      },
      {
        dryRun: true,
      },
    );
    const target = api.guilds.get("1").channels.get("10");
    await expect(
      api.guilds.get("1").channels.create("new", {
        type: "voice",
        parent: "20",
        position: 3,
      }),
    ).resolves.toMatchObject({
      dryRun: true,
      parentId: "20",
      position: 3,
    });
    await expect(
      target.update({
        name: "preview",
      }),
    ).resolves.toMatchObject({
      dryRun: true,
      updated: true,
    });
    await expect(target.send("hello")).resolves.toMatchObject({
      dryRun: true,
      content: "hello",
    });
    await expect(target.webhooks.create("hook")).resolves.toMatchObject({
      dryRun: true,
      created: true,
    });
    await expect(
      target.webhooks.update("w1", {
        name: "hook",
      }),
    ).resolves.toMatchObject({
      dryRun: true,
      updated: true,
    });
    await expect(target.webhooks.delete("w1")).resolves.toMatchObject({
      dryRun: true,
      deleted: true,
    });
    await expect(
      target.permissions.set("r1", {
        allow: ["ViewChannel"],
      }),
    ).resolves.toMatchObject({
      dryRun: true,
      updated: true,
    });
    await expect(target.permissions.delete("r1")).resolves.toMatchObject({
      dryRun: true,
      deleted: true,
    });
    await expect(target.threads.create("topic")).resolves.toMatchObject({
      dryRun: true,
      created: true,
    });
    await expect(target.threads.archive("t1")).resolves.toMatchObject({
      dryRun: true,
      archived: true,
    });
    await expect(
      target.threads.update("t1", {
        name: "topic",
      }),
    ).resolves.toMatchObject({
      dryRun: true,
      updated: true,
    });
    await expect(target.threads.delete("t1")).resolves.toMatchObject({
      dryRun: true,
      deleted: true,
    });
    for (const method of Object.values(methods)) expect(method).not.toHaveBeenCalled();
  });
});
describe("extracted behavior", () => {
  test("covers omitted optional values and permission branches", async () => {
    const webhook = {
      edit: jest.fn(async () => ({})),
      delete: jest.fn(),
    };
    const thread = {
      id: "30",
      name: "old",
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
      edit: jest.fn(async () => ({
        id: "10",
        name: "x",
        type: 0,
      })),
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
        cache: new Map([["30", thread]]),
      },
      fetchWebhooks: jest.fn(async () => new Map([["40", webhook]])),
    };
    const guild = {
      id: "1",
      channels: {
        cache: channelCollection([["10", channel]]),
        create: jest.fn(async () => ({
          id: "11",
          name: "x",
          type: 0,
        })),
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
    const api = createDiscordApi(
      {
        guilds: {
          cache: new Map([["1", guild]]),
        },
        channels: {
          cache: new Map([["10", channel]]),
        },
        fetchWebhook: jest.fn(async () => webhook),
      },
      {
        yes: true,
      },
    );
    await api.guilds.get("1").channels.create("x");
    await api.channels.get("10").update(
      {
        name: "x",
      },
      undefined,
    );
    await api.channels.get("10").webhooks.update("40", {
      name: "x",
    });
    await api.channels.get("10").permissions.set("r", {
      deny: ["SendMessages"],
    });
    await api.channels.get("10").permissions.delete("r");
    await api.channels.get("10").threads.update("30", {
      name: "x",
    });
  });
});
