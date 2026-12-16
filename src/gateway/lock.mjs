import { createHash } from "node:crypto";
import { join } from "node:path";
import { tmpdir } from "node:os";

export default function gatewayLockPath(token, directory = tmpdir()) {
  const digest = createHash("sha256").update(String(token)).digest("hex").slice(0, 24);
  return join(directory, `discript-gateway-${digest}.lock`);
}

export { default as acquireGatewayIdentifyLock } from "./lock/acquire-gateway-identify-lock.mjs";
