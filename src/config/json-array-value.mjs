import "dotenv/config";
import configurationError from "./configuration-error.mjs";

export default function jsonArrayValue(value, name) {
  if (value === undefined || value === null || String(value).trim() === "") return [];
  try {
    const result = JSON.parse(String(value));
    if (!Array.isArray(result)) throw new Error("not an array");
    return result.map((item) => String(item));
  } catch {
    throw configurationError(`${name} must be a JSON array.`);
  }
}
