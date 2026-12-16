import { jest } from "@jest/globals";
import { fetchLocal } from "../../../test-fixtures/local-network.mjs";
import "../../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import mcpClient from "../../../src/mcp/sdk-client.mjs";
import closeMcpServer from "../../../src/mcp/server/close-mcp-server.mjs";
import startMcpServer from "../../../src/mcp/server/start-mcp-server.mjs";
describe("MCP server/client HTTP integration", () => {
  test("discovers help and executes a dry-run through the real transport", async () => {
    const server = await startMcpServer({
      config: {
        mcp: {
          authMode: "none",
        },
      },
      httpPort: 0,
    });
    const port = server.httpInstance.address().port;
    const client = await mcpClient({
      url: `http://127.0.0.1:${port}/mcp`,
      reconnect: false,
    });
    try {
      const health = await fetchLocal(`http://127.0.0.1:${port}/healthz`);
      expect(health.status).toBe(200);
      expect(await health.json()).toMatchObject({
        ok: true,
        service: "discript-mcp",
        ready: true,
      });
      expect(client.getInstructions?.()).toContain("Discript is a Discord scripting runtime");
      const tools = await client.listTools();
      const resources = await client.listResources();
      const prompts = await client.listPrompts();
      expect(tools.tools.map((tool) => tool.name)).toContain("run_discript");
      expect(resources.resources.map((resource) => resource.uri)).toContain("discript://help");
      expect(prompts.prompts.map((prompt) => prompt.name)).toContain("safe-mutation");
      const help = await client.readResource({
        uri: "discript://help",
      });
      expect(help.contents[0].text).toContain("run_discript");
      const catalog = await client.readResource({
        uri: "discript://commands",
      });
      expect(JSON.parse(catalog.contents[0].text)).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            name: "guilds list",
          }),
        ]),
      );
      const example = await client.readResource({
        uri: "discript://examples/list-guilds",
      });
      expect(example.contents[0].text).toContain("guilds");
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
      await client.close();
      await closeMcpServer(server);
    }
  }, 15000);
});
test("configures TLS, rejects unsafe requests, and cleans up failed transports", async () => {
  jest.resetModules();
  const apps = [];
  let failListen = false;
  const server = {
    connect: jest.fn(),
    close: jest.fn(async () => {}),
  };
  const handleRequest = jest.fn(async () => {});
  const readFile = jest.fn(async (path) => Buffer.from(path));
  function fastify(options) {
    const app = {
      options,
      hooks: {},
      routes: {},
      server: {
        address: () => ({
          port: 1234,
        }),
      },
      addHook(name, fn) {
        this.hooks[name] = fn;
      },
      get(path, fn) {
        this.routes[path] = fn;
      },
      post(path, fn) {
        this.routes[path] = fn;
      },
      route(route) {
        this.routes[route.url + ":other"] = route.handler;
      },
      listen: jest.fn(async () => {
        if (failListen) throw new Error("listen failed");
      }),
      close: jest.fn(async () => {}),
    };
    apps.push(app);
    return app;
  }
  class Transport {
    handleRequest = handleRequest;
  }
  jest.unstable_mockModule("fastify", () => ({
    default: fastify,
  }));
  jest.unstable_mockModule("node:fs/promises", () => ({
    readFile,
  }));
  jest.unstable_mockModule("@modelcontextprotocol/sdk/server/stdio.js", () => ({
    StdioServerTransport: Transport,
  }));
  jest.unstable_mockModule("@modelcontextprotocol/sdk/server/streamableHttp.js", () => ({
    StreamableHTTPServerTransport: Transport,
  }));
  jest.unstable_mockModule("../../../src/mcp/server/create-server.mjs", () => ({
    default: () => server,
  }));
  const { default: start } = await import("../../../src/mcp/server/start-mcp-server.mjs");
  expect(
    await start({
      stdio: true,
    }),
  ).toBe(server);
  await expect(
    start({
      transport: "https",
    }),
  ).rejects.toThrow("TLS key and certificate");
  const result = await start({
    config: {
      mcp: {
        httpPort: 0,
        httpsPort: 0,
        tlsKeyFile: "key",
        tlsCertFile: "cert",
        tlsCaFile: "ca",
        httpRedirect: true,
      },
    },
  });
  expect(result.httpsInstance).toBeDefined();
  expect(apps[0].options.https).toMatchObject({
    key: Buffer.from("key"),
    cert: Buffer.from("cert"),
    ca: Buffer.from("ca"),
  });
  const reply = {
    code: jest.fn().mockReturnThis(),
    send: jest.fn(),
    redirect: jest.fn(),
    header: jest.fn().mockReturnThis(),
  };
  const hook = apps[1].hooks.onRequest;
  await hook(
    {
      hostname: "evil.example",
      headers: {},
    },
    reply,
  );
  expect(reply.code).toHaveBeenCalledWith(403);
  await hook(
    {
      hostname: "localhost",
      headers: {},
      url: "/mcp",
    },
    reply,
  );
  expect(reply.redirect).toHaveBeenCalledWith("https://127.0.0.1:1234/mcp", 308);
  const secureHook = apps[0].hooks.onRequest;
  await secureHook(
    {
      hostname: "127.0.0.1",
      headers: {
        origin: "https://evil.example",
      },
    },
    reply,
  );
  expect(reply.code).toHaveBeenCalledWith(403);
  await secureHook(
    {
      hostname: "localhost",
      headers: {},
    },
    reply,
  );
  const raw = {
    on: jest.fn(),
    headersSent: false,
    writeHead: jest.fn(),
    end: jest.fn(),
  };
  const response = {
    ...reply,
    raw,
    hijack: jest.fn(),
  };
  const post = apps[0].routes["/mcp"];
  handleRequest.mockRejectedValueOnce(new Error("failed"));
  await post(
    {
      headers: {},
      raw: {},
      body: {},
    },
    response,
  );
  expect(raw.writeHead).toHaveBeenCalledWith(500);
  expect(raw.end).toHaveBeenCalled();
  expect(server.close).toHaveBeenCalled();
  server.close.mockRejectedValueOnce(new Error("already closed"));
  raw.on.mock.calls[0][1]();
  raw.headersSent = true;
  handleRequest.mockRejectedValueOnce(new Error("failed"));
  await post(
    {
      headers: {},
      raw: {},
      body: {},
    },
    response,
  );
  expect(await apps[0].routes["/healthz"]()).toMatchObject({
    ready: true,
  });
  await start();
  await start({
    config: {
      mcp: {
        httpsPort: 0,
        tlsKey: "key",
        tlsCert: "cert",
        tlsCa: "ca",
        authMode: "oauth2",
        oauthResource: "https://example.test/mcp",
      },
    },
  });
  const metadata = apps.at(-1).routes["/.well-known/oauth-protected-resource/mcp"];
  expect(await metadata()).toMatchObject({
    scopes_supported: [],
  });
  failListen = true;
  await expect(start()).rejects.toThrow("listen failed");
  expect(apps.at(-1).close).toHaveBeenCalled();
});
