import subject from "../../../src/errors/sanitize/details.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("formats primitive error details", () => {
  expect(subject(undefined)).toBeUndefined();
  expect(subject(null)).toEqual({ value: "null" });
  expect(subject(42)).toEqual({ value: "42" });
  expect(subject({ token: "secret" })).toBeUndefined();
});
