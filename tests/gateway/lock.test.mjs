import "../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import {
  createTemporaryDirectory as mkdtemp,
  removeDirectory as rm,
} from "../../test-fixtures/files.mjs";
import acquireGatewayIdentifyLock from "../../src/gateway/lock/acquire-gateway-identify-lock.mjs";
import gatewayLockPath from "../../src/gateway/lock.mjs";
describe("Gateway startup lock", () => {
  test("serializes acquisition and releases idempotently", async () => {
    const directory = await mkdtemp("discript-lock-");
    try {
      const first = await acquireGatewayIdentifyLock({
        token: "token",
        directory,
        wait: 10,
      });
      await expect(
        acquireGatewayIdentifyLock({
          token: "token",
          directory,
          wait: 5,
          poll: 1,
        }),
      ).rejects.toMatchObject({
        code: "GATEWAY_STARTUP_LOCK_TIMEOUT",
        exitCode: 6,
      });
      await first.release();
      await first.release();
      const second = await acquireGatewayIdentifyLock({
        token: "token",
        directory,
        wait: 10,
      });
      await second.release();
    } finally {
      await rm(directory, {
        recursive: true,
        force: true,
      });
    }
  });
  test("does not include the token in the lock path", () => {
    expect(gatewayLockPath("secret-token")).not.toContain("secret-token");
  });
});
