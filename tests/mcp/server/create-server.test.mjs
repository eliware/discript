import { createServer } from "node:http";
import { delay } from "../../../test-fixtures/timing.mjs";
import { spawnTestProcess as spawn } from "../../../test-fixtures/local-network.mjs";
import {
  requestLocalTls,
  runOpenSsl as execFileSync,
} from "../../../test-fixtures/local-network.mjs";
import {
  createTemporaryDirectory as mkdtemp,
  removeDirectory as rm,
} from "../../../test-fixtures/files.mjs";
import { join } from "node:path";
import subject from "../../../src/mcp/server/create-server.mjs";
import { fetchLocal } from "../../../test-fixtures/local-network.mjs";
import startTestServer from "../../../test-fixtures/mcp-server.mjs";
import "../../../test-fixtures/setup-env.mjs";
import { expect, test } from "@jest/globals";
import { fileURLToPath } from "node:url";
const toolsDir = fileURLToPath(new URL("../../../src/mcp/tools", import.meta.url));
import closeMcpServer from "../../../src/mcp/server/close-mcp-server.mjs";
test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});
test("returns protocol errors for malformed HTTP MCP requests", async () => {
  const server = await startTestServer({
    httpPort: 0,
    endpointPath: "/mcp",
    auth: {
      mode: "none",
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
    const malformed = await fetchLocal(`http://127.0.0.1:${port}/mcp`, {
      method: "POST",
      headers: {
        accept: "application/json, text/event-stream",
        "content-type": "application/json",
      },
      body: "{",
    });
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toHaveProperty("error");
    const unsupported = await fetchLocal(`http://127.0.0.1:${port}/mcp`, {
      method: "GET",
      headers: {
        accept: "application/json, text/event-stream",
      },
    });
    expect([404, 405]).toContain(unsupported.status);
  } finally {
    await closeMcpServer(server);
  }
}, 15000);
test("discovers a Discript server over HTTPS with TLS files", async () => {
  const directory = await mkdtemp("discript-mcp-tls-");
  const keyFile = join(directory, "key.pem");
  const certFile = join(directory, "cert.pem");
  try {
    execFileSync(
      "openssl",
      [
        "req",
        "-x509",
        "-newkey",
        "rsa:2048",
        "-nodes",
        "-keyout",
        keyFile,
        "-out",
        certFile,
        "-subj",
        "/CN=localhost",
        "-days",
        "1",
      ],
      {
        stdio: "ignore",
      },
    );
  } catch (error) {
    await rm(directory, {
      recursive: true,
      force: true,
    });
    if (error?.code === "ENOENT") return;
    throw error;
  }
  const server = await startTestServer({
    httpPort: null,
    httpsPort: 0,
    endpointPath: "/mcp",
    tls: {
      keyFile,
      certFile,
    },
    auth: {
      mode: "none",
    },
    toolsDir,
    log: {
      debug() {},
      info() {},
      warn() {},
      error() {},
    },
  });
  const port = server.httpsInstance.address().port;
  try {
    const response = await new Promise((resolve, reject) => {
      const body = JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-06-18",
          capabilities: {},
          clientInfo: {
            name: "https-test",
            version: "1",
          },
        },
      });
      const request = requestLocalTls(
        `https://localhost:${port}/mcp`,
        {
          method: "POST",
          rejectUnauthorized: false,
          headers: {
            accept: "application/json, text/event-stream",
            "content-type": "application/json",
            "content-length": Buffer.byteLength(body),
          },
        },
        (response) => {
          let text = "";
          response.setEncoding("utf8");
          response.on("data", (chunk) => {
            text += chunk;
          });
          response.on("end", () =>
            resolve({
              status: response.statusCode,
              body: text,
            }),
          );
        },
      );
      request.on("error", reject);
      request.end(body);
    });
    expect(response.status).toBe(200);
    expect(response.body).toContain("discript");
    await expect(
      new Promise((resolve, reject) => {
        const request = requestLocalTls(
          `https://localhost:${port}/mcp`,
          {
            method: "POST",
            headers: {
              accept: "application/json, text/event-stream",
              "content-type": "application/json",
            },
          },
          resolve,
        );
        request.on("error", reject);
        request.end();
      }),
    ).rejects.toMatchObject({
      code: expect.stringMatching(/SELF_SIGNED|CERT/),
    });
  } finally {
    await closeMcpServer(server);
    await rm(directory, {
      recursive: true,
      force: true,
    });
  }
}, 30000);
import mcpClient from "../../../src/mcp/sdk-client.mjs";

test("discovers and executes through a separate HTTP server process", async () => {
  const probe = createServer();
  await new Promise((resolve) => probe.listen(0, "127.0.0.1", resolve));
  const port = probe.address().port;
  await new Promise((resolve) => probe.close(resolve));
  const child = spawn(
    process.execPath,
    [fileURLToPath(new URL("../../../bin/discript.mjs", import.meta.url)), "mcp"],
    {
      env: {
        ...process.env,
        DISCRIPT_MCP_PORT: String(port),
        DISCRIPT_MCP_AUTH_MODE: "none",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  let client;
  try {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      try {
        const health = await fetchLocal(`http://127.0.0.1:${port}/healthz`);
        if (health.ok) break;
      } catch {
        /* The child may still be starting. */
      }
      await delay(100);
    }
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
    const closed = new Promise((resolve) => child.once("close", resolve));
    child.kill("SIGTERM");
    await closed;
  }
}, 30000);
