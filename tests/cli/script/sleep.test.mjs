import { expect, jest, test } from "@jest/globals";
import "../../../test-fixtures/setup-env.mjs";
import sleepWithSignal from "../../../src/cli/script/sleep.mjs";

test("rejects a cancelled sleep", async () => {
  jest.useFakeTimers();
  try {
    const controller = new AbortController();
    const pending = sleepWithSignal(100, controller.signal);
    controller.abort();
    await expect(pending).rejects.toMatchObject({ code: "EXECUTION_CANCELLED", exitCode: 130 });
    expect(jest.getTimerCount()).toBe(0);
  } finally {
    jest.useRealTimers();
  }
});

test("resolves a sleep without a signal", async () => {
  jest.useFakeTimers();
  try {
    const pending = sleepWithSignal(10);
    jest.advanceTimersByTime(10);
    await expect(pending).resolves.toBeUndefined();
  } finally {
    jest.useRealTimers();
  }
});
