import subject from "../../../src/language/builtins/retry-methods.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("retries failures and validates bounded mapping", async () => {
  const api = subject();
  await expect(api.retry(null)).rejects.toMatchObject({ code: "INVALID_ARGUMENT" });
  await expect(api.retry(() => 1, 0)).rejects.toMatchObject({ code: "INVALID_ARGUMENT" });
  await expect(api.retry(() => 1, 1, -1)).rejects.toMatchObject({ code: "INVALID_ARGUMENT" });
  let attempts = 0;
  await expect(
    api.retry(
      async () => {
        attempts += 1;
        if (attempts === 1) throw new Error("retry");
        return attempts;
      },
      2,
      1,
    ),
  ).resolves.toBe(2);
  await expect(
    api.retry(async () => {
      throw new Error("failed");
    }, 1),
  ).rejects.toThrow("failed");
  await expect(api.mapLimit(null, 1, () => 1)).rejects.toMatchObject({ code: "INVALID_ARGUMENT" });
  await expect(api.mapLimit([], 1, null)).rejects.toMatchObject({ code: "INVALID_ARGUMENT" });
  await expect(api.mapLimit([], 0, () => 1)).rejects.toMatchObject({ code: "INVALID_ARGUMENT" });
  await expect(api.mapLimit([1, 2, 3], 2, async (n) => n * 2)).resolves.toEqual([2, 4, 6]);
  await expect(api.mapLimit([], 1, () => 1)).resolves.toEqual([]);
});
