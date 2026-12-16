import "../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";
import { EventEmitter } from "node:events";
import { platform } from "node:os";
import { temporaryRoot as tmpdir } from "../test-fixtures/files.mjs";
import brokerEndpoint from "../src/broker.mjs";
import brokerRequest from "../src/broker/broker/request.mjs";
import startGatewayBroker from "../src/broker/start-gateway-broker.mjs";

describe("Gateway broker", () => {
  test("uses a stable secret-free endpoint", () => {
    expect(brokerEndpoint("secret", "/tmp", "linux")).toMatch(
      /^\/tmp\/\.discript-[a-f0-9]+\.sock$/,
    );
    expect(brokerEndpoint("secret", "/tmp", "win32")).toMatch(/^\\\\\.\\pipe\\discript-[a-f0-9]+$/);
  });

  test("reports status and shuts down through IPC", async () => {
    const endpoint = brokerEndpoint("test", tmpdir(), platform());
    const client = new EventEmitter();
    const onClose = jest.fn(async () => undefined);
    client.login = async () => queueMicrotask(() => client.emit("clientReady"));
    client.isReady = () => true;
    client.destroy = jest.fn(async () => undefined);
    const broker = await startGatewayBroker({
      token: "test",
      endpoint,
      runtimeOptions: { client },
      limits: { remaining: 1, resetAfter: 0 },
      onClose,
    });
    await expect(
      startGatewayBroker({
        token: "test",
        endpoint,
        runtimeOptions: { client },
        limits: { remaining: 1, resetAfter: 0 },
      }),
    ).rejects.toMatchObject({ code: "BROKER_ALREADY_RUNNING", exitCode: 1 });
    await expect(brokerRequest({ token: "test", endpoint, method: "status" })).resolves.toEqual({
      ok: true,
      ready: true,
    });
    await expect(
      brokerRequest({ token: "test", endpoint, method: "command", command: ["unknown"] }),
    ).resolves.toMatchObject({ ok: false, code: "UNKNOWN_COMMAND", exitCode: 2 });
    await expect(
      brokerRequest({ token: "test", endpoint, method: "script", source: "7", options: {} }),
    ).resolves.toMatchObject({ ok: true, value: 7 });
    await expect(brokerRequest({ token: "test", endpoint, method: "shutdown" })).resolves.toEqual({
      ok: true,
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    await Promise.all([broker.close(), broker.close(), broker.close()]);
    expect(client.destroy).toHaveBeenCalledTimes(1);
  });

  test("refuses an exhausted session-start budget", async () => {
    await expect(
      startGatewayBroker({
        token: "test",
        endpoint: `/tmp/discript-limit-${process.pid}.sock`,
        limits: { remaining: 0, resetAfter: 1234 },
      }),
    ).rejects.toMatchObject({ code: "GATEWAY_SESSION_LIMIT", exitCode: 6, resetAfter: 1234 });
  });

  test("serves concurrent executions through one Gateway runtime", async () => {
    const endpoint = brokerEndpoint(`concurrent-${process.pid}`, tmpdir(), platform());
    const client = new EventEmitter();
    client.login = jest.fn(async () => queueMicrotask(() => client.emit("clientReady")));
    client.isReady = () => true;
    client.destroy = jest.fn(async () => undefined);
    const broker = await startGatewayBroker({
      token: "test",
      endpoint,
      runtimeOptions: { client },
      limits: { remaining: 1, resetAfter: 0 },
    });
    const results = await Promise.all([
      brokerRequest({ token: "test", endpoint, method: "script", source: "1" }),
      brokerRequest({ token: "test", endpoint, method: "script", source: "2" }),
    ]);
    expect(results.map((result) => result.value)).toEqual([1, 2]);
    expect(new Set(results.map((result) => result.requestId)).size).toBe(2);
    expect(client.login).toHaveBeenCalledTimes(1);
    await broker.close();
  });
});

test("handles broker startup failures and close callbacks", async () => {
  jest.resetModules();
  const runtime = { client: {}, shutdown: jest.fn(async () => {}) };
  const limits = jest.fn(async () => ({ remaining: 1 }));
  const lstat = jest.fn(async () => {
    throw Object.assign(new Error("missing"), { code: "ENOENT" });
  });
  const server = new EventEmitter();
  let listenError;
  server.listen = (_endpoint, callback) => {
    if (listenError) server.emit("error", listenError);
    else callback();
  };
  server.close = (callback) => callback();
  jest.unstable_mockModule("node:net", () => ({ default: { createServer: () => server } }));
  jest.unstable_mockModule("node:fs/promises", () => ({ lstat, unlink: jest.fn() }));
  jest.unstable_mockModule("../src/runtime.mjs", () => ({ default: async () => runtime }));
  jest.unstable_mockModule("../src/gateway/limits.mjs", () => ({ default: limits }));
  jest.unstable_mockModule("../src/broker/broker/endpoint-is-active.mjs", () => ({
    default: async () => false,
  }));
  jest.unstable_mockModule("../src/broker.mjs", () => ({ default: () => "test-endpoint" }));
  const { default: start } = await import("../src/broker/start-gateway-broker.mjs");
  const broker = await start({ token: "test" });
  expect(limits).toHaveBeenCalled();
  const onClose = jest.fn();
  broker.setOnClose(onClose);
  await broker.close();
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(runtime.shutdown).toHaveBeenCalledTimes(1);
  runtime.shutdown.mockRejectedValueOnce(new Error("shutdown failed"));
  for (const code of ["EPIPE", "OTHER"]) {
    listenError = Object.assign(new Error("listen failed"), { code });
    await expect(
      start({ token: "test", endpoint: "test-endpoint", enforceSessionLimit: false }),
    ).rejects.toMatchObject({ code: code === "EPIPE" ? "BROKER_ALREADY_RUNNING" : code });
  }
  lstat.mockRejectedValueOnce(Object.assign(new Error("denied"), { code: "EACCES" }));
  await expect(
    start({ token: "test", endpoint: "test-endpoint", enforceSessionLimit: false }),
  ).rejects.toMatchObject({ code: "EACCES" });
  listenError = undefined;
  const defaults = await start();
  await defaults.close();
  const failing = await start();
  const failure = new Error("callback failed");
  failing.setOnClose(async () => {
    throw failure;
  });
  await expect(failing.close()).rejects.toBe(failure);
  expect(runtime.shutdown).toHaveBeenCalled();
});

test("uses default endpoint and platform parameters", () => {
  expect(brokerEndpoint("test")).toMatch(/discript-/);
  expect(brokerEndpoint("test", "temporary")).toMatch(/discript-/);
});
