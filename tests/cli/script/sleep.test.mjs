import { expect, jest, test } from "@jest/globals";
import "../../../test-fixtures/setup-env.mjs";
import sleepWithSignal from "../../../src/cli/script/sleep.mjs";
import { getEventListeners } from "node:events";

test("releases abort listeners after a sleep and rejects an aborted signal", async () => {
  const controller = new AbortController();
  await sleepWithSignal(1, controller.signal);
  expect(getEventListeners(controller.signal, "abort")).toHaveLength(0);
  controller.abort();
  await expect(sleepWithSignal(1, controller.signal)).rejects.toMatchObject({
    code: "EXECUTION_CANCELLED",
  });
});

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
