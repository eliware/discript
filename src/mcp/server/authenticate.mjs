import { timingSafeEqual } from "node:crypto";

export default async function authenticate(header, config) {
  const mode = config.authMode ?? "none";
  if (mode === "none") return { ok: true, mode };
  const token = /^Bearer\s+(\S+)$/i.exec(header ?? "")?.[1];
  if (!token) return { ok: false };
  if (mode === "static") {
    const actual = Buffer.from(token);
    const expected = Buffer.from(config.authToken ?? "");
    return {
      ok:
        expected.length > 0 &&
        actual.length === expected.length &&
        timingSafeEqual(actual, expected),
      mode,
    };
  }
  if (mode === "bearer-passthrough") return { ok: true, mode };
  if (mode !== "oauth2" || !config.oauthIntrospectionEndpoint) return { ok: false };
  try {
    const endpoint = new URL(config.oauthIntrospectionEndpoint);
    if (
      endpoint.protocol !== "https:" &&
      !(
        endpoint.protocol === "http:" &&
        ["127.0.0.1", "localhost", "[::1]"].includes(endpoint.hostname)
      )
    )
      return { ok: false };
    const headers = { "content-type": "application/x-www-form-urlencoded" };
    if (config.oauthClientId && config.oauthClientSecret) {
      headers.authorization =
        "Basic " +
        Buffer.from(`${config.oauthClientId}:${config.oauthClientSecret}`).toString("base64");
    }
    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: new URLSearchParams({ token, resource: config.oauthResource ?? "" }),
      signal: AbortSignal.timeout(10000),
      redirect: "error",
    });
    if (!response.ok) return { ok: false };
    const claims = await response.json();
    const scopes =
      typeof claims.scope === "string" ? claims.scope.split(/\s+/).filter(Boolean) : [];
    const audience = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (
      !claims.active ||
      claims.iss !== config.oauthIssuer ||
      !audience.includes(config.oauthResource)
    )
      return { ok: false };
    if (claims.token_type && String(claims.token_type).toLowerCase() !== "bearer")
      return { ok: false };
    if (claims.exp && claims.exp <= Date.now() / 1000) return { ok: false };
    if (!(config.oauthRequiredScopes ?? []).every((scope) => scopes.includes(scope)))
      return { ok: false };
    return { ok: true, mode, scopes, subject: claims.sub };
  } catch {
    return { ok: false };
  }
}
