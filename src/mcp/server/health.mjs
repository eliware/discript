export default function registerHealthRoutes(app, context) {
  app.get("/health", async () => ({ ok: true }));
  app.get("/ready", async (_request, reply) => {
    const ready = context.runtime?.client?.isReady?.() ?? true;
    return reply.code(ready ? 200 : 503).send({ ready });
  });
  app.get("/healthz", async () => ({
    ok: true,
    service: "discript-mcp",
    ready: context.runtime?.client?.isReady?.() ?? true,
  }));
}
