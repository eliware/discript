import { jest } from "@jest/globals";
import subject from "../../../src/cli/script/bindings.mjs";
import "../../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import { EventEmitter } from "node:events";
import {
  createTemporaryDirectory as mkdtemp,
  readText as readFile,
  removeDirectory as rm,
  writeText as writeFile,
} from "../../../test-fixtures/files.mjs";
import { join } from "node:path";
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
describe("bindings behavior", () => {
  test("runs deferred callbacks in reverse order during cleanup", async () => {
    const output = [];
    await expect(
      executeInput(
        {
          kind: "source",
          source:
            'fn first() { print("first") }; fn second() { print("second") }; defer first; defer second; 1',
        },
        {},
        {
          runtime: runtime(),
          stdout: (value) => output.push(value),
        },
      ),
    ).resolves.toBe(1);
    expect(output).toEqual(["second", "first"]);
  });
  test("runs deferred callbacks when evaluation throws", async () => {
    const output = [];
    await expect(
      executeInput(
        {
          kind: "source",
          source: 'fn cleanup() { print("cleanup") }; defer cleanup; throw "failure"',
        },
        {},
        {
          runtime: runtime(),
          stdout: (value) => output.push(value),
        },
      ),
    ).rejects.toMatchObject({
      code: "SCRIPT_THROW",
    });
    expect(output).toEqual(["cleanup"]);
  });
  test("isolates and caches aliased modules while preserving private closure state", async () => {
    const directory = await mkdtemp("discript-module-");
    try {
      const modulePath = join(directory, "counter.ds");
      const entryPath = join(directory, "entry.ds");
      await writeFile(
        modulePath,
        'secret = "private"; count = 0; export fn next() { count += 1; return {count: count, secret: secret} }',
      );
      await writeFile(
        entryPath,
        'import first from "./counter.ds"; import second from "./counter.ds"; a = first.next(); b = second.next(); same = first == second; {a: a, b: b, same: same}',
      );
      await expect(
        executeInput(
          {
            kind: "source",
            source: await readFile(entryPath, "utf8"),
            origin: entryPath,
          },
          {},
          {
            runtime: runtime(),
          },
        ),
      ).resolves.toEqual({
        a: {
          count: 1,
          secret: "private",
        },
        b: {
          count: 2,
          secret: "private",
        },
        same: true,
      });
    } finally {
      await rm(directory, {
        recursive: true,
        force: true,
      });
    }
  });
});

test("provides script helpers and cancels event registrations", async () => {
  const client = new EventEmitter();
  const controller = new AbortController();
  const state = { handlerCount: 0 };
  const eventHandlers = new Set();
  const deferred = [];
  const api = subject({
    input: {},
    runtime: { client },
    options: {},
    dependencies: { stdout: () => {} },
    deferred,
    eventHandlers,
    state,
    signal: controller.signal,
    registerTimer: jest.fn(),
    baseDir: process.cwd(),
    moduleCache: new Map(),
  });
  expect(api.find(null, "id", 1)).toBeUndefined();
  await expect(api.filter(null, "id", 1)).resolves.toEqual([]);
  await expect(api.filter(null, async () => true)).resolves.toEqual([]);
  await expect(api.map(null, () => 1)).resolves.toEqual([]);
  await expect(api.reduce([1, 2], (a, b) => a + b, 0)).resolves.toBe(3);
  await expect(api.reduce(null, () => 1, 7)).resolves.toBe(7);
  expect(() => api.defer(null)).toThrow("defer() expects a function");
  expect(api.defer(() => {})).toMatchObject({ deferred: true, count: 1 });
  expect(() => api.exit()).toThrow();
  const registration = api.on("message", () => {});
  expect(state.handlerCount).toBe(1);
  expect(registration.cancel()).toBe(true);
  expect(registration.cancel()).toBe(false);
  expect(state.handlerCount).toBe(0);
  const aborted = api.on("other", () => {});
  const sleeping = api.sleep(10000);
  controller.abort();
  expect(aborted.cancel()).toBe(false);
  await expect(sleeping).rejects.toMatchObject({ code: "EXECUTION_CANCELLED" });
  expect(eventHandlers.size).toBe(0);
});

test("cleans module exports and cache after failed imports", async () => {
  const directory = await mkdtemp("discript-import-");
  const cache = new Map();
  const scope = new Map();
  const api = subject({
    input: {},
    runtime: { client: new EventEmitter() },
    options: {},
    dependencies: { stdout: () => {} },
    deferred: [],
    eventHandlers: new Set(),
    state: { handlerCount: 0 },
    registerTimer: jest.fn(),
    baseDir: directory,
    moduleCache: cache,
  });
  try {
    await writeFile(join(directory, "good.ds"), "export value = 42");
    await writeFile(join(directory, "bad.ds"), 'throw "failed"');
    await expect(api.importScript("good.ds", scope)).resolves.toEqual({ value: 42 });
    expect(scope.has("exports")).toBe(false);
    await expect(api.importScript("bad.ds", scope)).rejects.toThrow();
    expect(scope.has("exports")).toBe(false);
    await expect(api.importScript("bad.ds", scope, directory, true)).rejects.toThrow();
    expect(cache.size).toBe(0);
    await expect(api.importScript("good.ds", scope, directory, true)).resolves.toEqual({
      value: 42,
    });
    await expect(api.importScript("good.ds", scope, directory, true)).resolves.toEqual({
      value: 42,
    });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("uses the default output when no writer is supplied", () => {
  const log = jest.spyOn(console, "log").mockImplementation(() => {});
  try {
    const api = subject({
      input: {},
      runtime: { client: {} },
      options: {},
      dependencies: {},
      deferred: [],
      eventHandlers: new Set(),
      state: { handlerCount: 0 },
      moduleCache: new Map(),
    });
    expect(api.print("hello")).toBe("hello");
    expect(log).toHaveBeenCalledWith("hello");
  } finally {
    log.mockRestore();
  }
});
