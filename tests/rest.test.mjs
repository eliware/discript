import "../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";
import createDiscordRest from "../src/rest.mjs";

describe("REST transport", () => {
  test("creates a tokenized REST requester and forwards requests", async () => {
    const request = jest.fn(async () => ({ id: "1" }));
    const api = createDiscordRest({ token: "test-token", rest: { request } });
    await expect(api.request("/guilds/1")).resolves.toEqual({ id: "1" });
    expect(request).toHaveBeenCalledWith({ method: "GET", fullRoute: "/guilds/1" });
  });

  test("rejects without a token", () => {
    expect(() => createDiscordRest({ token: "" })).toThrow(
      expect.objectContaining({ code: "DISCORD_TOKEN_MISSING", exitCode: 4 }),
    );
  });
});

test("creates a Discord REST client when no requester is supplied", () => {
  const api = createDiscordRest({ token: "test-token" });
  expect(api.rest).toBeDefined();
});

test("loads the default token from configuration", () => {
  const previous = process.env.DISCORD_TOKEN;
  process.env.DISCORD_TOKEN = "test-token";
  try {
    expect(createDiscordRest().rest).toBeDefined();
  } finally {
    if (previous === undefined) delete process.env.DISCORD_TOKEN;
    else process.env.DISCORD_TOKEN = previous;
  }
});
