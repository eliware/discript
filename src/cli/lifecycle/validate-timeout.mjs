export default function validateTimeout(timeout) {
  if (timeout === undefined) return undefined;
  const timeoutMs = Number(timeout);
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1)
    throw Object.assign(new Error("--timeout must be a positive integer in milliseconds."), {
      code: "INVALID_TIMEOUT",
      exitCode: 2,
    });
  return timeoutMs;
}
