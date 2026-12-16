import { createHash } from "node:crypto";
import { homedir, platform } from "node:os";
import { posix } from "node:path";

export default function brokerEndpoint(token, home = homedir(), os = platform()) {
  const id = createHash("sha256").update(String(token)).digest("hex").slice(0, 20);
  return os === "win32" ? `\\\\.\\pipe\\discript-${id}` : posix.join(home, `.discript-${id}.sock`);
}

export { default as startGatewayBroker } from "./broker/start-gateway-broker.mjs";
export { default as brokerRequest } from "./broker/broker/request.mjs";
