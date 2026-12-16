import createGuildInvitesApi from "../../../src/discord/guild/invites.mjs";
import "../../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";

import createDiscordApi from "../../../src/discord.mjs";

describe("invite operations", () => {
  test("lists, creates, and deletes invites with safety controls", async () => {
    const createInvite = jest.fn(async (options) => ({
      code: "new",
      url: "https://discord.gg/new",
      channelId: "2",
      ...options,
    }));
    const deleteInvite = jest.fn(async () => undefined);
    const guild = {
      id: "1",
      channels: { cache: new Map([["2", { id: "2", createInvite }]]) },
      invites: {
        fetch: async () => new Map([["old", { code: "old", url: "x", uses: 2, channelId: "2" }]]),
      },
      members: { me: { permissions: { has: () => true } } },
    };
    const api = createDiscordApi(
      { guilds: { cache: new Map([["1", guild]]) }, invites: { delete: deleteInvite } },
      { yes: true },
    );
    await expect(api.guilds.get("1").invites.list()).resolves.toEqual([
      { code: "old", url: "x", uses: 2, channelId: "2" },
    ]);
    await expect(api.guilds.get("1").invites.create("2", { maxAge: 60 })).resolves.toMatchObject({
      code: "new",
      created: true,
    });
    expect(createInvite).toHaveBeenCalledWith({ maxAge: 60 });
    await expect(api.guilds.get("1").invites.delete("old")).resolves.toEqual({
      code: "old",
      deleted: true,
    });
    expect(deleteInvite).toHaveBeenCalledWith("old");
  });

  test("dry-run previews invite mutations without calling Discord", async () => {
    const createInvite = jest.fn();
    const deleteInvite = jest.fn();
    const guild = {
      id: "1",
      channels: { cache: new Map([["2", { createInvite }]]) },
      members: { me: { permissions: { has: () => true } } },
    };
    const api = createDiscordApi(
      { guilds: { cache: new Map([["1", guild]]) }, invites: { delete: deleteInvite } },
      { dryRun: true },
    );
    await expect(api.guilds.get("1").invites.create("2", { maxUses: 1 })).resolves.toMatchObject({
      dryRun: true,
    });
    await expect(api.guilds.get("1").invites.delete("old")).resolves.toMatchObject({
      dryRun: true,
    });
    expect(createInvite).not.toHaveBeenCalled();
    expect(deleteInvite).not.toHaveBeenCalled();
  });

  test("requires ManageGuild permission to delete invites", async () => {
    const deleteInvite = jest.fn();
    const guild = { id: "1", members: { me: { permissions: { has: () => false } } } };
    const api = createDiscordApi(
      { guilds: { cache: new Map([["1", guild]]) }, invites: { delete: deleteInvite } },
      { yes: true },
    );
    await expect(api.guilds.get("1").invites.delete("old")).rejects.toMatchObject({
      code: "MISSING_PERMISSION",
      exitCode: 5,
    });
  });
});

test("handles unsupported and guarded invite operations directly", async () => {
  const invite = { code: "abc", url: "https://discord.gg/abc" };
  const channel = { createInvite: jest.fn(async () => invite) };
  const guild = {
    channels: { cache: new Map([["1", channel]]) },
    invites: { fetch: jest.fn(async () => new Map([["abc", invite]])) },
  };
  const client = { invites: { delete: jest.fn() } };
  const deps = {
    guild,
    client,
    mapCache: (cache, fn) => [...cache.values()].map(fn),
    requirePermission: jest.fn(),
    requireApproval: jest.fn(),
  };
  const api = createGuildInvitesApi(deps);
  await expect(api.list()).resolves.toEqual([{ ...invite, uses: 0, channelId: null }]);
  await expect(api.create("1")).resolves.toMatchObject({
    code: "abc",
    channelId: "1",
    created: true,
  });
  await expect(api.delete("abc")).resolves.toMatchObject({ deleted: true });
  await expect(api.create("missing")).rejects.toMatchObject({ code: "INVITES_UNSUPPORTED" });
  const unsupported = createGuildInvitesApi({
    ...deps,
    guild: { channels: guild.channels },
    client: {},
  });
  await expect(unsupported.list()).rejects.toMatchObject({ code: "INVITES_UNSUPPORTED" });
  await expect(unsupported.delete("abc")).rejects.toMatchObject({ code: "INVITES_UNSUPPORTED" });
  const preview = createGuildInvitesApi({ ...deps, dryRun: true });
  await expect(preview.create("1")).resolves.toMatchObject({ dryRun: true });
  await expect(preview.delete("abc")).resolves.toMatchObject({ dryRun: true });
});
