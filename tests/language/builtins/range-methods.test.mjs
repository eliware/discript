import subject from "../../../src/language/builtins/range-methods.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("validates ranges and timeout durations", async () => {
  const api = subject({ clock: () => new Date("2030-01-01T00:00:00Z") });
  expect(api.range(3, 0, -1)).toEqual([3, 2, 1]);
  expect(api.range(3, 1)).toEqual([]);
  expect(api.range(1, 3, -1)).toEqual([]);
  expect(() => api.range(0, 3, 0)).toThrow("non-zero step");
  expect(() => api.range(10001)).toThrow("10000 item limit");
  expect(api.now()).toBe("2030-01-01T00:00:00.000Z");
  await expect(api.timeout(Promise.resolve(1), 0)).rejects.toMatchObject({
    code: "INVALID_ARGUMENT",
  });
});
