import "../../../../../test-fixtures/setup-env.mjs";

import { describe, expect, jest, test } from "@jest/globals";

import createDiscordApi from "../../../../../src/discord.mjs";

import createGuildChannelsApi from "../../../../../src/discord/guild/channels.mjs";

function channelCollection(entries) {
  const cache = new Map(entries);
  cache.map = (callback) => [...cache.values()].map(callback);
  return cache;
}

function directChannels({ guild, client = {}, dryRun = false } = {}) {
  return createGuildChannelsApi({
    guild,
    client,
    dryRun,
    mapCache: (cache, normalize) => (cache ? [...cache.values()].map(normalize) : []),
    normalizeChannel: (value) => ({ id: value.id, name: value.name, type: value.type }),
    normalizeMessage: (value) => value,
    normalizeWebhook: (value) => ({ id: value.id, name: value.name }),
    normalizeOverwrite: (value) => value,
    requireApproval: () => undefined,
    requirePermission: () => undefined,
    requireChannelPermission: () => undefined,
  });
}

describe("channel organization and types", () => {
  test("covers direct channel API option branches", async () => {
    const webhook = { id: "w", name: "old", edit: jest.fn(async () => ({})), delete: jest.fn() };
    const thread = {
      id: "t",
      name: "old",
      edit: jest.fn(async () => ({})),
      delete: jest.fn(),
      setArchived: jest.fn(),
    };
    const channel = {
      id: "10",
      name: "general",
      type: 0,
      edit: jest.fn(async (changes) => ({ id: "10", ...changes })),
      fetchWebhooks: jest.fn(async () => new Map([["w", webhook]])),
      createWebhook: jest.fn(async (settings) => ({ id: "w2", ...settings })),
      permissionOverwrites: {
        cache: new Map(),
        edit: jest.fn(async () => ({})),
        delete: jest.fn(),
      },
      threads: {
        cache: new Map([["t", thread]]),
        create: jest.fn(async (settings) => ({ id: "t2", ...settings })),
      },
      send: jest.fn(async (content) => ({ content })),
    };
    const guild = {
      id: "1",
      channels: {
        cache: new Map([["10", channel]]),
        create: jest.fn(async (settings) => ({ id: "11", ...settings })),
      },
    };
    const api = directChannels({
      channel,
      guild,
      client: { fetchWebhook: jest.fn(async () => webhook) },
    });
    await api.create("default");
    await api.create("parent-null", { parent: null });
    await api.create("positioned", { position: 2 });
    const target = api.get("10");
    await target.update({ name: "x", topic: undefined });
    await target.update({ name: "x" }, undefined);
    await target.update({ name: "x", topic: null, uncategorized: true, position: 1 });
    await target.webhooks.update("w", { name: "x" });
    await target.permissions.set("r", { allow: ["ViewChannel"] });
    await target.permissions.set("r", { deny: ["SendMessages"] });
    await expect(target.permissions.set("r")).rejects.toMatchObject({
      code: "PERMISSIONS_REQUIRED",
    });
    await expect(target.permissions.delete()).rejects.toMatchObject({ code: "TARGET_REQUIRED" });
    await target.threads.update("t", { name: "x" });
    await target.threads.update("t", { name: "x" }, undefined);
    await target.threads.update("t", { name: "x" }, {});
    expect(target.threads.list()).toHaveLength(1);
  });
  test("covers optional channel and operation settings", async () => {
    const edit = jest.fn(async (changes) => ({
      id: "10",
      name: changes.name ?? "general",
      type: 0,
    }));
    const create = jest.fn(async (settings) => ({
      id: "11",
      name: settings.name,
      type: settings.type,
    }));
    const channel = {
      id: "10",
      name: "general",
      type: 0,
      edit,
      send: jest.fn(async () => ({ id: "m", channelId: "10", content: "x" })),
      guild: { members: { me: { permissions: { has: () => true } } } },
      permissionOverwrites: {
        cache: new Map(),
        edit: jest.fn(async () => ({
          id: "r",
          allow: { toArray: () => [] },
          deny: { toArray: () => [] },
        })),
        delete: jest.fn(),
      },
      threads: { cache: new Map(), create: jest.fn(async () => ({ id: "t", name: "t" })) },
    };
    const guild = {
      id: "1",
      channels: { cache: channelCollection([["10", channel]]), create },
      members: { me: { permissions: { has: () => true } } },
      roles: { cache: new Map() },
    };
    const api = createDiscordApi(
      {
        guilds: { cache: new Map([["1", guild]]) },
        channels: { cache: new Map([["10", channel]]) },
      },
      { yes: true },
    );
    await expect(
      api.guilds.get("1").channels.create("plain", { type: undefined }),
    ).resolves.toMatchObject({ type: 0 });
    await expect(
      api.guilds.get("1").channels.create("numeric", { type: 0 }),
    ).resolves.toMatchObject({ type: 0 });
    await expect(
      api.guilds.get("1").channels.create("preview", { dryRun: true }),
    ).resolves.toMatchObject({ dryRun: true });
    await expect(
      api.channels
        .get("10")
        .update(
          { name: "renamed", topic: "topic", category: "20", position: "3" },
          { dryRun: true },
        ),
    ).resolves.toMatchObject({
      dryRun: true,
      name: "renamed",
      topic: "topic",
      parent: "20",
      position: 3,
    });
    await expect(api.channels.get("10").send("x", { dryRun: true })).resolves.toMatchObject({
      dryRun: true,
    });
    expect(api.channels.get("10").permissions.list()).toEqual([]);
    expect(api.channels.get("10").threads.list()).toEqual([]);
  });

  test("covers null and absent optional channel collections", async () => {
    const channel = {
      id: "10",
      type: 0,
      guild: { members: { me: { permissions: { has: () => true } } } },
      edit: jest.fn(async (changes) => ({ id: "10", name: changes.name ?? "x", type: 0 })),
      threads: undefined,
      permissionOverwrites: undefined,
    };
    const guild = {
      id: "1",
      channels: {
        cache: channelCollection([["10", channel]]),
        create: jest.fn(async (settings) => ({
          id: "11",
          name: settings.name,
          type: settings.type,
        })),
      },
      roles: { cache: new Map() },
      members: { me: { permissions: { has: () => true } } },
    };
    const api = createDiscordApi(
      {
        guilds: { cache: new Map([["1", guild]]) },
        channels: { cache: new Map([["10", channel]]) },
      },
      { yes: true },
    );
    const target = api.channels.get("10");
    await api.guilds.get("1").channels.create("uncategorized", { parent: null, position: 0 });
    await target.update({ name: "preview", topic: undefined }, { dryRun: true });
    await expect(target.update()).rejects.toMatchObject({ code: "CHANNEL_FIELDS_REQUIRED" });
    await expect(target.webhooks.update("40")).rejects.toMatchObject({ code: "NAME_REQUIRED" });
    await expect(target.permissions.set("r")).rejects.toMatchObject({
      code: "PERMISSIONS_REQUIRED",
    });
    await expect(target.permissions.delete()).rejects.toMatchObject({ code: "TARGET_REQUIRED" });
    await expect(target.threads.update("30")).rejects.toMatchObject({ code: "NAME_REQUIRED" });
    expect(target.threads.list()).toEqual([]);
    expect(target.permissions.list()).toEqual([]);
  });
  test("reports guild-channel validation and unsupported-operation errors", async () => {
    const permission = { members: { me: { permissions: { has: () => true } } } };
    const base = {
      id: "10",
      type: 0,
      guild: permission,
      threads: { cache: new Map() },
      permissionOverwrites: { cache: new Map() },
    };
    const guild = {
      id: "1",
      channels: { cache: channelCollection([["10", base]]), create: jest.fn() },
      members: { me: { permissions: { has: () => true } } },
      roles: { cache: new Map() },
    };
    const api = createDiscordApi(
      { guilds: { cache: new Map([["1", guild]]) }, channels: { cache: new Map([["10", base]]) } },
      { yes: true },
    );
    const target = api.guilds.get("1").channels.get("10");
    expect(() => api.guilds.get("1").channels.get("missing")).toThrow(
      expect.objectContaining({ code: "CHANNEL_NOT_FOUND" }),
    );
    await expect(target.update({})).rejects.toMatchObject({ code: "CHANNEL_FIELDS_REQUIRED" });
    await expect(target.update({ name: "x" })).rejects.toMatchObject({
      code: "CHANNELS_UNSUPPORTED",
    });
    await expect(target.webhooks.list()).rejects.toMatchObject({ code: "WEBHOOKS_UNSUPPORTED" });
    await expect(target.webhooks.create("")).rejects.toMatchObject({ code: "NAME_REQUIRED" });
    await expect(target.webhooks.create("x")).rejects.toMatchObject({
      code: "WEBHOOKS_UNSUPPORTED",
    });
    await expect(target.webhooks.update("w", {})).rejects.toMatchObject({ code: "NAME_REQUIRED" });
    await expect(target.webhooks.update("w", { name: "x" })).rejects.toMatchObject({
      code: "WEBHOOKS_UNSUPPORTED",
    });
    await expect(target.webhooks.delete("w")).rejects.toMatchObject({
      code: "WEBHOOKS_UNSUPPORTED",
    });
    await expect(target.permissions.set("", { allow: [] })).rejects.toMatchObject({
      code: "TARGET_REQUIRED",
    });
    await expect(target.permissions.set("r", {})).rejects.toMatchObject({
      code: "PERMISSIONS_REQUIRED",
    });
    await expect(target.permissions.set("r", { allow: [] })).rejects.toMatchObject({
      code: "PERMISSIONS_UNSUPPORTED",
    });
    await expect(target.permissions.delete("r")).rejects.toMatchObject({
      code: "PERMISSIONS_UNSUPPORTED",
    });
    await expect(target.threads.archive("missing")).rejects.toMatchObject({
      code: "THREAD_NOT_FOUND",
    });
    await expect(target.threads.update("t", {})).rejects.toMatchObject({ code: "NAME_REQUIRED" });
    await expect(target.threads.update("t", { name: "x" })).rejects.toMatchObject({
      code: "THREADS_UNSUPPORTED",
    });
    await expect(target.threads.delete("t")).rejects.toMatchObject({ code: "THREADS_UNSUPPORTED" });
    await expect(
      api.guilds.get("1").channels.create("bad", { type: "forum" }),
    ).rejects.toMatchObject({ code: "CHANNEL_TYPE_INVALID" });
  });
});
