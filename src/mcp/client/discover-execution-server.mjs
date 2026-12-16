import requestWithLimits from "./request-with-limits.mjs";

export default async function discoverExecutionServer(client, config, timeout) {
  const tools = await requestWithLimits(client.listTools(), config, timeout);
  if (!tools?.tools?.some((tool) => tool?.name === "run_discript")) {
    throw Object.assign(new Error("Remote MCP server does not expose the run_discript tool."), {
      code: "REMOTE_TOOL_UNAVAILABLE",
      exitCode: 1,
    });
  }
  await Promise.all([
    client.getInstructions?.(),
    client.listResources?.()
      ? requestWithLimits(client.listResources(), config, timeout)
      : undefined,
    client.listPrompts?.() ? requestWithLimits(client.listPrompts(), config, timeout) : undefined,
  ]);
}
