import "../../../../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";
import createDiscordApi from "../../../../../src/discord.mjs";
import createGuildChannelsApi from "../../../../../src/discord/guild/channels.mjs";
function directChannels({ guild, client = {}, dryRun = false } = {}) {
  return createGuildChannelsApi({
    guild,
    client,
    dryRun,
    mapCache: (cache, normalize) => (cache ? [...cache.values()].map(normalize) : []),
    normalizeChannel: (value) => ({
      id: value.id,
      name: value.name,
      type: value.type,
    }),
    normalizeMessage: (value) => value,
    normalizeWebhook: (value) => ({
      id: value.id,
      name: value.name,
    }),
    normalizeOverwrite: (value) => value,
    requireApproval: () => undefined,
    requirePermission: () => undefined,
    requireChannelPermission: () => undefined,
  });
}
describe("channel organization and types", () => {
  test("creates text, voice, and category channels with parent and position", async () => {
    const create = jest.fn(async (settings) => ({
      id: String(create.mock.calls.length + 10),
      name: settings.name,
      type: settings.type,
      parentId: settings.parent ?? null,
      position: settings.position ?? null,
    }));
    const guild = {
      id: "1",
      channels: {
        cache: new Map(),
        create,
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
          cache: new Map(),
        },
      },
      {
        yes: true,
      },
    );
    await expect(
      api.guilds.get("1").channels.create("Information", {
        type: "category",
        position: 1,
      }),
    ).resolves.toMatchObject({
      type: 4,
      position: 1,
    });
    await expect(
      api.guilds.get("1").channels.create("Lounge", {
        type: "voice",
        parent: "11",
        position: 2,
      }),
    ).resolves.toMatchObject({
      type: 2,
      parentId: "11",
      position: 2,
    });
    await expect(
      api.guilds.get("1").channels.create("general", {
        type: "text",
        parent: "11",
        position: 3,
      }),
    ).resolves.toMatchObject({
      type: 0,
      parentId: "11",
      position: 3,
    });
    expect(create).toHaveBeenNthCalledWith(1, {
      name: "Information",
      type: 4,
      position: 1,
    });
    expect(create).toHaveBeenNthCalledWith(2, {
      name: "Lounge",
      type: 2,
      parent: "11",
      position: 2,
    });
  });
  test("moves, sorts, and uncategorizes an existing channel", async () => {
    const edit = jest.fn(async (changes) => ({
      id: "10",
      name: "general",
      type: 0,
      parentId: changes.parent ?? null,
      position: changes.position ?? 0,
    }));
    const channel = {
      id: "10",
      name: "general",
      type: 0,
      parentId: "11",
      position: 5,
      edit,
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
        cache: new Map([["10", channel]]),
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
    await expect(
      api.guilds.get("1").channels.get("10").update({
        parent: "20",
        position: 2,
      }),
    ).resolves.toMatchObject({
      parent: "20",
      position: 2,
    });
    await expect(
      api.guilds.get("1").channels.get("10").update({
        uncategorized: true,
      }),
    ).resolves.toMatchObject({
      parent: null,
    });
    expect(edit).toHaveBeenNthCalledWith(
      1,
      {
        parent: "20",
        position: 2,
      },
      undefined,
    );
    expect(edit).toHaveBeenNthCalledWith(
      2,
      {
        parent: null,
      },
      undefined,
    );
  });
  test("rejects unsupported channel types", async () => {
    const guild = {
      id: "1",
      channels: {
        cache: new Map(),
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
      },
      {
        yes: true,
      },
    );
    await expect(
      api.guilds.get("1").channels.create("unknown", {
        type: "forum",
      }),
    ).rejects.toMatchObject({
      code: "CHANNEL_TYPE_INVALID",
      exitCode: 2,
    });
  });
  test("covers omitted arguments and explicit fallback branches directly", async () => {
    const channel = {
      id: "10",
      type: 0,
      edit: jest.fn(async (changes) => ({
        id: "10",
        ...changes,
      })),
      guild: {},
      permissionOverwrites: {
        cache: new Map(),
      },
      threads: {
        cache: new Map(),
      },
    };
    const guild = {
      id: "1",
      channels: {
        cache: new Map([["10", channel]]),
        create: jest.fn(async (settings) => settings),
      },
    };
    const client = {
      fetchWebhook: jest.fn(async () => ({
        edit: jest.fn(),
        delete: jest.fn(),
      })),
    };
    const api = directChannels({
      guild,
      client,
      dryRun: true,
    });
    await expect(
      api.create("null-parent", {
        parent: null,
      }),
    ).resolves.toMatchObject({
      dryRun: true,
      parentId: null,
    });
    const target = api.get("10");
    await expect(
      target.update({
        name: "x",
        topic: "plain",
      }),
    ).resolves.toMatchObject({
      topic: "plain",
    });
    await expect(target.update()).rejects.toMatchObject({
      code: "CHANNEL_FIELDS_REQUIRED",
    });
    await expect(target.webhooks.update("w")).rejects.toMatchObject({
      code: "NAME_REQUIRED",
    });
    await expect(target.threads.update("t")).rejects.toMatchObject({
      code: "NAME_REQUIRED",
    });
  });
});
