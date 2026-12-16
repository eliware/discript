import "dotenv/config";

export default function numberValue(value, fallback, name) {
  if (value === undefined || value === null || String(value).trim() === "") return fallback;
  const result = Number(value);
  if (!Number.isInteger(result) || result < 0 || result > 65535)
    throw Object.assign(new Error(`${name} must be an integer between 0 and 65535.`), {
      code: "INVALID_CONFIGURATION",
      exitCode: 2,
    });
  return result;
}
