import "../../../../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";
import createDiscordApi from "../../../../../src/discord.mjs";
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
import "../../../../../test-fixtures/setup-env.mjs";
import {
  describe as describeExtracted,
  jest as jestExtracted,
  test as testExtracted,
} from "@jest/globals";
import createDiscordApiExtracted from "../../../../../src/discord.mjs";
function channelCollectionExtracted(entries) {
  const cache = new Map(entries);
  cache.map = (callback) => [...cache.values()].map(callback);
  return cache;
}
describeExtracted("extracted behavior", () => {
  testExtracted("covers omitted optional values and permission branches", async () => {
    const webhook = {
      edit: jestExtracted.fn(async () => ({})),
      delete: jestExtracted.fn(),
    };
    const thread = {
      id: "30",
      name: "old",
      edit: jestExtracted.fn(async () => ({})),
      delete: jestExtracted.fn(),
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
      edit: jestExtracted.fn(async () => ({
        id: "10",
        name: "x",
        type: 0,
      })),
      permissionOverwrites: {
        cache: new Map(),
        edit: jestExtracted.fn(async () => ({
          id: "r",
          allow: {
            toArray: () => [],
          },
          deny: {
            toArray: () => [],
          },
        })),
        delete: jestExtracted.fn(),
      },
      threads: {
        cache: new Map([["30", thread]]),
      },
      fetchWebhooks: jestExtracted.fn(async () => new Map([["40", webhook]])),
    };
    const guild = {
      id: "1",
      channels: {
        cache: channelCollectionExtracted([["10", channel]]),
        create: jestExtracted.fn(async () => ({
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
    const api = createDiscordApiExtracted(
      {
        guilds: {
          cache: new Map([["1", guild]]),
        },
        channels: {
          cache: new Map([["10", channel]]),
        },
        fetchWebhook: jestExtracted.fn(async () => webhook),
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
