import "../../../test-fixtures/setup-env.mjs";
import { expect, test } from "@jest/globals";
import { fetchLocal } from "../../../test-fixtures/local-network.mjs";
import closeMcpServer from "../../../src/mcp/server/close-mcp-server.mjs";
import startMcpServer from "../../../src/mcp/server/start-mcp-server.mjs";

test("reports liveness and runtime readiness without exposing details", async () => {
  let ready = false;
  const server = await startMcpServer({
    httpPort: 0,
    context: { runtime: { client: { isReady: () => ready } } },
  });
  const base = `http://127.0.0.1:${server.httpInstance.address().port}`;
  try {
    const health = await fetchLocal(base + "/health");
    expect(health.status).toBe(200);
    expect(await health.json()).toEqual({ ok: true });
    const unavailable = await fetchLocal(base + "/ready");
    expect(unavailable.status).toBe(503);
    expect(await unavailable.json()).toEqual({ ready: false });
    ready = true;
    const available = await fetchLocal(base + "/ready");
    expect(available.status).toBe(200);
    expect(await available.json()).toEqual({ ready: true });
    const legacy = await fetchLocal(base + "/healthz");
    expect(await legacy.json()).toEqual({ ok: true, service: "discript-mcp", ready: true });
    const denied = await fetchLocal(base + "/health", {
      headers: { origin: "https://example.com" },
    });
    expect(denied.status).toBe(403);
  } finally {
    await closeMcpServer(server);
  }
});

test("treats a runtime without a Discord client as ready", async () => {
  const server = await startMcpServer({ httpPort: 0 });
  try {
    const response = await fetchLocal(
      `http://127.0.0.1:${server.httpInstance.address().port}/ready`,
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ready: true });
  } finally {
    await closeMcpServer(server);
  }
});
