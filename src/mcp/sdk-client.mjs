import { VERSION } from "../help.mjs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

export default async function mcpClient(options = {}) {
  const client = new Client({ name: "discript", version: VERSION }, { capabilities: {} });
  let transport;
  if (options.transport === "stdio") {
    if (!options.command) throw new Error("The stdio transport requires a command.");
    transport = new StdioClientTransport({
      command: options.command,
      args: options.args ?? [],
      env: process.env,
    });
  } else {
    const url = new URL(options.url ?? "http://127.0.0.1:8765/mcp");
    const fetchWithAuth = async (input, init = {}) => {
      const headers = new Headers(options.headers);
      if (input instanceof Request) input.headers.forEach((value, key) => headers.set(key, value));
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
      const token = options.tokenProvider ? await options.tokenProvider() : options.token;
      if (token) headers.set("authorization", `Bearer ${token}`);
      return fetch(input, { ...init, headers });
    };
    const settings = {
      fetch: fetchWithAuth,
      ...(options.reconnect === false
        ? {
            reconnectionOptions: {
              maxRetries: 0,
              initialReconnectionDelay: 1000,
              maxReconnectionDelay: 30000,
              reconnectionDelayGrowFactor: 1.5,
            },
          }
        : options.reconnect === true
          ? {
              reconnectionOptions: {
                maxRetries: Number.isFinite(options.maxReconnectAttempts)
                  ? options.maxReconnectAttempts
                  : 10,
                initialReconnectionDelay: options.reconnectBaseDelay ?? 1000,
                maxReconnectionDelay: options.reconnectMaxDelay ?? 30000,
                reconnectionDelayGrowFactor: 1.5,
              },
            }
          : {}),
    };
    transport =
      options.transport === "sse"
        ? new SSEClientTransport(url, settings)
        : new StreamableHTTPClientTransport(url, settings);
  }
  try {
    await client.connect(transport);
    return client;
  } catch (error) {
    await transport.close().catch(() => undefined);
    throw error;
  }
}
