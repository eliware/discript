import createEventSubscription from "./subscribe.mjs";
import sleepWithSignal from "./sleep.mjs";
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
  const guard =
    (callback) =>
    async (...args) => {
      try {
        return await callback(...args);
      } catch (error) {
        state.onError?.(error);
      }
    };
  const subscribe = createEventSubscription({ runtime, eventHandlers, state, signal });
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
    on: (event, callback) => subscribe(event, guard(callback)),
    every: (delay, callback) => {
      state.handlerCount += 1;
      return registerTimer(delay, guard(callback), true);
    },
    after: (delay, callback) => {
      state.handlerCount += 1;
      return registerTimer(delay, guard(callback), false);
    },
    sleep: (delay) => sleepWithSignal(delay, signal),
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
