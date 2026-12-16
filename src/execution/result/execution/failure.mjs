import structuredError from "../../../errors/structured-error.mjs";
import createRequestId from "../../result.mjs";

export default function executionFailure(
  error,
  { requestId = createRequestId(), warnings, diagnostics } = {},
) {
  const failure = structuredError(error);
  return {
    ok: false,
    requestId,
    exitCode: failure.exitCode,
    code: failure.code,
    error: failure.error,
    ...(failure.details ? { details: failure.details } : {}),
    warnings: warnings ?? error?.warnings ?? [],
    diagnostics: diagnostics ?? error?.diagnostics ?? [],
  };
}
