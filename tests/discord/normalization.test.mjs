import "../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";

describe("discord/normalization", () => {
  test("module loads", async () => {
    await expect(import("../../src/discord/normalization.mjs")).resolves.toBeDefined();
  });
});

test("normalizes cached Discord values and optional fields", () => {
  return import("../../src/discord/normalization.mjs").then(({ default: normalize }) => {
    const api = normalize();
    expect(api.mapCache(new Map([["1", 3]]), (value) => value * 2)).toEqual([6]);
    expect(api.mapCache({ map: (fn) => [fn(4)] }, (value) => value * 2)).toEqual([8]);
    expect(api.mapCache(null, () => 1)).toEqual([]);
    expect(api.normalizeChannel({ id: "1", name: "general", type: 0 })).toEqual({
      id: "1",
      name: "general",
      type: 0,
    });
    expect(api.normalizeChannel({ id: "1", parentId: null, position: 0 })).toMatchObject({
      parentId: null,
      position: 0,
    });
    expect(api.normalizeChannel({ id: "1", parentId: "2", position: null })).toMatchObject({
      parentId: "2",
      position: null,
    });
    expect(api.normalizeMessage({ id: "3", channelId: "1" })).toEqual({
      id: "3",
      channelId: "1",
      content: null,
    });
    expect(api.normalizeWebhook({ id: "4" })).toEqual({
      id: "4",
      name: null,
      channelId: null,
      type: null,
    });
    expect(api.normalizeOverwrite({ id: "5", allow: { toArray: () => ["ViewChannel"] } })).toEqual({
      id: "5",
      type: null,
      allow: ["ViewChannel"],
      deny: [],
    });
  });
});

test("normalizes absent overwrite permission arrays", () => {
  return import("../../src/discord/normalization.mjs").then(({ default: normalize }) => {
    expect(normalize().normalizeOverwrite({ id: "1" })).toEqual({
      id: "1",
      type: null,
      allow: [],
      deny: [],
    });
  });
});
