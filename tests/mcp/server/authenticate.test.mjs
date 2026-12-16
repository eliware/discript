import closeMcpServer from "../../../src/mcp/server/close-mcp-server.mjs";
import { fetchLocal } from "../../../test-fixtures/local-network.mjs";
import startTestServer from "../../../test-fixtures/mcp-server.mjs";
import { fileURLToPath as passthroughFileURL } from "node:url";
import passthroughClient from "../../../src/mcp/sdk-client.mjs";
import subject from "../../../src/mcp/server/authenticate.mjs";
import { jest } from "@jest/globals";
import { expect, test } from "@jest/globals";
test("validates OAuth claims and handles introspection failures", async () => {
  const config = {
    authMode: "oauth2",
    oauthIntrospectionEndpoint: "https://issuer.example/introspect",
    oauthIssuer: "issuer",
    oauthResource: "resource",
    oauthRequiredScopes: ["discord:read"],
    oauthClientId: "client",
    oauthClientSecret: "secret",
  };
  const claims = {
    active: true,
    iss: "issuer",
    aud: ["resource"],
    scope: "discord:read discord:write",
    token_type: "Bearer",
    exp: 4102444800,
    sub: "agent",
  };
  const fetchMock = jest.spyOn(globalThis, "fetch");
  try {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => claims,
    });
    await expect(subject("Bearer token", config)).resolves.toEqual({
      ok: true,
      mode: "oauth2",
      scopes: ["discord:read", "discord:write"],
      subject: "agent",
    });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.any(URL),
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          authorization: "Basic " + Buffer.from("client:secret").toString("base64"),
        }),
        redirect: "error",
      }),
    );
    for (const changes of [
      {
        active: false,
      },
      {
        iss: "other",
      },
      {
        aud: "other",
      },
      {
        token_type: "MAC",
      },
      {
        exp: 1,
      },
      {
        scope: "discord:write",
      },
      {
        scope: null,
      },
    ]) {
      fetchMock.mockResolvedValue({
        ok: true,
        json: async () => ({
          ...claims,
          ...changes,
        }),
      });
      await expect(subject("Bearer token", config)).resolves.toEqual({
        ok: false,
      });
    }
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        ...claims,
        aud: "resource",
      }),
    });
    await expect(
      subject("Bearer token", {
        ...config,
        oauthClientSecret: undefined,
      }),
    ).resolves.toMatchObject({
      ok: true,
    });
    fetchMock.mockResolvedValue({
      ok: false,
    });
    await expect(subject("Bearer token", config)).resolves.toEqual({
      ok: false,
    });
    fetchMock.mockRejectedValue(new Error("unavailable"));
    await expect(subject("Bearer token", config)).resolves.toEqual({
      ok: false,
    });
    for (const endpoint of ["http://remote.example/introspect", "invalid"]) {
      await expect(
        subject("Bearer token", {
          ...config,
          oauthIntrospectionEndpoint: endpoint,
        }),
      ).resolves.toEqual({
        ok: false,
      });
    }
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => claims,
    });
    await expect(
      subject("Bearer token", {
        ...config,
        oauthIntrospectionEndpoint: "http://localhost/introspect",
      }),
    ).resolves.toMatchObject({
      ok: true,
    });
  } finally {
    fetchMock.mockRestore();
  }
});
test("checks authentication modes and malformed headers", async () => {
  await expect(subject(undefined, {})).resolves.toEqual({
    ok: true,
    mode: "none",
  });
  await expect(
    subject("Basic token", {
      authMode: "static",
    }),
  ).resolves.toEqual({
    ok: false,
  });
  await expect(
    subject("Bearer token", {
      authMode: "static",
      authToken: "token",
    }),
  ).resolves.toEqual({
    ok: true,
    mode: "static",
  });
  await expect(
    subject("Bearer token", {
      authMode: "static",
      authToken: "wrong",
    }),
  ).resolves.toEqual({
    ok: false,
    mode: "static",
  });
  await expect(
    subject("Bearer token", {
      authMode: "static",
    }),
  ).resolves.toEqual({
    ok: false,
    mode: "static",
  });
  await expect(
    subject("Bearer token", {
      authMode: "bearer-passthrough",
    }),
  ).resolves.toEqual({
    ok: true,
    mode: "bearer-passthrough",
  });
  await expect(
    subject("Bearer token", {
      authMode: "unknown",
    }),
  ).resolves.toEqual({
    ok: false,
  });
  await expect(
    subject("Bearer token", {
      authMode: "oauth2",
    }),
  ).resolves.toEqual({
    ok: false,
  });
});

test("defaults optional OAuth resource and scope settings", async () => {
  const fetchMock = jest.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    json: async () => ({ active: true, iss: "issuer", aud: "resource" }),
  });
  try {
    const config = {
      authMode: "oauth2",
      oauthIntrospectionEndpoint: "https://issuer.example/introspect",
      oauthIssuer: "issuer",
    };
    await expect(subject("Bearer token", config)).resolves.toEqual({ ok: false });
    expect(fetchMock.mock.calls[0][1].body.get("resource")).toBe("");
    await expect(
      subject("Bearer token", { ...config, oauthResource: "resource" }),
    ).resolves.toMatchObject({ ok: true, scopes: [] });
  } finally {
    fetchMock.mockRestore();
  }
});

const toolsDir = passthroughFileURL(new URL("../../../src/mcp/tools", import.meta.url));
test("enforces bearer passthrough and advertises the configured CORS origin", async () => {
  const server = await startTestServer({
    httpPort: 0,
    endpointPath: "/mcp",
    auth: {
      mode: "bearer-passthrough",
    },
    allowedOrigins: ["https://agent.example"],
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
    const cors = await fetchLocal(`http://127.0.0.1:${port}/mcp`, {
      method: "OPTIONS",
      headers: {
        origin: "https://agent.example",
      },
    });
    expect(cors.status).toBe(204);
    expect(cors.headers.get("access-control-allow-origin")).toBe("https://agent.example");
    const unauthorized = await fetchLocal(`http://127.0.0.1:${port}/mcp`, {
      method: "POST",
      headers: {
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
    expect(unauthorized.status).toBe(401);
    const client = await passthroughClient({
      url: `http://127.0.0.1:${port}/mcp`,
      token: "passthrough-token",
      reconnect: false,
    });
    try {
      expect((await client.listTools()).tools.map((tool) => tool.name)).toContain("run_discript");
    } finally {
      await client.close();
    }
  } finally {
    await closeMcpServer(server);
  }
}, 15000);
