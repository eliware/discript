export default function sleepWithSignal(delay, signal) {
  return new Promise((resolve, reject) => {
    const cancel = () => {
      clearTimeout(timer);
      reject(
        Object.assign(new Error("Execution was cancelled."), {
          code: "EXECUTION_CANCELLED",
          exitCode: 130,
        }),
      );
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", cancel);
      resolve();
    }, Number(delay));
    if (signal?.aborted) return cancel();
    signal?.addEventListener("abort", cancel, { once: true });
  });
}
