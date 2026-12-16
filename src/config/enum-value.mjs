import "dotenv/config";

export default function enumValue(value, allowed, fallback, name) {
  const result = String(value ?? "").trim() || fallback;
  if (!allowed.includes(result))
    throw Object.assign(new Error(`${name} must be one of: ${allowed.join(", ")}.`), {
      code: "INVALID_CONFIGURATION",
      exitCode: 2,
    });
  return result;
}
