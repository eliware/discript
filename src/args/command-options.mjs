import { VALUE_OPTIONS } from "./values.mjs";

const globalOptions = new Set([
  "eval",
  "timeout",
  "output",
  "file",
  "mcp_port",
  "tool",
  "arguments",
  "uri",
]);

export default function commandOptions(options = {}) {
  return Object.fromEntries(
    Object.entries(options).filter(
      ([key, value]) =>
        ((VALUE_OPTIONS.has(key) && !globalOptions.has(key)) || key === "uncategorized") &&
        ["string", "number", "boolean"].includes(typeof value),
    ),
  );
}
