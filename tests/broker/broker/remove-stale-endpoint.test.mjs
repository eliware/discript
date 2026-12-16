import { expect, jest, test } from "@jest/globals";

const lstat = jest.fn();
const unlink = jest.fn();
const active = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({ lstat, unlink }));
jest.unstable_mockModule("../../../src/broker/broker/endpoint-is-active.mjs", () => ({
  default: active,
}));
const { default: removeStaleEndpoint } =
  await import("../../../src/broker/broker/remove-stale-endpoint.mjs");

test("preserves regular files and active sockets", async () => {
  await removeStaleEndpoint("\\\\.\\pipe\\test");
  lstat.mockRejectedValueOnce(Object.assign(new Error(), { code: "ENOENT" }));
  await removeStaleEndpoint("missing");
  lstat.mockResolvedValueOnce({ isSocket: () => false });
  await expect(removeStaleEndpoint("file")).rejects.toMatchObject({ code: "EEXIST" });
  lstat.mockRejectedValueOnce(Object.assign(new Error("denied"), { code: "EACCES" }));
  await expect(removeStaleEndpoint("denied")).rejects.toThrow("denied");
  lstat.mockResolvedValue({ isSocket: () => true });
  active.mockResolvedValueOnce(true);
  await expect(removeStaleEndpoint("active")).rejects.toMatchObject({
    code: "BROKER_ALREADY_RUNNING",
  });
  active.mockResolvedValueOnce(false);
  await removeStaleEndpoint("stale");
  expect(unlink).toHaveBeenCalledTimes(1);
  expect(unlink).toHaveBeenCalledWith("stale");
});
