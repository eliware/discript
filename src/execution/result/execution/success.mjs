import createRequestId from "../../result.mjs";

export default function executionSuccess(
  value,
  { requestId = createRequestId(), warnings = [], diagnostics = [] } = {},
) {
  return { ok: true, requestId, exitCode: 0, value, warnings, diagnostics };
}
