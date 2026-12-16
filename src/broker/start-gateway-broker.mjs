import net from "node:net";
import removeStaleEndpoint from "./broker/remove-stale-endpoint.mjs";
import createDiscordRuntime from "../runtime.mjs";
import getGatewaySessionLimits from "../gateway/limits.mjs";
import shouldWaitForGatewayStart from "../gateway/limits/should-wait-for-gateway-start.mjs";
import brokerEndpoint from "../broker.mjs";
import brokerAlreadyRunningError from "./broker/already-running-error.mjs";
import brokerEndpointIsActive from "./broker/endpoint-is-active.mjs";
import handleBrokerRequest from "./handle-broker-request.mjs";
import runCleanups from "../cleanup.mjs";

export default async function startGatewayBroker({
  token,
  endpoint = brokerEndpoint(token),
  runtimeOptions = {},
  enforceSessionLimit = true,
  limits,
  onClose,
} = {}) {
  const sessionLimits =
    limits ??
    (!runtimeOptions.client && enforceSessionLimit
      ? await getGatewaySessionLimits({ token })
      : null);
  if (sessionLimits && shouldWaitForGatewayStart(sessionLimits))
    throw Object.assign(
      new Error(
        `Discord Gateway session-start limit exhausted; retry after ${sessionLimits.resetAfter}ms.`,
      ),
      { code: "GATEWAY_SESSION_LIMIT", exitCode: 6, resetAfter: sessionLimits.resetAfter },
    );
  if (await brokerEndpointIsActive(endpoint)) throw brokerAlreadyRunningError(endpoint);
  const runtime = await createDiscordRuntime({ token, ...runtimeOptions });
  let closeBroker;
  let onCloseHandler = onClose;
  const server = net.createServer((socket) => {
    let buffer = "";
    socket.setEncoding("utf8");
    socket.on("data", (data) => {
      buffer += data;
      let newline;
      while ((newline = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, newline);
        buffer = buffer.slice(newline + 1);
        void handleBrokerRequest(line, socket, runtime, () => closeBroker?.());
      }
    });
  });
  try {
    await removeStaleEndpoint(endpoint);
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(endpoint, resolve);
    });
  } catch (error) {
    await runtime.shutdown().catch(() => undefined);
    if (error.code === "EADDRINUSE" || error.code === "EPIPE")
      throw brokerAlreadyRunningError(endpoint);
    throw error;
  }
  let closePromise;
  closeBroker = async () => {
    if (closePromise) return closePromise;
    closePromise = (async () => {
      await runCleanups([
        () => onCloseHandler?.(),
        () => runtime.shutdown(),
        () => new Promise((resolve) => server.close(resolve)),
      ]);
    })();
    return closePromise;
  };
  return {
    endpoint,
    runtime,
    setOnClose(callback) {
      onCloseHandler = callback;
    },
    close: closeBroker,
  };
}
