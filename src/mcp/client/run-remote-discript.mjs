import mcpClient from "../sdk-client.mjs";
import createMcpClientOptions from "../client.mjs";
import discoverExecutionServer from "./discover-execution-server.mjs";
import normalizeRemoteResponse from "./normalize-remote-response.mjs";
import requestWithLimits from "./request-with-limits.mjs";
import bounded from "./bounded.mjs";

export default async function runRemoteDiscript(
  config,
  {
    source,
    command,
    commandOptions,
    dryRun = false,
    force = false,
    timeout,
    rest = false,
    clientFactory = mcpClient,
  } = {},
) {
  const client = await clientFactory(createMcpClientOptions(config));
  try {
    await discoverExecutionServer(client, config, timeout);
    const response = await requestWithLimits(
      client.callTool({
        name: "run_discript",
        arguments: {
          ...(source !== undefined ? { source } : { command }),
          ...(source === undefined && commandOptions ? { commandOptions } : {}),
          dryRun,
          force,
          ...(timeout !== undefined ? { timeout } : {}),
          rest,
        },
      }),
      config,
      timeout,
    );
    return bounded(config, normalizeRemoteResponse(response));
  } finally {
    await client.close?.();
  }
}
