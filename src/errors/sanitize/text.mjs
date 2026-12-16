export default function sanitizeText(value) {
  return String(value)
    .replace(
      /(DISCORD_TOKEN|[A-Z0-9_]*(?:TOKEN|SECRET|PASSWORD|API[_-]?KEY))\s*[:=]\s*([^\s,;]+)/gi,
      "$1=[redacted]",
    )
    .replace(/("(?:token|secret|password|api[_-]?key)"\s*:\s*")([^"]+)(")/gi, "$1[redacted]$3")
    .replace(/(Bearer\s+)[A-Za-z0-9._~+/=-]+/gi, "$1[redacted]");
}
