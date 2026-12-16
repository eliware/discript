export default function sleepWithSignal(delay, signal) {
  return new Promise((resolve, reject) => {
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
  });
}
