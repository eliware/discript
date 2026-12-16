import createBotApi from "../../src/discord/bot.mjs";
import "../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import createDiscordApi from "../../src/discord.mjs";

describe("bot identity", () => {
  test("returns normalized bot identity", () => {
    const api = createDiscordApi({
      user: { id: "bot-1", username: "Discript", tag: "Discript#0001" },
    });
    expect(api.bot.get()).toEqual({ id: "bot-1", username: "Discript", tag: "Discript#0001" });
  });

  test("reports unavailable identity clearly", () => {
    const api = createDiscordApi({});
    expect(() => api.bot.get()).toThrow(
      expect.objectContaining({ code: "BOT_IDENTITY_UNAVAILABLE" }),
    );
  });
});

test("normalizes missing bot tags", () => {
  const api = createBotApi({ client: { user: { id: "1", username: "bot" } } });
  expect(api.get()).toEqual({ id: "1", username: "bot", tag: null });
});
