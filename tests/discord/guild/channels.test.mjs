import "../../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";
import createDiscordApi from "../../../src/discord.mjs";
function channelCollection(entries) {
  const cache = new Map(entries);
  cache.map = (callback) => [...cache.values()].map(callback);
  return cache;
}
describe("channel organization and types", () => {
  test("covers guild channel list, lookup, topic updates, and deletion", async () => {
    const edit = jest.fn(async (changes) => ({
      id: "10",
      name: changes.name ?? "general",
      type: 0,
      topic: changes.topic ?? null,
    }));
    const remove = jest.fn(async () => undefined);
    const channel = {
      id: "10",
      name: "general",
      type: 0,
      topic: null,
      edit,
      delete: remove,
      guild: {
        members: {
          me: {
            permissions: {
              has: () => true,
            },
          },
        },
      },
    };
    const guild = {
      id: "1",
      channels: {
        cache: channelCollection([["10", channel]]),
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
        yes: true,
      },
    );
    expect(api.guilds.get("1").channels.list()).toEqual([
      {
        id: "10",
        name: "general",
        type: 0,
        topic: null,
      },
    ]);
    await expect(
      api.guilds.get("1").channels.get("10").update({
        topic: null,
      }),
    ).resolves.toMatchObject({
      updated: true,
      topic: null,
    });
    await expect(api.channels.get("10").delete()).resolves.toEqual({
      id: "10",
      deleted: true,
    });
    expect(remove).toHaveBeenCalledWith();
  });

  test("executes every guild-channel live operation and forwards settings", async () => {
    const webhook = {
      id: "w1",
      name: "old",
      channelId: "10",
      edit: jest.fn(async (settings) => ({
        id: "w1",
        name: settings.name,
      })),
      delete: jest.fn(async () => undefined),
    };
    const thread = {
      id: "t1",
      name: "old",
      archived: false,
      setArchived: jest.fn(async () => undefined),
      edit: jest.fn(async (settings) => ({
        id: "t1",
        name: settings.name,
      })),
      delete: jest.fn(async () => undefined),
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
      fetchWebhooks: jest.fn(async () => new Map([["w1", webhook]])),
      createWebhook: jest.fn(async (settings) => ({
        id: "w2",
        name: settings.name,
        channelId: "10",
      })),
      permissionOverwrites: {
        cache: new Map([
          [
            "r1",
            {
              id: "r1",
              type: 0,
              allow: {
                toArray: () => ["ViewChannel"],
              },
              deny: {
                toArray: () => [],
              },
            },
          ],
        ]),
        edit: jest.fn(async (id, changes) => ({
          id,
          type: 0,
          allow: {
            toArray: () => changes.allow ?? [],
          },
          deny: {
            toArray: () => changes.deny ?? [],
          },
        })),
        delete: jest.fn(async () => undefined),
      },
      threads: {
        cache: new Map([["t1", thread]]),
        create: jest.fn(async (settings) => ({
          id: "t2",
          name: settings.name,
        })),
      },
      send: jest.fn(async (content) => ({
        id: "m1",
        channelId: "10",
        content,
        author: {
          id: "bot",
          username: "bot",
        },
      })),
    };
    const guildCreate = jest.fn(async (settings) => ({
      id: "11",
      name: settings.name,
      type: settings.type,
    }));
    const guild = {
      id: "1",
      channels: {
        cache: channelCollection([["10", channel]]),
        create: guildCreate,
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
    }).guilds.get("1").channels;
    const existing = target.get("10");
    await expect(
      target.create("voice", {
        type: 2,
        category: null,
        position: 4,
      }),
    ).resolves.toMatchObject({
      id: "11",
      type: 2,
    });
    await expect(existing.webhooks.list()).resolves.toHaveLength(1);
    await expect(existing.webhooks.create("new")).resolves.toMatchObject({
      id: "w2",
      created: true,
    });
    await expect(
      existing.webhooks.update("w1", {
        name: "updated",
      }),
    ).resolves.toMatchObject({
      updated: true,
      name: "updated",
    });
    await expect(existing.webhooks.delete("w1")).resolves.toEqual({
      id: "w1",
      deleted: true,
    });
    expect(existing.permissions.list()).toHaveLength(1);
    await expect(
      existing.permissions.set("r1", {
        allow: ["SendMessages"],
      }),
    ).resolves.toMatchObject({
      updated: true,
    });
    await expect(existing.permissions.delete("r1")).resolves.toMatchObject({
      deleted: true,
    });
    expect(existing.threads.list()).toEqual([
      {
        id: "t1",
        name: "old",
        archived: false,
      },
    ]);
    await expect(existing.threads.create("new")).resolves.toMatchObject({
      id: "t2",
      created: true,
    });
    await expect(existing.threads.archive("t1")).resolves.toEqual({
      id: "t1",
      archived: true,
    });
    await expect(
      existing.threads.update("t1", {
        name: "updated",
      }),
    ).resolves.toMatchObject({
      updated: true,
    });
    await expect(existing.threads.delete("t1")).resolves.toEqual({
      id: "t1",
      deleted: true,
    });
    await expect(existing.send("hello")).resolves.toMatchObject({
      id: "m1",
      content: "hello",
    });
  });
});
