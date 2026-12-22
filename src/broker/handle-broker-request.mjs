import createRequestId from "../execution/result.mjs";
import executionFailure from "../execution/result/execution/failure.mjs";
import executionSuccess from "../execution/result/execution/success.mjs";
import reply from "./reply.mjs";

export default async function handleBrokerRequest(line, socket, runtime, close) {
  let requestId = createRequestId();
  try {
    const request = JSON.parse(line);
    requestId = request.requestId ?? requestId;
    if (request.method === "status")
      reply(socket, { ok: true, ready: runtime.client.isReady?.() ?? true });
    else if (request.method === "shutdown") {
      reply(socket, { ok: true });
      await close?.();
    } else if (request.method === "command") {
      const executeDirectCommand = (await import("../cli/commands/index.mjs")).default;
      const value = await executeDirectCommand(request.command, request.options ?? {}, { runtime });
      reply(socket, executionSuccess(value, { requestId }));
    } else if (request.method === "script") {
      const executeInput = (await import("../cli/script.mjs")).default;
      const value = await executeInput(
        { kind: "source", source: request.source, origin: "broker" },
        request.options ?? {},
        { runtime, stdout: () => {} },
      );
      reply(socket, executionSuccess(value, { requestId }));
    } else
      reply(
        socket,
        executionFailure(
          Object.assign(new Error("Unknown broker method."), {
            code: "UNKNOWN_BROKER_METHOD",
            exitCode: 2,
          }),
          { requestId },
        ),
      );
  } catch (error) {
    reply(socket, executionFailure(error, { requestId }));
  }
}
