import waitForStop from "./script/wait-for-stop.mjs";
import createScriptBindings from "./script/bindings.mjs";
import { executeDirectCommand } from "./commands.mjs";
import { dirname, resolve } from "node:path";
import { parse } from "../parser.mjs";
import evaluate from "../evaluator.mjs";
import createDiscordRest from "../rest.mjs";
export default async function executeInput(input, options, dependencies, onRuntime = () => {}) {
  if (input.kind === "command") return executeDirectCommand(input.command, options, dependencies);
  if (options.dry_run) return { dryRun: true, source: input.source };
  const runtime =
    dependencies.runtime ??
    (await (async () => {
      const createDiscordRuntime = (await import("../runtime.mjs")).default;
      return createDiscordRuntime();
    })());
  const ownsRuntime = !dependencies.runtime;
  onRuntime(runtime);
  const timers = new Set();
  const eventHandlers = new Set();
  const deferred = [];
  const moduleCache = new Map();
  const signal = dependencies.signal;
  try {
    if (signal?.aborted)
      throw Object.assign(new Error("Execution was cancelled."), {
        code: "EXECUTION_CANCELLED",
        exitCode: 130,
      });
    const state = { handlerCount: 0 };
    const registerTimer = (delay, callback, repeating) => {
      const milliseconds = Number(delay);
      if (!Number.isInteger(milliseconds) || milliseconds < 1)
        throw Object.assign(new Error("Timer delay must be a positive integer in milliseconds."), {
          code: "INVALID_TIMER",
          exitCode: 2,
        });
      const timer = repeating
        ? setInterval(() => {
            if (!signal?.aborted) void callback();
          }, milliseconds)
        : setTimeout(() => {
            if (!signal?.aborted) void callback();
          }, milliseconds);
      timers.add(timer);
      let active = true;
      let registration;
      const cancel = () => {
        if (!active) return false;
        active = false;
        clearTimeout(timer);
        clearInterval(timer);
        timers.delete(timer);
        state.handlerCount -= 1;
        signal?.removeEventListener("abort", cancel);
        return true;
      };
      registration = {
        timer: repeating ? "interval" : "timeout",
        delay: milliseconds,
        registered: true,
        cancel,
      };
      signal?.addEventListener("abort", cancel, { once: true });
      return registration;
    };
    const baseDir =
      input.origin && !["eval", "stdin"].includes(input.origin)
        ? dirname(resolve(input.origin))
        : process.cwd();
    const rest =
      options.rest === true
        ? createDiscordRest({ token: dependencies.token, rest: dependencies.rest })
        : null;
    const result = await evaluate(
      parse(input.source),
      createScriptBindings({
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
      }),
      { baseDir },
    );
    const keepAlive = options.keep_alive ?? options.keepAlive;
    if (state.handlerCount > 0 && keepAlive !== false) await waitForStop(runtime, signal);
    return result;
  } finally {
    for (let index = deferred.length - 1; index >= 0; index -= 1) await deferred[index]();
    for (const timer of timers) {
      clearTimeout(timer);
      clearInterval(timer);
    }
    for (const [eventName, handler] of eventHandlers) runtime.client.off(eventName, handler);
    if (ownsRuntime) await runtime.shutdown();
  }
}
