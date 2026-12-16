import createScriptImporter from "./import-script.mjs";
import createEnvironment from "../../env.mjs";
import createLanguageBuiltins from "../../language/builtins.mjs";
import createJsonHelpers from "../json.mjs";
import createDiscordApi from "../../discord.mjs";
import createCapabilities from "./capabilities.mjs";
import writeResult from "../../output.mjs";
import { ScriptExit } from "../../evaluator.mjs";
export default function createScriptBindings({
  input,
  runtime,
  options,
  rest,
  dependencies,
  deferred,
  eventHandlers,
  state,
  signal,
  registerTimer,
  baseDir,
  moduleCache,
}) {
  return {
    env: createEnvironment(),
    args: input.args ?? [],
    ...createLanguageBuiltins(),
    json: createJsonHelpers(),
    discord: createDiscordApi(runtime.client, {
      ...options,
      rest,
      capabilities: dependencies.capabilities?.length ? new Set(dependencies.capabilities) : null,
    }),
    capabilities: createCapabilities(dependencies.capabilities),
    find: (items, property, expected) =>
      (items ?? []).find((item) => item?.[property] === expected),
    filter: async (items, selector, expected) => {
      if (typeof selector === "function") {
        const values = await Promise.all(
          (items ?? []).map(async (item) => [item, await selector(item)]),
        );
        return values.filter(([, keep]) => keep).map(([item]) => item);
      }
      return (items ?? []).filter((item) => item?.[selector] === expected);
    },
    exit: (exitCode = 0, message = null) => {
      throw new ScriptExit(exitCode, message);
    },
    defer: (callback) => {
      if (typeof callback !== "function")
        throw Object.assign(new Error("defer() expects a function."), {
          code: "INVALID_ARGUMENT",
          exitCode: 2,
        });
      deferred.push(callback);
      return { deferred: true, count: deferred.length };
    },
    print: (value) => {
      writeResult(value, options, dependencies.stdout ?? console.log);
      return value;
    },
    on: (eventName, handler) => {
      runtime.client.on(eventName, handler);
      const registration = [eventName, handler];
      eventHandlers.add(registration);
      state.handlerCount += 1;
      let active = true;
      const cancel = () => {
        if (!active) return false;
        active = false;
        runtime.client.off(eventName, handler);
        eventHandlers.delete(registration);
        state.handlerCount -= 1;
        signal?.removeEventListener("abort", cancel);
        return true;
      };
      signal?.addEventListener("abort", cancel, { once: true });
      return { event: eventName, registered: true, cancel };
    },
    every: (delay, callback) => {
      state.handlerCount += 1;
      return registerTimer(delay, callback, true);
    },
    after: (delay, callback) => {
      state.handlerCount += 1;
      return registerTimer(delay, callback, false);
    },
    sleep: (delay) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(resolve, Number(delay));
        const cancel = () => {
          clearTimeout(timer);
          reject(
            Object.assign(new Error("Execution was cancelled."), {
              code: "EXECUTION_CANCELLED",
              exitCode: 130,
            }),
          );
        };
        signal?.addEventListener("abort", cancel, { once: true });
      }),
    parallel: (...operations) => Promise.all(operations),
    map: async (items, callback) => Promise.all((items ?? []).map((item) => callback(item))),
    reduce: async (items, callback, initial) => {
      let accumulator = initial;
      for (const item of items ?? []) accumulator = await callback(accumulator, item);
      return accumulator;
    },
    importScript: createScriptImporter({ baseDir, moduleCache }),
  };
}
