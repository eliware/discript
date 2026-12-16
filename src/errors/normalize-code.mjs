export default function normalizeCode(error) {
  if (typeof error?.code === "string" && error.code.length > 0) return error.code;
  if (typeof error?.code === "number") return "DISCORD_API_ERROR";
  if (error?.name === "DiscordAPIError" || error?.name === "HTTPError") return "DISCORD_API_ERROR";
  return "DISCRIPT_ERROR";
}
