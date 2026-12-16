import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { fetchLocal } from "../../test-fixtures/local-network.mjs";
import startTestServer from "../../test-fixtures/mcp-server.mjs";
import "../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import closeMcpServer from "../../src/mcp/server/close-mcp-server.mjs";
import createMcpServerOptions from "../../src/mcp/server.mjs";
import startMcpServer from "../../src/mcp/server/start-mcp-server.mjs";
import mcpClient from "../../src/mcp/sdk-client.mjs";

const toolsDir = fileURLToPath(new URL("../../src/mcp/tools", import.meta.url));

describe("MCP server profile mapping", () => {
  test("maps authentication and execution limits", () => {
    const settings = createMcpServerOptions({
      token: "discord",
      mcp: {
        host: "127.0.0.1",
        endpoint: "/api/mcp",
        authMode: "static",
        authToken: "secret",
        executionTimeout: 1000,
        maxConcurrent: 2,
        maxOutputBytes: 4096,
      },
    });
    expect(settings).toMatchObject({
      host: "127.0.0.1",
      endpoint: "/api/mcp",
      auth: { mode: "static", token: "secret" },
      context: { token: "discord" },
    });
    expect(settings.context.mcpLimits.timeout).toBe(1000);
    expect(settings.context.mcpLimits.maxOutputBytes).toBe(4096);
    expect(settings.context.mcpLimits.limiter.limit).toBe(2);
  });
  test("coordinates repeated shutdown", async () => {
    const server = await startMcpServer({ httpPort: 0 });
    await Promise.all([closeMcpServer(server), closeMcpServer(server)]);
    await closeMcpServer();
  });
});

describe("MCP server integration", () => {
  test("accepts an OAuth2 token validated by a local introspection service", async () => {
    const introspection = createServer((request, response) => {
      if (request.method !== "POST" || request.url !== "/introspect") {
        response.writeHead(404).end();
        return;
      }
      let body = "";
      request.on("data", (chunk) => {
        body += chunk;
      });
      request.on("end", () => {
        expect(request.headers.authorization).toBe(
          `Basic ${Buffer.from("client:secret").toString("base64")}`,
        );
        expect(new URLSearchParams(body).get("token")).toBe("oauth-integration-token");
        expect(new URLSearchParams(body).get("resource")).toBe("http://127.0.0.1/mcp");
        response.setHeader("content-type", "application/json");
        response.end(
          JSON.stringify({
            active: true,
            iss: "http://127.0.0.1/issuer",
            aud: ["http://127.0.0.1/mcp"],
            exp: 4102444800,
            token_type: "Bearer",
            sub: "integration-agent",
            scope: "discord:read discord:write",
            secret_claim: "must-not-be-forwarded",
          }),
        );
      });
    });
    await new Promise((resolve) => introspection.listen(0, "127.0.0.1", resolve));
    const introspectionPort = introspection.address().port;
    const server = await startTestServer({
      httpPort: 0,
      endpointPath: "/mcp",
      auth: {
        mode: "oauth2",
        issuer: "http://127.0.0.1/issuer",
        resource: "http://127.0.0.1/mcp",
        requiredScopes: ["discord:read"],
        introspection: {
          introspectionEndpoint: `http://127.0.0.1:${introspectionPort}/introspect`,
          clientId: "client",
          clientSecret: "secret",
        },
      },
      toolsDir,
      log: {
        debug() {},
        info() {},
        warn() {},
        error() {},
      },
    });
    const port = server.httpInstance.address().port;
    const client = await mcpClient({
      url: `http://127.0.0.1:${port}/mcp`,
      token: "oauth-integration-token",
      reconnect: false,
    });
    try {
      expect((await client.listTools()).tools.map((tool) => tool.name)).toContain("run_discript");
      const metadata = await fetchLocal(
        `http://127.0.0.1:${port}/.well-known/oauth-protected-resource/mcp`,
      );
      expect(metadata.status).toBe(200);
      expect(await metadata.json()).toMatchObject({
        resource: "http://127.0.0.1/mcp",
      });
    } finally {
      await client.close();
      await closeMcpServer(server);
      await new Promise((resolve) => introspection.close(resolve));
    }
  }, 15000);
  test("rejects an OAuth2 token when introspection marks it inactive", async () => {
    const introspection = createServer((_request, response) => {
      response.setHeader("content-type", "application/json");
      response.end(
        JSON.stringify({
          active: false,
        }),
      );
    });
    await new Promise((resolve) => introspection.listen(0, "127.0.0.1", resolve));
    const introspectionPort = introspection.address().port;
    const server = await startTestServer({
      httpPort: 0,
      endpointPath: "/mcp",
      auth: {
        mode: "oauth2",
        issuer: "http://127.0.0.1/issuer",
        resource: "http://127.0.0.1/mcp",
        introspection: {
          introspectionEndpoint: `http://127.0.0.1:${introspectionPort}/introspect`,
        },
      },
      toolsDir,
      log: {
        debug() {},
        info() {},
        warn() {},
        error() {},
      },
    });
    const port = server.httpInstance.address().port;
    try {
      const response = await fetchLocal(`http://127.0.0.1:${port}/mcp`, {
        method: "POST",
        headers: {
          authorization: "Bearer inactive-token",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: {
            protocolVersion: "2025-06-18",
            capabilities: {},
            clientInfo: {
              name: "test",
              version: "1",
            },
          },
        }),
      });
      expect(response.status).toBe(401);
    } finally {
      await closeMcpServer(server);
      await new Promise((resolve) => introspection.close(resolve));
    }
  }, 15000);
});

describe("MCP server integration", () => {
  test("accepts a configured static bearer token", async () => {
    const server = await startTestServer({
      httpPort: 0,
      endpointPath: "/mcp",
      auth: {
        mode: "static",
        token: "integration-secret",
      },
      toolsDir,
      log: {
        debug() {},
        info() {},
        warn() {},
        error() {},
      },
    });
    const port = server.httpInstance.address().port;
    const client = await mcpClient({
      url: `http://127.0.0.1:${port}/mcp`,
      token: "integration-secret",
      reconnect: false,
    });
    try {
      expect((await client.listTools()).tools.map((tool) => tool.name)).toContain("run_discript");
    } finally {
      await client.close();
      await closeMcpServer(server);
    }
  }, 15000);
  test("rejects missing and invalid static bearer tokens", async () => {
    const server = await startTestServer({
      httpPort: 0,
      endpointPath: "/mcp",
      auth: {
        mode: "static",
        token: "integration-secret",
      },
      toolsDir,
      log: {
        debug() {},
        info() {},
        warn() {},
        error() {},
      },
    });
    const port = server.httpInstance.address().port;
    try {
      for (const headers of [
        {},
        {
          authorization: "Bearer wrong-token",
        },
      ]) {
        const response = await fetchLocal(`http://127.0.0.1:${port}/mcp`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...headers,
          },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 1,
            method: "initialize",
            params: {
              protocolVersion: "2025-06-18",
              capabilities: {},
              clientInfo: {
                name: "test",
                version: "1",
              },
            },
          }),
        });
        expect(response.status).toBe(401);
      }
    } finally {
      await closeMcpServer(server);
    }
  }, 15000);
});

test("defaults to the local HTTP profile", () => {
  expect(createMcpServerOptions()).toMatchObject({ host: "127.0.0.1", endpoint: "/mcp" });
});
