import mcpClient from "../sdk-client.mjs";
import createMcpClientOptions from "../client.mjs";
import requestWithLimits from "./request-with-limits.mjs";
import bounded from "./bounded.mjs";
import parseArguments from "./parse/arguments.mjs";

export default async function callMcpClient(
  config,
  { action, name, uri, arguments: rawArguments, clientFactory = mcpClient } = {},
) {
  const client = await clientFactory(createMcpClientOptions(config));
  try {
    const argumentsValue = parseArguments(rawArguments);
    if (action === "call")
      return bounded(config, {
        result: await requestWithLimits(
          client.callTool({ name, arguments: argumentsValue }),
          config,
        ),
      });
    if (action === "read-resource")
      return bounded(config, {
        result: await requestWithLimits(client.readResource({ uri }), config),
      });
    if (action === "get-prompt")
      return bounded(config, {
        result: await requestWithLimits(
          client.getPrompt({ name, arguments: argumentsValue }),
          config,
        ),
      });
    throw Object.assign(new Error(`Unknown MCP client action: ${action}`), {
      code: "INVALID_MCP_CLIENT_ACTION",
      exitCode: 2,
    });
  } finally {
    await client.close?.();
  }
}
