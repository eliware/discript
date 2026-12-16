export default function buildResponse(value) {
  const text = JSON.stringify(
    value,
    (_, item) => (typeof item === "bigint" ? String(item) : item),
    2,
  );
  return { content: [{ type: "text", text }] };
}
