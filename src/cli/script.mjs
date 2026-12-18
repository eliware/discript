import createTimerRegistration from "./script/register-timer.mjs";
import waitForStop from "./script/wait-for-stop.mjs";
import createScriptBindings from "./script/bindings.mjs";
import { executeDirectCommand } from "./commands.mjs";
import { dirname, resolve } from "node:path";
import { parse } from "../parser.mjs";
import evaluate from "../evaluator.mjs";
import createDiscordRest from "../rest.mjs";
import runCleanups from "../cleanup.mjs";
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
    let rejectHandler;
    const handlerFailure = new Promise((_, reject) => {
      rejectHandler = reject;
    });
    void handlerFailure.catch(() => {});
    const state = { handlerCount: 0, onError: rejectHandler };
    const registerTimer = createTimerRegistration({ timers, state, signal });
    const baseDir =
      input.origin && !["eval", "stdin"].includes(input.origin)
        ? dirname(resolve(input.origin))
        : process.cwd();
    const rest =
      options.rest === true
        ? createDiscordRest({ token: dependencies.token, rest: dependencies.rest })
        : null;
    const result = await Promise.race([
      handlerFailure,
      evaluate(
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
      ),
    ]);
    const keepAlive = options.keep_alive ?? options.keepAlive;
    if (state.handlerCount > 0 && keepAlive !== false)
      await Promise.race([handlerFailure, waitForStop(runtime, signal)]);
    return result;
  } finally {
    await runCleanups([
      ...deferred.reverse(),
      ...Array.from(timers, (timer) => () => {
        clearTimeout(timer);
        clearInterval(timer);
      }),
      ...Array.from(
        eventHandlers,
        ([eventName, handler]) =>
          () =>
            runtime.client.off(eventName, handler),
      ),
      ...(ownsRuntime ? [() => runtime.shutdown()] : []),
    ]);
  }
}
