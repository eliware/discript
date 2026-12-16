import { createServer } from "node:http";
import { delay } from "../../test-fixtures/timing.mjs";
import { fetchLocal, spawnTestProcess as spawn } from "../../test-fixtures/local-network.mjs";
import { jest } from "@jest/globals";
import "../../test-fixtures/setup-env.mjs";
import { expect, test } from "@jest/globals";
import { fileURLToPath } from "node:url";
import mcpClient from "../../src/mcp/sdk-client.mjs";

test("requires a command for stdio", async () => {
  await expect(
    mcpClient({
      transport: "stdio",
    }),
  ).rejects.toThrow("command");
});

test("configures HTTP, SSE, and stdio transports and closes failed connections", async () => {
  jest.resetModules();
  const connect = jest.fn(async () => {});
  const close = jest.fn(async () => {});
  const transports = [];
  class Client {
    connect = connect;
  }
  class Transport {
    constructor(url, settings) {
      this.url = url;
      this.settings = settings;
      this.close = close;
      transports.push(this);
    }
  }
  jest.unstable_mockModule("@modelcontextprotocol/sdk/client/index.js", () => ({ Client }));
  jest.unstable_mockModule("@modelcontextprotocol/sdk/client/streamableHttp.js", () => ({
    StreamableHTTPClientTransport: Transport,
  }));
  jest.unstable_mockModule("@modelcontextprotocol/sdk/client/sse.js", () => ({
    SSEClientTransport: Transport,
  }));
  jest.unstable_mockModule("@modelcontextprotocol/sdk/client/stdio.js", () => ({
    StdioClientTransport: Transport,
  }));
  const { default: client } = await import("../../src/mcp/sdk-client.mjs");
  const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue({ ok: true });
  try {
    await client({
      url: "http://localhost/mcp",
      reconnect: true,
      maxReconnectAttempts: 3,
      reconnectBaseDelay: 5,
      reconnectMaxDelay: 20,
      tokenProvider: async () => "token",
      headers: { "x-default": "a" },
    });
    const http = transports.at(-1);
    expect(http.settings.reconnectionOptions).toMatchObject({
      maxRetries: 3,
      initialReconnectionDelay: 5,
      maxReconnectionDelay: 20,
    });
    await http.settings.fetch(
      new Request("http://localhost/mcp", { headers: { "x-request": "b" } }),
      { headers: { "x-init": "c" } },
    );
    const headers = fetchMock.mock.calls[0][1].headers;
    expect(headers.get("authorization")).toBe("Bearer token");
    expect(headers.get("x-default")).toBe("a");
    expect(headers.get("x-request")).toBe("b");
    expect(headers.get("x-init")).toBe("c");
    await client({ transport: "sse", reconnect: true, token: "static" });
    expect(transports.at(-1).settings.reconnectionOptions.maxRetries).toBe(10);
    await client({ transport: "stdio", command: "node" });
    expect(transports.at(-1).url).toMatchObject({ command: "node", args: [] });
    connect.mockRejectedValueOnce(new Error("connection failed"));
    await expect(client({ reconnect: false })).rejects.toThrow("connection failed");
    expect(close).toHaveBeenCalled();
    close.mockRejectedValueOnce(new Error("close failed"));
    connect.mockRejectedValueOnce(new Error("connect failed"));
    await expect(client()).rejects.toThrow("connect failed");
    await transports.at(-1).settings.fetch("http://localhost/mcp");
  } finally {
    fetchMock.mockRestore();
  }
});

test("discovers and executes through a separate HTTP server process", async () => {
  const probe = createServer();
  await new Promise((resolve) => probe.listen(0, "127.0.0.1", resolve));
  const port = probe.address().port;
  await new Promise((resolve) => probe.close(resolve));
  const child = spawn(
    process.execPath,
    [fileURLToPath(new URL("../../bin/discript.mjs", import.meta.url)), "mcp"],
    {
      env: {
        ...Object.fromEntries(
          Object.entries(process.env).filter(
            ([key]) => !/^(DISCRIPT_|DISCORD_|TEST_GUILD$)/i.test(key),
          ),
        ),
        DISCRIPT_TEST_MODE: "1",
        DISCRIPT_MCP_PORT: String(port),
        DISCRIPT_MCP_AUTH_MODE: "none",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  const closed = new Promise((resolve) => {
    child.once("close", resolve);
    child.once("error", resolve);
  });
  let client;
  try {
    let ready = false;
    for (let attempt = 0; attempt < 200 && child.exitCode === null; attempt += 1) {
      try {
        const health = await fetchLocal(`http://127.0.0.1:${port}/healthz`, {
          signal: AbortSignal.timeout(1000),
        });
        if (health.ok) {
          ready = true;
          break;
        }
      } catch {
        /* The child may still be starting. */
      }
      await delay(100);
    }
    if (!ready) throw new Error("The MCP test server did not become ready.");
    client = await mcpClient({
      url: `http://127.0.0.1:${port}/mcp`,
      reconnect: false,
    });
    expect((await client.listTools()).tools.map((tool) => tool.name)).toContain("run_discript");
    const result = await client.callTool({
      name: "run_discript",
      arguments: {
        source: "1",
        dryRun: true,
      },
    });
    expect(JSON.parse(result.content[0].text)).toMatchObject({
      ok: true,
      exitCode: 0,
      value: {
        dryRun: true,
      },
    });
  } finally {
    await client?.close();
    child.kill("SIGTERM");
    await closed;
  }
}, 45000);
