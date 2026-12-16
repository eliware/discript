import "../../../../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";
import createDiscordApi from "../../../../../src/discord.mjs";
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
