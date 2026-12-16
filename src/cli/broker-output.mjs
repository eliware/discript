import loadConfig from "../config/load-config.mjs";
import brokerRequest from "../broker/broker/request.mjs";
import writeResult from "../output.mjs";

export default async function runBrokerCommand(command, options, stdout) {
  const config = loadConfig();
  const token = config.token;
  if (!token && !config.socketPath)
    throw Object.assign(new Error("DISCORD_TOKEN is not set."), {
      code: "DISCORD_TOKEN_MISSING",
      exitCode: 4,
    });
  const result = await brokerRequest({
    token,
    endpoint: config.socketPath ?? undefined,
    method: "command",
    command,
    options,
  });
  if (!result.ok)
    throw Object.assign(new Error(result.error), {
      code: result.code,
      exitCode: result.exitCode ?? 1,
    });
  if (result.value !== undefined) writeResult(result.value, options, stdout);
  return result.value;
}

export { default as runBrokerScript } from "./broker-output/run-broker-script.mjs";
