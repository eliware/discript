import net from "node:net";
import createRequestId from "../../execution/result.mjs";
import brokerEndpoint from "../../broker.mjs";

export default async function brokerRequest({
  token,
  endpoint = brokerEndpoint(token),
  method,
  timeout = 5000,
  ...payload
} = {}) {
  return await new Promise((resolve, reject) => {
    const requestId = payload.requestId ?? createRequestId();
    const socket = net.createConnection(endpoint);
    let buffer = "";
    const timer = setTimeout(() => {
      socket.destroy();
      reject(
        Object.assign(new Error(`Gateway broker request timed out after ${timeout}ms.`), {
          code: "BROKER_TIMEOUT",
          exitCode: 6,
        }),
      );
    }, timeout);
    socket.setEncoding("utf8");
    socket.on("data", (data) => {
      buffer += data;
      const newline = buffer.indexOf("\n");
      if (newline < 0) return;
      clearTimeout(timer);
      socket.end();
      try {
        resolve(JSON.parse(buffer.slice(0, newline)));
      } catch (error) {
        reject(
          Object.assign(new Error("Gateway broker returned an invalid response."), {
            code: "BROKER_INVALID_RESPONSE",
            exitCode: 1,
            cause: error,
          }),
        );
      }
    });
    socket.on("error", (error) => {
      clearTimeout(timer);
      reject(
        Object.assign(new Error(`Gateway broker is unavailable: ${error.message}`), {
          code: "BROKER_UNAVAILABLE",
          exitCode: 1,
          cause: error,
        }),
      );
    });
    socket.on("connect", () =>
      socket.write(`${JSON.stringify({ method, requestId, ...payload })}\n`),
    );
  });
}
