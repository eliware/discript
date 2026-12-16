import startMcpServer from "../src/mcp/server/start-mcp-server.mjs";
export default async function startTestServer(options) {
  const auth = options.auth ?? {};
  const tls = options.tls ?? {};
  return startMcpServer({
    transport: options.httpsPort !== undefined ? "https" : "http",
    httpPort: options.httpsPort ?? options.httpPort,
    config: {
      mcp: {
        endpoint: options.endpointPath,
        authMode: auth.mode,
        authToken: auth.token,
        allowedOrigins: options.allowedOrigins,
        tlsKeyFile: tls.keyFile,
        tlsCertFile: tls.certFile,
        oauthIssuer: auth.issuer,
        oauthResource: auth.resource,
        oauthRequiredScopes: auth.requiredScopes,
        oauthIntrospectionEndpoint: auth.introspection?.introspectionEndpoint,
        oauthClientId: auth.introspection?.clientId,
        oauthClientSecret: auth.introspection?.clientSecret,
      },
    },
  });
}
