import "../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";
import getGatewaySessionLimits from "../../src/gateway/limits.mjs";
import shouldWaitForGatewayStart from "../../src/gateway/limits/should-wait-for-gateway-start.mjs";

describe("Gateway session limits", () => {
  test("normalizes Discord session-start metadata", async () => {
    const request = jest.fn(async () => ({
      shards: 2,
      session_start_limit: { total: 1000, remaining: 9, reset_after: 5000, max_concurrency: 2 },
    }));
    await expect(getGatewaySessionLimits({ rest: { request } })).resolves.toEqual({
      total: 1000,
      remaining: 9,
      resetAfter: 5000,
      maxConcurrency: 2,
      shards: 2,
    });
    expect(request).toHaveBeenCalledWith("/gateway/bot");
  });
  test("identifies exhausted session starts", () => {
    expect(shouldWaitForGatewayStart({ remaining: 0 })).toBe(true);
    expect(shouldWaitForGatewayStart({ remaining: 1 })).toBe(false);
  });
});

test("uses defaults for missing gateway limits", async () => {
  const request = jest.fn(async () => ({}));
  await expect(getGatewaySessionLimits({ rest: { request } })).resolves.toEqual({
    total: 0,
    remaining: 0,
    resetAfter: 0,
    maxConcurrency: 1,
    shards: 1,
  });
});

test("creates a requester when none is supplied", async () => {
  jest.resetModules();
  const request = jest.fn(async () => ({ session_start_limit: { remaining: 1 } }));
  jest.unstable_mockModule("../../src/rest.mjs", () => ({ default: () => ({ request }) }));
  const { default: limits } = await import("../../src/gateway/limits.mjs");
  await expect(limits()).resolves.toMatchObject({ remaining: 1 });
  expect(request).toHaveBeenCalledWith("/gateway/bot");
});
