import { jest } from "@jest/globals";
import { EventEmitter } from "node:events";
import subject from "../../../src/broker/broker/endpoint-is-active.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("times out inactive sockets and ignores late events", async () => {
  jest.resetModules();
  const socket = new EventEmitter();
  socket.destroy = jest.fn();
  jest.unstable_mockModule("node:net", () => ({ default: { createConnection: () => socket } }));
  const { default: check } = await import("../../../src/broker/broker/endpoint-is-active.mjs");
  jest.useFakeTimers();
  try {
    const result = check("test", 5);
    jest.advanceTimersByTime(5);
    socket.emit("connect");
    await expect(result).resolves.toBe(true);
    expect(socket.destroy).toHaveBeenCalledTimes(1);
  } finally {
    jest.useRealTimers();
  }
});

test("treats only missing or refused endpoints as inactive", async () => {
  jest.resetModules();
  const socket = new EventEmitter();
  socket.destroy = jest.fn();
  jest.unstable_mockModule("node:net", () => ({ default: { createConnection: () => socket } }));
  const { default: check } = await import("../../../src/broker/broker/endpoint-is-active.mjs");
  for (const [code, expected] of [
    ["ENOENT", false],
    ["ECONNREFUSED", false],
    ["EACCES", true],
  ]) {
    const result = check("test");
    socket.emit("error", { code });
    await expect(result).resolves.toBe(expected);
  }
});
