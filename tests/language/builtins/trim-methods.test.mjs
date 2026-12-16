import subject from "../../../src/language/builtins/trim-methods.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("rejects non-string trim input", () => {
  const api = subject({ LANGUAGE_VERSION: "1.0", parseVersion: () => ({ major: 1, minor: 0 }) });
  expect(() => api.trim(null)).toThrow("trim() expects a string.");
});
