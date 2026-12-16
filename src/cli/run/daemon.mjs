export default function createRunDaemonHandler({
  validateConfig,
  loadConfig,
  withGatewayRetry,
  startGatewayBroker,
  validateMcpPort,
  brokerRequest,
}) {
  return async function runDaemon(action, options, stdout) {
    const config = validateConfig(loadConfig());
    const token = config.token;
    if (!token)
      throw Object.assign(new Error("DISCORD_TOKEN is not set."), {
        code: "DISCORD_TOKEN_MISSING",
        exitCode: 4,
      });
    if (action === "start") {
      const broker = await withGatewayRetry(() =>
        startGatewayBroker({
          token,
          ...(config.socketPath ? { endpoint: config.socketPath } : {}),
        }),
      );
      const configuredMcpPort =
        options.mcp_port ??
        (config.daemonMode === "mcp" || config.daemonMode === "hybrid"
          ? config.mcp.port
          : undefined);
      if (configuredMcpPort !== undefined && configuredMcpPort !== null) {
        const mcpPort = validateMcpPort(configuredMcpPort);
        const startMcpServer = (await import("../../mcp/server/start-mcp-server.mjs")).default;
        const closeMcpServer = (await import("../../mcp/server/close-mcp-server.mjs")).default;
        try {
          const mcp = await startMcpServer({
            config,
            httpPort: mcpPort,
            token,
            context: { runtime: broker.runtime },
          });
          broker.setOnClose(() => closeMcpServer(mcp));
        } catch (error) {
          await broker.close();
          throw error;
        }
      }
      stdout({
        started: true,
        endpoint: broker.endpoint,
        ...(configuredMcpPort !== undefined && configuredMcpPort !== null
          ? { mcpPort: validateMcpPort(configuredMcpPort) }
          : {}),
      });
      return broker;
    }
    const result = await brokerRequest({
      token,
      endpoint: config.socketPath ?? undefined,
      method: action === "stop" ? "shutdown" : "status",
    });
    stdout(result);
    return result;
  };
}
