import subject from "../../../src/language/builtins/length-methods.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("validates string and collection helpers", () => {
  const api = subject();
  expect(api.length(null)).toBe(0);
  expect(api.length(undefined)).toBe(0);
  expect(api.length({ a: 1 })).toBe(1);
  expect(api.length("abc")).toBe(3);
  expect(() => api.length(1)).toThrow("length()");
  expect(() => api.keys(null)).toThrow("keys()");
  expect(() => api.values(null)).toThrow("values()");
  expect(api.split("ab")).toEqual(["a", "b"]);
  expect(() => api.split(1)).toThrow("split()");
  expect(api.join(["a", "b"])).toBe("ab");
  expect(() => api.join(null)).toThrow("join()");
  expect(() => api.includes(1, 2)).toThrow("includes()");
  expect(() => api.lower(1)).toThrow("lower()");
  expect(() => api.upper(null)).toThrow("upper()");
});
