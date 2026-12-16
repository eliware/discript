export default function waitForStop(runtime, signal) {
  if (!signal) return runtime.waitForStop();
  return Promise.race([
    runtime.waitForStop(),
    new Promise((_, reject) =>
      signal.addEventListener(
        "abort",
        () =>
          reject(
            Object.assign(new Error("Execution was cancelled."), {
              code: "EXECUTION_CANCELLED",
              exitCode: 130,
            }),
          ),
        { once: true },
      ),
    ),
  ]);
}
