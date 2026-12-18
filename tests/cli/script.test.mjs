import { jest } from "@jest/globals";
import "../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import { EventEmitter } from "node:events";
const executeInput = (await import("../../src/cli/script.mjs")).default;
function runtime() {
  const client = new EventEmitter();
  return {
    client,
    waitForStop: () => new Promise(() => {}),
    shutdown: async () => {},
  };
}
describe("cli/script", () => {
  test("returns timer and event handler failures to the caller", async () => {
    const timerRuntime = runtime();
    await expect(
      executeInput(
        { kind: "source", source: 'after(1) { throw "failure" }' },
        {},
        { runtime: timerRuntime },
      ),
    ).rejects.toMatchObject({ code: "SCRIPT_THROW" });
    const eventRuntime = runtime();
    const result = executeInput(
      { kind: "source", source: 'on("test") { throw "failure" }' },
      {},
      { runtime: eventRuntime },
    );
    await new Promise((resolve) => setImmediate(resolve));
    eventRuntime.client.emit("test");
    await expect(result).rejects.toMatchObject({ code: "SCRIPT_THROW" });
    expect(eventRuntime.client.listenerCount("test")).toBe(0);
  });
  test("module loads", async () => {
    await expect(import("../../src/cli/script.mjs")).resolves.toBeDefined();
  });
  test("finishes event scripts by default when requested by a bounded caller", async () => {
    const active = runtime();
    await expect(
      executeInput(
        {
          kind: "source",
          source: 'on("messageCreate") { print(event) }',
        },
        {
          keep_alive: false,
        },
        {
          runtime: active,
          stdout: () => {},
        },
      ),
    ).resolves.toMatchObject({
      event: "messageCreate",
      registered: true,
    });
    expect(active.client.listenerCount("messageCreate")).toBe(0);
  });
  test("returns dry-run source without starting a runtime", async () => {
    await expect(
      executeInput(
        {
          kind: "source",
          source: "discord.guilds.list()",
        },
        {
          dry_run: true,
        },
        {
          stdout: () => {},
        },
      ),
    ).resolves.toEqual({
      dryRun: true,
      source: "discord.guilds.list()",
    });
  });
  test("supports find and property filter helpers", async () => {
    const active = runtime();
    await expect(
      executeInput(
        {
          kind: "source",
          source: 'find([{id: "a"}], "id", "a")',
        },
        {},
        {
          runtime: active,
        },
      ),
    ).resolves.toEqual({
      id: "a",
    });
    await expect(
      executeInput(
        {
          kind: "source",
          source: 'filter([{ok: true}, {ok: false}], "ok", true)',
        },
        {},
        {
          runtime: active,
        },
      ),
    ).resolves.toEqual([
      {
        ok: true,
      },
    ]);
  });
  test("supports async collection helpers", async () => {
    const active = runtime();
    await expect(
      executeInput(
        {
          kind: "source",
          source: "map([1, 2], x => x * 2)",
        },
        {},
        {
          runtime: active,
        },
      ),
    ).resolves.toEqual([2, 4]);
    await expect(
      executeInput(
        {
          kind: "source",
          source: "reduce([1, 2, 3], (total, x) => total + x, 0)",
        },
        {},
        {
          runtime: active,
        },
      ),
    ).rejects.toMatchObject({
      code: "PARSE_ERROR",
    });
  });
  test("supports parallel operations", async () => {
    await expect(
      executeInput(
        {
          kind: "source",
          source: "parallel(1, 2)",
        },
        {},
        {
          runtime: runtime(),
        },
      ),
    ).resolves.toEqual([1, 2]);
  });
  test("supports callback filters", async () => {
    await expect(
      executeInput(
        {
          kind: "source",
          source: "filter([1, 2], x => x > 1)",
        },
        {},
        {
          runtime: runtime(),
        },
      ),
    ).resolves.toEqual([2]);
  });
});

test("runs registered timers and cancels each registration once", async () => {
  jest.useFakeTimers();
  let notify;
  let stop;
  const started = new Promise((resolve) => {
    notify = resolve;
  });
  const stopped = new Promise((resolve) => {
    stop = resolve;
  });
  const active = {
    client: new EventEmitter(),
    waitForStop: () => {
      notify();
      return stopped;
    },
  };
  const output = [];
  try {
    const execution = executeInput(
      { kind: "source", source: 'after(1) { print("once") }; every(2) { print("tick") }' },
      {},
      { runtime: active, stdout: (value) => output.push(value) },
    );
    await started;
    await jest.advanceTimersByTimeAsync(3);
    stop();
    await execution;
    expect(output).toContain("once");
    expect(output).toContain("tick");
    const registration = await executeInput(
      { kind: "source", source: "after(1) {}" },
      { keep_alive: false },
      { runtime: active },
    );
    expect(registration.cancel()).toBe(true);
    expect(registration.cancel()).toBe(false);
  } finally {
    jest.useRealTimers();
  }
});

test("cancels a timer callback when the signal has already aborted", async () => {
  jest.useFakeTimers();
  let notify;
  let stop;
  const started = new Promise((resolve) => {
    notify = resolve;
  });
  const stopped = new Promise((resolve) => {
    stop = resolve;
  });
  const signal = { aborted: false, addEventListener() {}, removeEventListener() {} };
  const output = [];
  const active = {
    client: new EventEmitter(),
    waitForStop: () => {
      notify();
      return stopped;
    },
  };
  try {
    const execution = executeInput(
      { kind: "source", source: 'after(1) { print("once") }; every(2) { print("tick") }' },
      {},
      { runtime: active, signal, stdout: (value) => output.push(value) },
    );
    await started;
    signal.aborted = true;
    await jest.advanceTimersByTimeAsync(3);
    stop();
    await execution;
    expect(output).toEqual([]);
  } finally {
    jest.useRealTimers();
  }
});
