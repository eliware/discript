import { jest } from "@jest/globals";
import subject from "../../../src/cli/broker-output/run-broker-script.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("handles script broker failures and empty results", async () => {
  jest.resetModules();
  const config = {};
  const request = jest.fn();
  const write = jest.fn();
  jest.unstable_mockModule("../../../src/config/load-config.mjs", () => ({
    default: () => config,
  }));
  jest.unstable_mockModule("../../../src/broker/broker/request.mjs", () => ({ default: request }));
  jest.unstable_mockModule("../../../src/output.mjs", () => ({ default: write }));
  const { default: run } = await import("../../../src/cli/broker-output/run-broker-script.mjs");
  const execute = () => run("1", {}, () => {});
  await expect(execute()).rejects.toMatchObject({ code: "DISCORD_TOKEN_MISSING" });
  config.socketPath = "test-socket";
  request.mockResolvedValueOnce({ ok: false, error: "denied", code: "DENIED" });
  await expect(execute()).rejects.toMatchObject({ code: "DENIED", exitCode: 1 });
  request.mockResolvedValueOnce({ ok: true });
  await expect(execute()).resolves.toBeUndefined();
  request.mockResolvedValueOnce({ ok: true, value: 42 });
  await expect(execute()).resolves.toBe(42);
  expect(write).toHaveBeenCalled();
  expect(request).toHaveBeenLastCalledWith(expect.objectContaining({ method: "script" }));
});
