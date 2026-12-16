import { readFile } from "node:fs/promises";
import { isIP } from "node:net";
import Fastify from "fastify";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import createMcpServerOptions from "../server.mjs";
import createServer from "./create-server.mjs";
import authenticate from "./authenticate.mjs";

export default async function startMcpServer({
  config = {},
  stdio = false,
  httpPort,
  transport,
  token,
  context = {},
  ...options
} = {}) {
  const settings = createMcpServerOptions(config, { ...options, token, context });
  if (stdio) {
    const server = createServer(settings.context);
    await server.connect(new StdioServerTransport());
    return server;
  }
  const mcp = config.mcp ?? {};
  const port = httpPort ?? mcp.port ?? 8765;
  const http = mcp.httpPort ?? ((transport ?? mcp.transport) === "https" ? null : port);
  const https = mcp.httpsPort ?? ((transport ?? mcp.transport) === "https" ? port : null);
  const apps = [];
  const result = { apps };
  try {
    for (const [kind, selectedPort] of [
      ["https", https],
      ["http", http],
    ]) {
      if (selectedPort === null || selectedPort === undefined) continue;
      const tls =
        kind === "https"
          ? {
              key: mcp.tlsKeyFile ? await readFile(mcp.tlsKeyFile) : mcp.tlsKey,
              cert: mcp.tlsCertFile ? await readFile(mcp.tlsCertFile) : mcp.tlsCert,
              ...(mcp.tlsCaFile || mcp.tlsCa
                ? { ca: mcp.tlsCaFile ? await readFile(mcp.tlsCaFile) : mcp.tlsCa }
                : {}),
            }
          : null;
      if (tls && (!tls.key || !tls.cert))
        throw new Error("HTTPS requires a TLS key and certificate.");
      const app = Fastify(tls ? { https: tls } : {});
      apps.push(app);
      app.addHook("onRequest", async (request, reply) => {
        const hostname = request.hostname.replace(/^\[|\]$/g, "");
        if (!isIP(hostname) && hostname !== "localhost" && hostname !== settings.host) {
          return reply.code(403).send({ error: "Host denied." });
        }
        if (kind === "http" && mcp.httpRedirect && result.httpsInstance?.address()) {
          const address = result.httpsInstance.address();
          return reply.redirect(`https://${settings.host}:${address.port}${request.url}`, 308);
        }
        const origin = request.headers.origin;
        const allowed = mcp.allowedOrigins ?? [];
        if (origin && !allowed.includes(origin))
          return reply.code(403).send({ error: "Origin denied." });
        if (origin) {
          reply.header("access-control-allow-origin", origin);
          reply.header("vary", "Origin");
          reply.header(
            "access-control-allow-headers",
            "authorization, content-type, mcp-session-id, mcp-protocol-version",
          );
          reply.header("access-control-allow-methods", "GET, POST, DELETE, OPTIONS");
        }
        if (request.method === "OPTIONS") return reply.code(204).send();
      });
      if (mcp.authMode === "oauth2" && mcp.oauthResource) {
        const resource = new URL(mcp.oauthResource);
        app.get(`/.well-known/oauth-protected-resource${resource.pathname}`, async () => ({
          resource: mcp.oauthResource,
          authorization_servers: [mcp.oauthIssuer],
          scopes_supported: mcp.oauthRequiredScopes ?? [],
        }));
      }
      app.get("/healthz", async () => ({
        ok: true,
        service: "discript-mcp",
        ready: context.runtime?.client?.isReady?.() ?? true,
      }));
      app.post(settings.endpoint, async (request, reply) => {
        const auth = await authenticate(request.headers.authorization, mcp);
        if (!auth.ok) return reply.code(401).send({ error: "Unauthorized." });
        const server = createServer({ ...settings.context, mcpAuth: auth });
        const transport = new StreamableHTTPServerTransport({
          sessionIdGenerator: undefined,
          enableJsonResponse: true,
        });
        reply.hijack();
        reply.raw.on("close", () => {
          void server.close().catch(() => undefined);
        });
        try {
          await server.connect(transport);
          await transport.handleRequest(request.raw, reply.raw, request.body);
        } catch {
          await server.close();
          if (!reply.raw.headersSent) reply.raw.writeHead(500);
          reply.raw.end();
        }
      });
      app.route({
        method: ["GET", "DELETE", "OPTIONS", "PATCH", "PUT"],
        url: settings.endpoint,
        handler: async (_request, reply) => reply.code(405).send(),
      });
      await app.listen({ host: settings.host, port: Number(selectedPort) });
      result[`${kind}Instance`] = app.server;
    }
    return result;
  } catch (error) {
    await Promise.allSettled(apps.map((app) => app.close()));
    throw error;
  }
}
