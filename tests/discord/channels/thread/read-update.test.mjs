import "../../../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";
import subject from "../../../../src/discord/channels/thread/read-update.mjs";
import createDiscordApi from "../../../../src/discord.mjs";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("creates, archives, and updates threads with safety checks", async () => {
  const thread = {
    id: "2",
    name: "topic",
    setArchived: jest.fn(),
    edit: jest.fn(async (settings) => ({ ...settings })),
  };
  const channel = {
    id: "1",
    threads: {
      cache: new Map([["2", thread]]),
      create: jest.fn(async ({ name }) => ({ id: "3", name })),
    },
  };
  const deps = {
    channel,
    mapCache: (cache, fn) => [...cache.values()].map(fn),
    requireChannelPermission: jest.fn(),
    requireApproval: jest.fn(),
  };
  const api = subject(deps);
  expect(api.list()).toEqual([{ id: "2", name: "topic", archived: false }]);
  await expect(api.create("new")).resolves.toEqual({ id: "3", name: "new", created: true });
  await expect(api.archive("2")).resolves.toEqual({ id: "2", archived: true });
  expect(thread.setArchived).toHaveBeenCalledWith(true);
  await expect(api.archive("missing")).rejects.toMatchObject({ code: "THREAD_NOT_FOUND" });
  await expect(api.update("2")).rejects.toMatchObject({ code: "NAME_REQUIRED" });
  await expect(api.update("2", { name: "updated" })).resolves.toEqual({
    id: "2",
    name: "updated",
    updated: true,
  });
  await expect(api.update("missing", { name: "updated" })).rejects.toMatchObject({
    code: "THREADS_UNSUPPORTED",
  });
  const preview = subject({ ...deps, dryRun: true });
  await expect(preview.create("new")).resolves.toMatchObject({ dryRun: true });
  await expect(preview.archive("2")).resolves.toMatchObject({ dryRun: true });
  await expect(preview.update("2", { name: "new" })).resolves.toMatchObject({ dryRun: true });
});

describe("thread capabilities", () => {
  test("lists, creates, and archives threads", async () => {
    const setArchived = jest.fn();
    const thread = {
      id: "3",
      name: "topic",
      archived: false,
      setArchived,
    };
    const channel = {
      id: "1",
      name: "general",
      type: 0,
      threads: {
        cache: new Map([["3", thread]]),
        create: jest.fn(async () => ({
          id: "4",
          name: "new",
        })),
      },
    };
    const api = createDiscordApi(
      {
        channels: {
          cache: new Map([["1", channel]]),
        },
      },
      {
        yes: true,
      },
    );
    expect(api.channels.get("1").threads.list()).toEqual([
      {
        id: "3",
        name: "topic",
        archived: false,
      },
    ]);
    await expect(api.channels.get("1").threads.create("new")).resolves.toMatchObject({
      id: "4",
      created: true,
    });
    await expect(api.channels.get("1").threads.archive("3")).resolves.toEqual({
      id: "3",
      archived: true,
    });
    expect(setArchived).toHaveBeenCalledWith(true);
  });
  test("rejects thread mutation without the matching permission", async () => {
    const channel = {
      id: "1",
      type: 0,
      guild: {
        members: {
          me: {
            permissions: {
              has: () => false,
            },
          },
        },
      },
      threads: {
        cache: new Map(),
        create: jest.fn(),
      },
    };
    const api = createDiscordApi(
      {
        channels: {
          cache: new Map([["1", channel]]),
        },
      },
      {
        yes: true,
      },
    );
    await expect(api.channels.get("1").threads.create("new")).rejects.toMatchObject({
      code: "MISSING_PERMISSION",
      exitCode: 5,
    });
  });
});
describe("channel organization and types", () => {
  test("updates and deletes threads and updates webhooks", async () => {
    const thread = {
      id: "30",
      name: "old",
      edit: jest.fn(async () => ({
        id: "30",
        name: "new",
      })),
      delete: jest.fn(),
    };
    const webhook = {
      id: "40",
      name: "old",
      edit: jest.fn(async () => ({
        id: "40",
        name: "new",
      })),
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
      threads: {
        cache: new Map([["30", thread]]),
      },
      fetchWebhooks: jest.fn(async () => new Map([["40", webhook]])),
    };
    const guild = {
      id: "1",
      channels: {
        cache: new Map([["10", channel]]),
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
    const api = createDiscordApi(client, {
      yes: true,
    });
    await expect(
      api.channels.get("10").threads.update("30", {
        name: "new",
      }),
    ).resolves.toMatchObject({
      updated: true,
      name: "new",
    });
    await expect(api.channels.get("10").threads.delete("30")).resolves.toEqual({
      id: "30",
      deleted: true,
    });
    await expect(
      api.channels.get("10").webhooks.update("40", {
        name: "new",
      }),
    ).resolves.toMatchObject({
      updated: true,
      name: "new",
    });
    expect(thread.edit).toHaveBeenCalledWith({
      name: "new",
    });
    expect(thread.delete).toHaveBeenCalled();
    expect(webhook.edit).toHaveBeenCalledWith({
      name: "new",
      reason: undefined,
    });
  });
});
