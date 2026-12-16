import parseToolText from "./parse/tool-text.mjs";

export default function normalizeRemoteResponse(response) {
  const payload = response?.structuredContent ?? parseToolText(response) ?? response;
  if (response?.isError || payload?.ok === false) {
    throw Object.assign(new Error(payload?.error ?? "Remote Discript execution failed."), {
      code: payload?.code ?? "REMOTE_DISCRIPT_ERROR",
      exitCode: payload?.exitCode ?? 1,
      details: payload?.details,
    });
  }
  return payload?.ok === true && "value" in payload
    ? payload
    : { ok: true, exitCode: 0, value: payload };
}
