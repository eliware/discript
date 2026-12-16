import { closePromises } from "./values.mjs";

export default async function closeMcpServer(server) {
  if (!server) return;
  if (closePromises.has(server)) return closePromises.get(server);
  const closing = server.apps
    ? Promise.all(server.apps.map((app) => app.close())).then(() => undefined)
    : Promise.resolve(server.close?.());
  closePromises.set(server, closing);
  return closing;
}
