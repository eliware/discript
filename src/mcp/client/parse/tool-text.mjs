export default function parseToolText(response) {
  const text = response?.content?.find?.((item) => item?.type === "text")?.text;
  if (typeof text !== "string") return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
