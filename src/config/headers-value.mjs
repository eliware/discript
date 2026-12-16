import "dotenv/config";
import configurationError from "./configuration-error.mjs";

export default function headersValue(value) {
  if (value === undefined || value === null || String(value).trim() === "") return {};
  try {
    const result = JSON.parse(String(value));
    if (!result || Array.isArray(result) || typeof result !== "object")
      throw new Error("not an object");
    return Object.fromEntries(
      Object.entries(result).map(([key, item]) => [String(key), String(item)]),
    );
  } catch {
    throw configurationError("DISCRIPT_CLIENT_HEADERS must be a JSON object.");
  }
}
