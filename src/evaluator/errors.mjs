export default function runtimeError(message) {
  return Object.assign(new Error(message), { code: "RUNTIME_ERROR", exitCode: 1 });
}

export { default as normalizeError } from "./errors/normalize-error.mjs";
export { ScriptExit, ScriptThrow, BreakSignal, ContinueSignal } from "./errors/values.mjs";
