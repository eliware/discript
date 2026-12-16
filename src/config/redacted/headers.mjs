import "dotenv/config";
import redact from "../redact.mjs";

export default function redactedHeaders(headers = {}) {
  return Object.fromEntries(
    Object.entries(headers).map(([key, value]) => [
      key,
      /authorization|token|secret|api[-_]?key/i.test(key) ? redact(value) : value,
    ]),
  );
}
