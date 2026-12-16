import validateTimeout from "./lifecycle/validate-timeout.mjs";

export default async function withTimeout(promise, timeout, { onTimeout } = {}) {
  if (timeout === undefined) return promise;
  const timeoutMs = validateTimeout(timeout);
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          try {
            onTimeout?.();
          } finally {
            reject(
              Object.assign(new Error(`Execution exceeded ${timeoutMs}ms.`), {
                code: "EXECUTION_TIMEOUT",
                exitCode: 6,
              }),
            );
          }
        }, timeoutMs);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export { default as validateTimeout } from "./lifecycle/validate-timeout.mjs";
