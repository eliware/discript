import createConcurrencyLimiter from "./limits.mjs";

export default function createMcpServerOptions(config = {}, options = {}) {
  const mcp = config.mcp ?? {};
  return {
    host: mcp.host ?? "127.0.0.1",
    endpoint: mcp.endpoint ?? "/mcp",
    auth: { mode: mcp.authMode ?? "none", token: mcp.authToken },
    context: {
      token: options.token ?? config.token ?? null,
      mcpLog: options.context?.mcpLog ?? options.log ?? {},
      mcpLimits: {
        timeout: mcp.executionTimeout ?? 300000,
        maxOutputBytes: mcp.maxOutputBytes ?? 1048576,
        limiter: createConcurrencyLimiter(mcp.maxConcurrent ?? 4, mcp.maxPending ?? 32),
      },
      ...options.context,
    },
  };
}

export { default as startMcpServer } from "./server/start-mcp-server.mjs";
export { default as closeMcpServer } from "./server/close-mcp-server.mjs";
