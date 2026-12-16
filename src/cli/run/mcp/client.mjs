import commandOptions from "../../../args/command-options.mjs";

export default function createRunMcpClientHandler({ readSource, loadConfig, writeResult }) {
  return async function runMcpClient(action = "inspect", options, stdout, positionals = [], stdin) {
    const callMcpClient = (await import("../../../mcp/client/call-mcp-client.mjs")).default;
    const inspectMcpServer = (await import("../../../mcp/client/inspect-mcp-server.mjs")).default;
    const runRemoteDiscript = (await import("../../../mcp/client/run-remote-discript.mjs")).default;
    const mappedAction =
      action === "list-tools"
        ? "tools"
        : action === "list-resources"
          ? "resources"
          : action === "list-prompts"
            ? "prompts"
            : action;
    let result;
    if (mappedAction === "run") {
      const input = await readSource(positionals, options, stdin);
      result = await runRemoteDiscript(loadConfig(), {
        ...(input.kind === "source" ? { source: input.source } : { command: input.command }),
        ...(input.kind === "command" ? { commandOptions: commandOptions(options) } : {}),
        dryRun: options.dry_run === true,
        force: options.yes === true,
        timeout: options.timeout,
        rest: options.rest === true,
      });
    } else if (["call", "read-resource", "get-prompt"].includes(mappedAction)) {
      result = await callMcpClient(loadConfig(), {
        action: mappedAction,
        name: options.name ?? options.tool,
        uri: options.uri,
        arguments: options.arguments,
      });
    } else result = await inspectMcpServer(loadConfig(), { action: mappedAction });
    writeResult(result, options, stdout);
    return result;
  };
}
