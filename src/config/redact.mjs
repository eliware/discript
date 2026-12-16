import "dotenv/config";

export default function redact(value) {
  return value ? "[redacted]" : null;
}
