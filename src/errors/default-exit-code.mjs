export default function defaultExitCode(code) {
  if (code === "MISSING_PERMISSION" || code === "FORBIDDEN" || code === "DISCORD_API_ERROR")
    return 5;
  if (code === "INVALID_OPTION" || code.endsWith("_REQUIRED") || code === "PARSE_ERROR")
    return code === "PARSE_ERROR" ? 3 : 2;
  return 1;
}
