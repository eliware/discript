import subject from "../../../src/cli/script/wait-for-stop.mjs";
import "../../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";
import { EventEmitter } from "node:events";
const executeInput = (await import("../../../src/cli/script.mjs")).default;
function runtime() {
  const client = new EventEmitter();
  return {
    client,
    waitForStop: () => new Promise(() => {}),
    shutdown: async () => {},
  };
}
test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});
describe("wait-for-stop behavior", () => {
  test("cancels a retained event script and removes its handlers", async () => {
    const active = runtime();
    const controller = new AbortController();
    const execution = executeInput(
      {
        kind: "source",
        source: 'on("messageCreate") { print(event) }',
      },
      {
        keep_alive: true,
      },
      {
        runtime: active,
        signal: controller.signal,
        stdout: () => {},
      },
    );
    await new Promise((resolve) => setImmediate(resolve));
    controller.abort();
    await expect(execution).rejects.toMatchObject({
      code: "EXECUTION_CANCELLED",
      exitCode: 130,
    });
    expect(active.client.listenerCount("messageCreate")).toBe(0);
  });
  test("rejects invalid timer delays", async () => {
    await expect(
      executeInput(
        {
          kind: "source",
          source: "after(0) {}",
        },
        {},
        {
          runtime: runtime(),
        },
      ),
    ).rejects.toMatchObject({
      code: "INVALID_TIMER",
      exitCode: 2,
    });
  });
  test("rejects an already-cancelled execution", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      executeInput(
        {
          kind: "source",
          source: "1",
        },
        {},
        {
          runtime: runtime(),
          signal: controller.signal,
        },
      ),
    ).rejects.toMatchObject({
      code: "EXECUTION_CANCELLED",
      exitCode: 130,
    });
  });
  test("supports one-shot timers when keep-alive is disabled", async () => {
    await expect(
      executeInput(
        {
          kind: "source",
          source: "after(1) {}",
        },
        {
          keep_alive: false,
        },
        {
          runtime: runtime(),
        },
      ),
    ).resolves.toMatchObject({
      timer: "timeout",
      registered: true,
    });
  });
  test("cleans up timers after execution", async () => {
    jest.useFakeTimers();
    try {
      await executeInput(
        {
          kind: "source",
          source: "every(10) {}",
        },
        {
          keep_alive: false,
        },
        {
          runtime: runtime(),
        },
      );
      jest.advanceTimersByTime(100);
    } finally {
      jest.useRealTimers();
    }
  });
  test("cancels individual timers and event handlers", async () => {
    const active = runtime();
    await expect(
      executeInput(
        {
          kind: "source",
          source:
            'timer = every(10, () => print("tick")); timer.cancel(); listener = on("ready", () => print("ready")); listener.cancel()',
        },
        {
          keep_alive: false,
        },
        {
          runtime: active,
          stdout: () => {},
        },
      ),
    ).resolves.toBe(true);
    expect(active.client.listenerCount("ready")).toBe(0);
  });
  test("cancels registered timers and handlers when the execution signal aborts", async () => {
    const active = runtime();
    const controller = new AbortController();
    const output = [];
    const execution = executeInput(
      {
        kind: "source",
        source: 'every(10) { print("tick") }; on("ready") { print("ready") }',
      },
      {
        keep_alive: true,
      },
      {
        runtime: active,
        signal: controller.signal,
        stdout: (value) => output.push(value),
      },
    );
    await new Promise((resolve) => setImmediate(resolve));
    controller.abort();
    await expect(execution).rejects.toMatchObject({
      code: "EXECUTION_CANCELLED",
      exitCode: 130,
    });
    await new Promise((resolve) => setTimeout(resolve, 25));
    expect(output).toEqual([]);
    expect(active.client.listenerCount("ready")).toBe(0);
  });
});
