import normalizeCode from "./normalize-code.mjs";
import defaultExitCode from "./default-exit-code.mjs";
import sanitizeDetails from "./sanitize/details.mjs";
import sanitizeText from "./sanitize/text.mjs";

export default function structuredError(error) {
  const code = normalizeCode(error);
  const payload = {
    error: sanitizeText(error?.message || String(error)),
    code,
    exitCode: Number.isInteger(error?.exitCode) ? error.exitCode : defaultExitCode(code),
  };
  const details = sanitizeDetails(
    error?.details ?? {
      ...(typeof error?.code === "number" ? { discordCode: error.code } : {}),
      ...(error?.status !== undefined ? { status: error.status } : {}),
      ...(error?.method ? { method: error.method } : {}),
      ...(error?.path ? { path: error.path } : {}),
      ...(error?.retryAfter !== undefined ? { retryAfter: error.retryAfter } : {}),
    },
  );
  if (details !== undefined) payload.details = details;
  return payload;
}
