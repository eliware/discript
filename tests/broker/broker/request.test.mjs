import { jest } from "@jest/globals";
import { EventEmitter } from "node:events";
import subject from "../../../src/broker/broker/request.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("handles broker responses, socket errors, and timeouts", async () => {
  jest.resetModules();
  const sockets = [];
  const net = {
    createConnection: jest.fn(() => {
      const socket = new EventEmitter();
      socket.setEncoding = jest.fn();
      socket.write = jest.fn();
      socket.end = jest.fn();
      socket.destroy = jest.fn();
      sockets.push(socket);
      return socket;
    }),
  };
  jest.unstable_mockModule("node:net", () => ({ default: net }));
  const { default: request } = await import("../../../src/broker/broker/request.mjs");
  jest.useFakeTimers();
  try {
    const response = request({ endpoint: "test", method: "status", requestId: "1" });
    const socket = sockets.at(-1);
    socket.emit("connect");
    expect(socket.write).toHaveBeenCalledWith(expect.stringContaining('"requestId":"1"'));
    socket.emit("data", '{"ok":');
    socket.emit("data", "true}\n");
    await expect(response).resolves.toEqual({ ok: true });
    const invalid = request({ endpoint: "test", method: "status" });
    sockets.at(-1).emit("data", "invalid\n");
    await expect(invalid).rejects.toMatchObject({ code: "BROKER_INVALID_RESPONSE" });
    const failed = request({ endpoint: "test", method: "status" });
    sockets.at(-1).emit("error", new Error("unavailable"));
    await expect(failed).rejects.toMatchObject({ code: "BROKER_UNAVAILABLE" });
    const timeout = request({ endpoint: "test", method: "status", timeout: 10 });
    jest.advanceTimersByTime(10);
    await expect(timeout).rejects.toMatchObject({ code: "BROKER_TIMEOUT" });
    expect(sockets.at(-1).destroy).toHaveBeenCalled();
  } finally {
    jest.useRealTimers();
  }
});

test("defaults the endpoint when no request options are supplied", async () => {
  jest.resetModules();
  const socket = new EventEmitter();
  socket.setEncoding = jest.fn();
  jest.unstable_mockModule("node:net", () => ({ default: { createConnection: () => socket } }));
  const { default: request } = await import("../../../src/broker/broker/request.mjs");
  const result = request();
  socket.emit("error", new Error("unavailable"));
  await expect(result).rejects.toMatchObject({ code: "BROKER_UNAVAILABLE" });
});
