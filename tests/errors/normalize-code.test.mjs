import subject from "../../src/errors/normalize-code.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("normalizes codes from errors and Discord responses", () => {
  expect(subject({ code: "CUSTOM" })).toBe("CUSTOM");
  expect(subject({ code: "" })).toBe("DISCRIPT_ERROR");
  expect(subject({ code: 50013 })).toBe("DISCORD_API_ERROR");
  expect(subject({ name: "DiscordAPIError" })).toBe("DISCORD_API_ERROR");
  expect(subject({ name: "HTTPError" })).toBe("DISCORD_API_ERROR");
  expect(subject(null)).toBe("DISCRIPT_ERROR");
});
