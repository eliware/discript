import subject from "../../../src/discord/guild/emojis.mjs";
import "../../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";

describe("discord/guild-emojis", () => {
  test("module loads", async () => {
    await expect(import("../../../src/discord/guild/emojis.mjs")).resolves.toBeDefined();
  });
});

test("validates and manages guild emojis", async () => {
  const emoji = {
    id: "1",
    name: "wave",
    edit: jest.fn(async () => ({ id: "1", name: "hello", animated: true })),
    delete: jest.fn(),
  };
  const guild = { emojis: { cache: new Map([["1", emoji]]), create: jest.fn(async () => emoji) } };
  const deps = {
    guild,
    mapCache: (cache, fn) => [...cache.values()].map(fn),
    settingsReason: () => "test",
    requireApproval: jest.fn(),
    requirePermission: jest.fn(),
  };
  const api = subject(deps);
  expect(api.list()).toEqual([{ id: "1", name: "wave", animated: false }]);
  expect(api.get("1")).toMatchObject({ name: "wave" });
  expect(() => api.get("missing")).toThrow("Emoji not found");
  await expect(api.create()).rejects.toMatchObject({ code: "EMOJI_FIELDS_REQUIRED" });
  await expect(api.create({ name: "wave", attachment: "image" })).resolves.toMatchObject({
    created: true,
  });
  await expect(api.update("missing", { name: "x" })).rejects.toMatchObject({
    code: "EMOJI_NOT_FOUND",
  });
  await expect(api.update("1")).rejects.toMatchObject({ code: "NAME_REQUIRED" });
  await expect(api.update("1", { name: "hello" })).resolves.toMatchObject({
    updated: true,
    animated: true,
  });
  await expect(api.delete("missing")).rejects.toMatchObject({ code: "EMOJI_NOT_FOUND" });
  await expect(api.delete("1")).resolves.toMatchObject({ deleted: true });
  const preview = subject({ ...deps, dryRun: true });
  await expect(preview.create({ name: "wave", attachment: "image" })).resolves.toMatchObject({
    dryRun: true,
  });
  await expect(preview.update("1", { name: "hello" })).resolves.toMatchObject({ dryRun: true });
  await expect(preview.delete("1")).resolves.toMatchObject({ dryRun: true });
});

test("defaults an updated emoji to nonanimated", async () => {
  const emoji = { id: "1", edit: async () => ({ id: "1", name: "wave" }) };
  const api = subject({
    guild: { emojis: { cache: new Map([["1", emoji]]) } },
    requirePermission: () => {},
    requireApproval: () => {},
  });
  await expect(api.update("1", { name: "wave" })).resolves.toMatchObject({ animated: false });
});
