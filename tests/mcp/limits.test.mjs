import "../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import createConcurrencyLimiter from "../../src/mcp/limits.mjs";

describe("MCP concurrency limits", () => {
  test("bounds active work and releases queued work", async () => {
    const limiter = createConcurrencyLimiter(1);
    const firstRelease = await limiter.acquire();
    let secondStarted = false;
    const second = limiter.acquire().then((release) => {
      secondStarted = true;
      return release;
    });
    await Promise.resolve();
    expect(limiter.active).toBe(1);
    expect(secondStarted).toBe(false);
    firstRelease();
    const secondRelease = await second;
    expect(secondStarted).toBe(true);
    secondRelease();
    expect(limiter.active).toBe(0);
  });

  test("rejects work when the pending queue is full", async () => {
    const limiter = createConcurrencyLimiter(1, 1);
    const release = await limiter.acquire();
    const queued = limiter.acquire();
    await expect(limiter.acquire()).rejects.toMatchObject({ code: "MCP_QUEUE_FULL", exitCode: 75 });
    expect(limiter.pending).toBe(1);
    release();
    (await queued)();
  });
});

test("bounds invalid limits and rejects a full queue", async () => {
  const defaults = createConcurrencyLimiter(0);
  expect(defaults.limit).toBe(1);
  expect(defaults.maxPending).toBe(32);
  const limiter = createConcurrencyLimiter(1, 1);
  const release = await limiter.acquire();
  const pending = limiter.acquire();
  expect(limiter.active).toBe(1);
  expect(limiter.pending).toBe(1);
  await expect(limiter.acquire()).rejects.toMatchObject({ code: "MCP_QUEUE_FULL" });
  release();
  const releaseNext = await pending;
  expect(limiter.pending).toBe(0);
  releaseNext();
  expect(limiter.active).toBe(0);
  expect(createConcurrencyLimiter(-1, -1).maxPending).toBe(0);
});

test("accepts default limits and invalid numeric settings", async () => {
  expect(createConcurrencyLimiter().limit).toBe(4);
  expect(createConcurrencyLimiter("invalid", "invalid")).toMatchObject({
    limit: 4,
    maxPending: 32,
  });
});
