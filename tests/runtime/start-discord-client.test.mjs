import "../../test-fixtures/setup-env.mjs";
import { describe } from "@jest/globals";
import "../../test-fixtures/setup-env.mjs";
import { EventEmitter as EventEmitterLegacySuite } from "node:events";
import {
  expect as expectLegacySuite,
  jest as jestLegacySuite,
  test as testLegacySuite,
} from "@jest/globals";
import * as common from "@eliware/common";

jestLegacySuite.unstable_mockModule("@eliware/common", () => ({
  ...common,
  log: { ...common.log, warn: jestLegacySuite.fn() },
}));
const { default: createDiscordRuntimeLegacySuite } = await import("../../src/runtime.mjs");
describe("extracted behavior", () => {
  testLegacySuite("rejects login errors and removes temporary listeners", async () => {
    const client = new EventEmitterLegacySuite();
    client.login = async () => {
      throw Object.assign(new Error("login failed"), {
        code: "LOGIN_FAILED",
      });
    };
    await expectLegacySuite(
      createDiscordRuntimeLegacySuite({
        token: "test-token",
        client,
      }),
    ).rejects.toMatchObject({
      code: "LOGIN_FAILED",
    });
    expectLegacySuite(client.listenerCount("clientReady")).toBe(0);
    expectLegacySuite(client.listenerCount("error")).toBe(0);
  });
  testLegacySuite("rejects a login that does not become ready before the timeout", async () => {
    const client = new EventEmitterLegacySuite();
    client.login = async () => "pending";
    client.destroy = jestLegacySuite.fn(async () => undefined);
    await expectLegacySuite(
      createDiscordRuntimeLegacySuite({
        token: "test-token",
        client,
        loginTimeout: 1,
      }),
    ).rejects.toMatchObject({
      code: "DISCORD_LOGIN_TIMEOUT",
      exitCode: 4,
    });
    expectLegacySuite(client.destroy).toHaveBeenCalledTimes(1);
    expectLegacySuite(client.listenerCount("clientReady")).toBe(0);
    expectLegacySuite(client.listenerCount("error")).toBe(0);
  });
  testLegacySuite("still reports the login failure when startup cleanup also fails", async () => {
    const client = new EventEmitterLegacySuite();
    client.login = async () => {
      throw new Error("login failed");
    };
    client.destroy = jestLegacySuite.fn(async () => {
      throw new Error("cleanup failed");
    });
    await expectLegacySuite(
      createDiscordRuntimeLegacySuite({
        token: "test-token",
        client,
      }),
    ).rejects.toThrow("login failed");
    expectLegacySuite(client.destroy).toHaveBeenCalledTimes(1);
  });
});
import "../../test-fixtures/setup-env.mjs";
import { describe as describeExtracted } from "@jest/globals";
import "../../test-fixtures/setup-env.mjs";
import { EventEmitter as EventEmitterLegacySuiteExtracted } from "node:events";
import {
  expect as expectLegacySuiteExtracted,
  jest as jestLegacySuiteExtracted,
  test as testLegacySuiteExtracted,
} from "@jest/globals";
const createDiscordRuntimeLegacySuiteExtracted = createDiscordRuntimeLegacySuite;
function clientFixtureLegacySuiteExtracted() {
  const client = new EventEmitterLegacySuiteExtracted();
  client.login = async () => {
    queueMicrotask(() => client.emit("clientReady"));
    return "token";
  };
  client.destroy = jestLegacySuiteExtracted.fn(async () => undefined);
  return client;
}
describeExtracted("extracted behavior", () => {
  testLegacySuiteExtracted(
    "logs in, exposes a stop promise, and destroys the client once",
    async () => {
      const client = clientFixtureLegacySuiteExtracted();
      const runtime = await createDiscordRuntimeLegacySuiteExtracted({
        token: "test-token",
        client,
      });
      expectLegacySuiteExtracted(runtime.client).toBe(client);
      const stopped = runtime.waitForStop();
      await runtime.shutdown();
      await expectLegacySuiteExtracted(stopped).resolves.toBeUndefined();
      await runtime.shutdown();
      expectLegacySuiteExtracted(client.destroy).toHaveBeenCalledTimes(1);
    },
  );
  testLegacySuiteExtracted("resolves shutdown when client destruction fails", async () => {
    const client = clientFixtureLegacySuiteExtracted();
    client.destroy.mockRejectedValueOnce(new Error("destroy failed"));
    const runtime = await createDiscordRuntimeLegacySuiteExtracted({
      token: "test-token",
      client,
    });
    await expectLegacySuiteExtracted(runtime.shutdown()).resolves.toBeUndefined();
    await expectLegacySuiteExtracted(runtime.waitForStop()).resolves.toBeUndefined();
  });
});
