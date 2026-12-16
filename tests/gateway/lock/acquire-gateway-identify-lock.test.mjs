import { jest } from "@jest/globals";
import { createTemporaryDirectory, removeDirectory } from "../../../test-fixtures/files.mjs";
import subject from "../../../src/gateway/lock/acquire-gateway-identify-lock.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("rejects a competing lock and releases an acquired lock once", async () => {
  const directory = await createTemporaryDirectory("discript-lock-");
  try {
    const lock = await subject({ token: "test", directory });
    await expect(subject({ token: "test", directory, wait: 0 })).rejects.toMatchObject({
      code: "GATEWAY_STARTUP_LOCK_TIMEOUT",
    });
    await lock.release();
    await lock.release();
    const next = await subject({ token: "test", directory, wait: 10, poll: 1 });
    await next.release();
  } finally {
    await removeDirectory(directory, { recursive: true, force: true });
  }
});

test("uses the default lock directory and wait values", async () => {
  jest.resetModules();
  const mkdir = jest.fn(async () => {});
  const rm = jest.fn(async () => {});
  jest.unstable_mockModule("node:fs/promises", () => ({ mkdir, rm }));
  const { default: acquire } =
    await import("../../../src/gateway/lock/acquire-gateway-identify-lock.mjs");
  const lock = await acquire();
  expect(mkdir).toHaveBeenCalledWith(lock.path);
  await lock.release();
  expect(rm).toHaveBeenCalledWith(lock.path, { recursive: true, force: true });
});

test("retries a competing lock before the deadline", async () => {
  jest.resetModules();
  const mkdir = jest
    .fn()
    .mockRejectedValueOnce(Object.assign(new Error("Lock exists."), { code: "EEXIST" }))
    .mockResolvedValueOnce(undefined);
  const rm = jest.fn(async () => {});
  jest.unstable_mockModule("node:fs/promises", () => ({ mkdir, rm }));
  const { default: acquire } =
    await import("../../../src/gateway/lock/acquire-gateway-identify-lock.mjs");
  const lock = await acquire({ token: "test", wait: 1000, poll: 1 });
  expect(mkdir).toHaveBeenCalledTimes(2);
  await lock.release();
});
