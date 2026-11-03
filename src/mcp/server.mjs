import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { once } from 'node:events';
import http from 'node:http';
import https from 'node:https';
import { mcpServer } from '@eliware/mcp-server';
import { createConcurrencyLimiter } from './limits.mjs';

const toolsDir = join(dirname(fileURLToPath(import.meta.url)), 'tools');
const closePromises = new WeakMap();

export function createMcpServerOptions(config = {}, { stdio = false, port, transport, token, context = {}, ...options } = {}) {
  const mcp = config.mcp ?? {};
  const host = mcp.host ?? '127.0.0.1';
  const selectedTransport = transport ?? mcp.transport ?? 'http';
  const selectedPort = port ?? mcp.port ?? 8765;
  const configuredHttpPort = mcp.httpPort ?? (selectedTransport === 'https' ? null : selectedPort);
  const configuredHttpsPort = mcp.httpsPort ?? (selectedTransport === 'https' ? selectedPort : null);
  const authMode = mcp.authMode ?? 'none';
  const auth = authMode === 'none'
    ? { mode: 'none' }
    : {
      mode: authMode,
      ...(mcp.authToken ? { token: mcp.authToken } : {}),
      ...(authMode === 'oauth2' ? {
        issuer: mcp.oauthIssuer,
        resource: mcp.oauthResource,
        requiredScopes: mcp.oauthRequiredScopes ?? [],
        introspection: { introspectionEndpoint: mcp.oauthIntrospectionEndpoint, clientId: mcp.oauthClientId, clientSecret: mcp.oauthClientSecret },
      } : {}),
    };
  const tls = {
    ...(mcp.tlsKeyFile ? { keyFile: mcp.tlsKeyFile } : {}),
    ...(mcp.tlsCertFile ? { certFile: mcp.tlsCertFile } : {}),
    ...(mcp.tlsCaFile ? { caFile: mcp.tlsCaFile } : {}),
    ...(mcp.tlsKey && !mcp.tlsKeyFile ? { key: mcp.tlsKey } : {}),
    ...(mcp.tlsCert && !mcp.tlsCertFile ? { cert: mcp.tlsCert } : {}),
    ...(mcp.tlsCa && !mcp.tlsCaFile ? { ca: mcp.tlsCa } : {}),
  };
  return {
    ...options,
    configureApp: async app => {
      app.get('/healthz', (_request, response) => response.json({ ok: true, service: 'discript-mcp', ready: context.runtime?.client?.isReady?.() ?? true }));
      await options.configureApp?.(app);
    },
    ...(stdio ? { httpPort: null, httpsPort: undefined } : {
      httpPort: configuredHttpPort,
      httpsPort: configuredHttpsPort ?? undefined,
      createHttpServer: app => bindServer(http.createServer(app), host),
      createHttpsServer: (tls, app) => bindServer(https.createServer(tls, app), host),
    }),
    endpointPath: mcp.endpoint ?? '/mcp',
    auth,
    tls,
    httpRedirect: Boolean(mcp.httpRedirect),
    allowedOrigins: mcp.allowedOrigins ?? [],
    context: {
      token: token ?? config.token ?? null,
      mcpLog: context.mcpLog ?? options.log ?? {},
      mcpLimits: { timeout: mcp.executionTimeout ?? 300000, maxOutputBytes: mcp.maxOutputBytes ?? 1048576, limiter: createConcurrencyLimiter(mcp.maxConcurrent ?? 4, mcp.maxPending ?? 32) },
      ...context,
    },
    stdio,
  };
}

function bindServer(server, host) {
  const listen = server.listen.bind(server);
  server.listen = (port, callback) => listen(port, host, callback);
  return server;
}

export async function startMcpServer({ config = {}, stdio = false, httpPort, transport, token, context = {}, ...options } = {}) {
  const server = await mcpServer({
    ...createMcpServerOptions(config, { ...options, stdio, port: httpPort, transport, token, context }),
    toolsDir,
  });
  const instances = [server.httpInstance, server.httpsInstance].filter(Boolean);
  await Promise.all(instances.map(instance => (
    instance.listening ? Promise.resolve() : once(instance, 'listening')
  )));
  return server;
}

export async function closeMcpServer(server) {
  if (!server) return;
  const existing = closePromises.get(server);
  if (existing) return existing;
  const closing = (async () => {
    await server.transport?.close?.();
    await Promise.all([
      closeHttpInstance(server.httpInstance),
      closeHttpInstance(server.httpsInstance),
    ]);
  })();
  closePromises.set(server, closing);
  return closing;
}

function closeHttpInstance(instance) {
  if (!instance) return Promise.resolve();
  return new Promise(resolve => instance.close(() => resolve()));
}
