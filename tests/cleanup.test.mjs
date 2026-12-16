import { expect, test } from "@jest/globals";
import runCleanups from "../src/cleanup.mjs";

test("runs remaining cleanup after a failure", async () => {
  const calls = [];
  const failure = new Error("cleanup failed");
  await expect(
    runCleanups([
      () => {
        throw failure;
      },
      () => calls.push("released"),
    ]),
  ).rejects.toBe(failure);
  expect(calls).toEqual(["released"]);
  await expect(runCleanups([])).resolves.toBeUndefined();
});
