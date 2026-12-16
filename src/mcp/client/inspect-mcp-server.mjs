import mcpClient from "../sdk-client.mjs";
import createMcpClientOptions from "../client.mjs";
import requestWithLimits from "./request-with-limits.mjs";
import bounded from "./bounded.mjs";

export default async function inspectMcpServer(
  config,
  { action = "inspect", clientFactory = mcpClient } = {},
) {
  const client = await clientFactory(createMcpClientOptions(config));
  try {
    if (action === "tools")
      return bounded(config, { tools: await requestWithLimits(client.listTools(), config) });
    if (action === "resources")
      return bounded(config, {
        resources: await requestWithLimits(client.listResources(), config),
      });
    if (action === "prompts")
      return bounded(config, { prompts: await requestWithLimits(client.listPrompts(), config) });
    if (action === "inspect") {
      const [tools, resources, prompts] = await Promise.all([
        requestWithLimits(client.listTools(), config),
        requestWithLimits(client.listResources(), config),
        requestWithLimits(client.listPrompts(), config),
      ]);
      return bounded(config, { tools, resources, prompts });
    }
    throw Object.assign(new Error(`Unknown MCP client action: ${action}`), {
      code: "INVALID_MCP_CLIENT_ACTION",
      exitCode: 2,
    });
  } finally {
    await client.close?.();
  }
}
