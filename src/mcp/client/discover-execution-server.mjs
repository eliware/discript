import requestWithLimits from "./request-with-limits.mjs";

export default async function discoverExecutionServer(client, config, timeout) {
  let page = await requestWithLimits(client.listTools(), config, timeout);
  const cursors = new Set();
  while (!page?.tools?.some((tool) => tool?.name === "run_discript")) {
    const cursor = page?.nextCursor;
    if (!cursor || cursors.has(cursor))
      throw Object.assign(new Error("Remote MCP server does not expose the run_discript tool."), {
        code: "REMOTE_TOOL_UNAVAILABLE",
        exitCode: 1,
      });
    cursors.add(cursor);
    page = await requestWithLimits(client.listTools({ cursor }), config, timeout);
  }
}
