import { expect, jest, test } from "@jest/globals";
import "../../../test-fixtures/setup-env.mjs";
import { EventEmitter } from "node:events";
import createEventSubscription from "../../../src/cli/script/subscribe.mjs";

test("removes a subscription when execution stops", () => {
  const runtime = { client: new EventEmitter() };
  const eventHandlers = new Set();
  const state = { handlerCount: 0 };
  const controller = new AbortController();
  const subscribe = createEventSubscription({
    runtime,
    eventHandlers,
    state,
    signal: controller.signal,
  });
  const handler = jest.fn();
  const registration = subscribe("message", handler);
  runtime.client.emit("message", "hello");
  expect(handler).toHaveBeenCalledWith("hello");
  controller.abort();
  expect(registration.cancel()).toBe(false);
  expect(eventHandlers.size).toBe(0);
  expect(state.handlerCount).toBe(0);
  expect(runtime.client.listenerCount("message")).toBe(0);
});
