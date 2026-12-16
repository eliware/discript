export default function validateMcpPort(value) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw Object.assign(new Error("--mcp-port must be an integer between 1 and 65535."), {
      code: "INVALID_MCP_PORT",
      exitCode: 2,
    });
  return port;
}
