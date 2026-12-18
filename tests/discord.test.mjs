import "../test-fixtures/setup-env.mjs";

import { describe, expect, test, jest } from "@jest/globals";

import createDiscordApi from "../src/discord.mjs";

describe("Discord capability layer", () => {
  test("exposes the supplied REST adapter", async () => {
    const request = jest.fn(async () => ({ id: "1" }));
    const api = createDiscordApi({}, { rest: { request } });
    await expect(api.rest.guilds.get("1").info()).resolves.toEqual({ id: "1" });
    expect(request).toHaveBeenCalledWith("/guilds/1");
  });

  test("requires approval for message sends", async () => {
    const api = createDiscordApi({
      channels: { cache: new Map([["1", { id: "1", name: "general", type: 0 }]]) },
    });
    await expect(api.channels.get("1").send("hello")).rejects.toMatchObject({
      code: "CONFIRMATION_REQUIRED",
    });
  });
  test("supports dry-run message sends", async () => {
    const send = jest.fn();
    const api = createDiscordApi(
      { channels: { cache: new Map([["1", { id: "1", name: "general", type: 0, send }]]) } },
      { dryRun: true },
    );
    await expect(api.channels.get("1").send("hello")).resolves.toEqual({
      dryRun: true,
      channelId: "1",
      content: "hello",
    });
    expect(send).not.toHaveBeenCalled();
  });
  test("updates channels with approval and dry-run support", async () => {
    const edit = jest.fn(async (changes) => ({ id: "1", name: changes.name, type: 0 }));
    const channel = { id: "1", name: "general", type: 0, edit };
    const api = createDiscordApi({ channels: { cache: new Map([["1", channel]]) } }, { yes: true });
    await expect(api.channels.get("1").update({ name: "renamed" })).resolves.toMatchObject({
      updated: true,
      name: "renamed",
    });
    expect(edit).toHaveBeenCalledWith({ name: "renamed" }, undefined);
    const preview = createDiscordApi(
      { channels: { cache: new Map([["1", channel]]) } },
      { dryRun: true },
    );
    await expect(preview.channels.get("1").update({ topic: "preview" })).resolves.toMatchObject({
      dryRun: true,
      topic: "preview",
    });
  });
  test("guards channel updates with ManageChannels", async () => {
    const channel = {
      id: "1",
      name: "general",
      type: 0,
      guild: { members: { me: { permissions: { has: () => false } } } },
      edit: jest.fn(),
    };
    const api = createDiscordApi({ channels: { cache: new Map([["1", channel]]) } }, { yes: true });
    await expect(api.channels.get("1").update({ name: "blocked" })).rejects.toMatchObject({
      code: "MISSING_PERMISSION",
      exitCode: 5,
    });
  });
  test("supports guarded emoji and sticker lifecycle operations", async () => {
    const emojiEdit = jest.fn(async (settings) => ({
      id: "e2",
      name: settings.name,
      animated: false,
    }));
    const emojiDelete = jest.fn(async () => undefined);
    const stickerEdit = jest.fn(async (settings) => ({
      id: "s2",
      name: settings.name,
      description: settings.description,
    }));
    const stickerDelete = jest.fn(async () => undefined);
    const emojiCreate = jest.fn(async (settings) => ({
      id: "e2",
      name: settings.name,
      animated: false,
    }));
    const stickerCreate = jest.fn(async (settings) => ({
      id: "s2",
      name: settings.name,
      description: settings.description,
    }));
    const guild = {
      id: "1",
      members: { me: { permissions: { has: () => true } } },
      emojis: {
        cache: new Map([["e1", { id: "e1", name: "old", edit: emojiEdit, delete: emojiDelete }]]),
        create: emojiCreate,
      },
      stickers: {
        cache: new Map([
          [
            "s1",
            { id: "s1", name: "old", description: "old", edit: stickerEdit, delete: stickerDelete },
          ],
        ]),
        create: stickerCreate,
      },
    };
    const api = createDiscordApi({ guilds: { cache: new Map([["1", guild]]) } }, { yes: true });
    await expect(
      api.guilds.get("1").emojis.create({ name: "new", attachment: "/tmp/a.png" }),
    ).resolves.toMatchObject({ created: true });
    await expect(api.guilds.get("1").emojis.get("e1").name).toBe("old");
    await expect(
      api.guilds.get("1").emojis.update("e1", { name: "updated" }),
    ).resolves.toMatchObject({ updated: true });
    await expect(api.guilds.get("1").emojis.delete("e1")).resolves.toEqual({
      id: "e1",
      deleted: true,
    });
    await expect(
      api.guilds.get("1").stickers.create({ name: "new", file: "/tmp/a.png", tags: "😀" }),
    ).resolves.toMatchObject({ created: true });
    await expect(
      api.guilds.get("1").stickers.update("s1", { name: "updated" }),
    ).resolves.toMatchObject({ updated: true });
    await expect(api.guilds.get("1").stickers.delete("s1")).resolves.toEqual({
      id: "s1",
      deleted: true,
    });
    expect(emojiCreate).toHaveBeenCalledWith({
      attachment: "/tmp/a.png",
      name: "new",
      reason: undefined,
    });
    expect(stickerCreate).toHaveBeenCalledWith({
      file: "/tmp/a.png",
      name: "new",
      description: undefined,
      tags: "😀",
      reason: undefined,
    });
  });
  test("previews expression mutations without calling Discord", async () => {
    const emojiCreate = jest.fn();
    const stickerCreate = jest.fn();
    const guild = {
      id: "1",
      members: { me: { permissions: { has: () => true } } },
      emojis: { cache: new Map([["e1", { id: "e1", name: "old" }]]), create: emojiCreate },
      stickers: { cache: new Map([["s1", { id: "s1", name: "old" }]]), create: stickerCreate },
    };
    const api = createDiscordApi({ guilds: { cache: new Map([["1", guild]]) } }, { dryRun: true });
    await expect(
      api.guilds.get("1").emojis.create({ name: "new", attachment: "/tmp/a.png" }),
    ).resolves.toMatchObject({ dryRun: true });
    await expect(
      api.guilds.get("1").stickers.create({ name: "new", file: "/tmp/a.png", tags: "😀" }),
    ).resolves.toMatchObject({ dryRun: true });
    expect(emojiCreate).not.toHaveBeenCalled();
    expect(stickerCreate).not.toHaveBeenCalled();
  });
  test("requires ManageExpressions for expression mutations", async () => {
    const guild = {
      id: "1",
      members: { me: { permissions: { has: () => false } } },
      emojis: { cache: new Map([["e1", { id: "e1", name: "old" }]]), create: jest.fn() },
      stickers: { cache: new Map([["s1", { id: "s1", name: "old" }]]), create: jest.fn() },
    };
    const api = createDiscordApi({ guilds: { cache: new Map([["1", guild]]) } }, { yes: true });
    await expect(
      api.guilds.get("1").emojis.create({ name: "new", attachment: "/tmp/a.png" }),
    ).rejects.toMatchObject({ code: "MISSING_PERMISSION", exitCode: 5 });
    await expect(
      api.guilds.get("1").stickers.create({ name: "new", file: "/tmp/a.png", tags: "😀" }),
    ).rejects.toMatchObject({ code: "MISSING_PERMISSION", exitCode: 5 });
  });
  test("fails closed when Discord permission state is unavailable", async () => {
    const guild = {
      id: "1",
      members: { me: undefined },
      emojis: { cache: new Map(), create: jest.fn() },
    };
    const api = createDiscordApi({ guilds: { cache: new Map([["1", guild]]) } }, { yes: true });
    await expect(
      api.guilds.get("1").emojis.create({ name: "new", attachment: "/tmp/a.png" }),
    ).rejects.toMatchObject({ code: "MISSING_PERMISSION", exitCode: 5 });
  });
  test("supports guarded channel permission overwrites", async () => {
    const overwriteEdit = jest.fn(async (id, changes) => ({
      id,
      type: 0,
      allow: { toArray: () => changes.allow ?? [] },
      deny: { toArray: () => changes.deny ?? [] },
    }));
    const overwriteDelete = jest.fn(async () => undefined);
    const channel = {
      id: "1",
      guild: { members: { me: { permissions: { has: () => true } } } },
      permissionOverwrites: {
        cache: new Map([
          [
            "2",
            {
              id: "2",
              type: 1,
              allow: { toArray: () => ["ViewChannel"] },
              deny: { toArray: () => [] },
            },
          ],
        ]),
        edit: overwriteEdit,
        delete: overwriteDelete,
      },
    };
    const api = createDiscordApi({ channels: { cache: new Map([["1", channel]]) } }, { yes: true });
    expect(api.channels.get("1").permissions.list()).toEqual([
      { id: "2", type: 1, allow: ["ViewChannel"], deny: [] },
    ]);
    await expect(
      api.channels.get("1").permissions.set("2", { allow: ["SendMessages"], deny: [] }),
    ).resolves.toMatchObject({ channelId: "1", id: "2", updated: true });
    await expect(api.channels.get("1").permissions.delete("2")).resolves.toEqual({
      channelId: "1",
      targetId: "2",
      deleted: true,
    });
    expect(overwriteEdit).toHaveBeenCalledWith(
      "2",
      { allow: ["SendMessages"], deny: [] },
      { reason: undefined },
    );
  });
  test("requires ManageChannels and previews permission overwrites", async () => {
    const channel = {
      id: "1",
      guild: { members: { me: { permissions: { has: () => false } } } },
      permissionOverwrites: { cache: new Map(), edit: jest.fn() },
    };
    const denied = createDiscordApi(
      { channels: { cache: new Map([["1", channel]]) } },
      { yes: true },
    );
    await expect(
      denied.channels.get("1").permissions.set("2", { allow: ["ViewChannel"] }),
    ).rejects.toMatchObject({ code: "MISSING_PERMISSION", exitCode: 5 });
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
    await expect(
      preview.channels.get("1").permissions.set("2", { allow: ["ViewChannel"] }),
    ).resolves.toMatchObject({ dryRun: true, targetId: "2", updated: true });
  });
});

test("loads voice support once and reports missing messages", async () => {
  jest.resetModules();
  const getVoiceConnection = jest.fn(() => undefined);
  jest.unstable_mockModule("@discordjs/voice", () => ({ getVoiceConnection }));
  const { default: createApi } = await import("../src/discord.mjs");
  const channel = {
    id: "1",
    messages: {
      fetch: jest.fn(async () => {
        throw new Error("missing");
      }),
    },
  };
  const api = createApi({ channels: { cache: new Map([["1", channel]]) } });
  await expect(api.voice.status("1")).resolves.toMatchObject({ connected: false });
  await expect(api.voice.status("1")).resolves.toMatchObject({ connected: false });
  await expect(api.messages.get("missing", "2")).rejects.toMatchObject({
    code: "CHANNEL_NOT_FOUND",
  });
  await expect(api.messages.get("1", "2")).rejects.toMatchObject({ code: "MESSAGE_NOT_FOUND" });
});

test("uses string reasons for Discord sticker deletion", async () => {
  const remove = jest.fn();
  const sticker = { id: "s1", delete: remove };
  const guild = { id: "1", stickers: { cache: new Map([["s1", sticker]]) } };
  const api = createDiscordApi({ guilds: { cache: new Map([["1", guild]]) } }, { yes: true });
  await api.guilds.get("1").stickers.delete("s1", { reason: 42 });
  expect(remove).toHaveBeenCalledWith("42");
});
