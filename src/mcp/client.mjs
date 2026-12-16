export default function createMcpClientOptions(config = {}) {
  const client = config.client ?? {};
  return {
    url: client.url,
    transport: client.transport,
    token: client.token ?? undefined,
    tokenProvider: client.tokenProvider,
    headers: client.headers,
    command: client.command ?? undefined,
    args: client.args,
    reconnect: client.reconnect,
    reconnectBaseDelay: client.reconnectBaseDelay,
    reconnectMaxDelay: client.reconnectMaxDelay,
    maxReconnectAttempts: client.maxReconnectAttempts ?? Infinity,
    timeout: client.timeout,
  };
}

export { default as inspectMcpServer } from "./client/inspect-mcp-server.mjs";
export { default as callMcpClient } from "./client/call-mcp-client.mjs";
export { default as runRemoteDiscript } from "./client/run-remote-discript.mjs";
