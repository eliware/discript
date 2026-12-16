import { expect, jest, test } from "@jest/globals";
import "../../../test-fixtures/setup-env.mjs";
import createTimerRegistration from "../../../src/cli/script/register-timer.mjs";

test("cancels a repeating timer once and removes its registration", () => {
  jest.useFakeTimers();
  try {
    const timers = new Set();
    const state = { handlerCount: 1 };
    const register = createTimerRegistration({ timers, state });
    const callback = jest.fn();
    const registration = register(10, callback, true);
    jest.advanceTimersByTime(20);
    expect(callback).toHaveBeenCalledTimes(2);
    expect(registration.cancel()).toBe(true);
    expect(registration.cancel()).toBe(false);
    expect(timers.size).toBe(0);
    expect(state.handlerCount).toBe(0);
  } finally {
    jest.useRealTimers();
  }
});

test("rejects invalid timer delays", () => {
  const register = createTimerRegistration({ timers: new Set(), state: { handlerCount: 0 } });
  expect(() => register(0, () => {}, false)).toThrow("positive integer");
});
