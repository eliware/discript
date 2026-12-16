export default function normalizeError(error) {
  return {
    code: error?.code ?? "DISCRIPT_ERROR",
    message: error?.message ?? String(error),
    exitCode: error?.exitCode ?? 1,
    ...(Array.isArray(error?.scriptStack) && error.scriptStack.length
      ? { stack: [...error.scriptStack] }
      : {}),
  };
}
