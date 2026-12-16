import "dotenv/config";

export default function stringValue(value, fallback) {
  const result = String(value ?? "").trim();
  return result || fallback;
}
