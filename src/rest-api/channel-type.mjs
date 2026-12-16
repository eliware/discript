export default function channelType(type) {
  if (type === "voice") return 2;
  if (type === "category") return 4;
  return type === undefined || type === "text" ? 0 : Number(type);
}
