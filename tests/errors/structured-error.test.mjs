import subject from "../../src/errors/structured-error.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("formats errors with safe details and explicit exit codes", () => {
  expect(
    subject({
      message: "DISCORD_TOKEN=secret",
      code: "FORBIDDEN",
      exitCode: 9,
      details: { message: "Bearer abc", token: "hidden" },
    }),
  ).toEqual({
    error: "DISCORD_TOKEN=[redacted]",
    code: "FORBIDDEN",
    exitCode: 9,
    details: { message: "Bearer [redacted]" },
  });
  expect(
    subject({
      message: "failed",
      code: 50013,
      status: 403,
      method: "GET",
      path: "/test",
      retryAfter: 2,
    }),
  ).toEqual({
    error: "failed",
    code: "DISCORD_API_ERROR",
    exitCode: 5,
    details: { discordCode: 50013, status: 403, method: "GET", path: "/test", retryAfter: 2 },
  });
  expect(subject("failure")).toEqual({ error: "failure", code: "DISCRIPT_ERROR", exitCode: 1 });
  expect(subject({ code: "PARSE_ERROR" }).exitCode).toBe(3);
  expect(subject({ code: "NAME_REQUIRED" }).exitCode).toBe(2);
});
