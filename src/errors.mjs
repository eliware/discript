import structuredError from "./errors/structured-error.mjs";

export default function formatError(error, options = {}) {
  const payload = structuredError(error);
  if (options.json) return JSON.stringify(payload);
  return `${payload.code}: ${payload.error}`;
}

export { default as structuredError } from "./errors/structured-error.mjs";
