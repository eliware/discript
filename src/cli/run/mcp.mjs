import loadConfig from "../../config/load-config.mjs";

export default async function runMcp(options) {
  const startMcpServer = (await import("../../mcp/server/start-mcp-server.mjs")).default;
  const config = loadConfig();
  return startMcpServer({ config, stdio: options.stdio === true, token: config.token });
}
