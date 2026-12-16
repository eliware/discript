import runConfig from "./cli/run/config.mjs";
import runMcp from "./cli/run/mcp.mjs";
import validateMcpPort from "./cli/run/mcp/port.mjs";
import createRunMcpClientHandler from "./cli/run/mcp/client.mjs";
import createRunDaemonHandler from "./cli/run/daemon.mjs";
import runBrokerCommand from "./cli/broker-output.mjs";
import runBrokerScript from "./cli/broker-output/run-broker-script.mjs";
import dotenv from "dotenv";
import { homedir } from "node:os";
import { join } from "node:path";

// Load the project-local file first, then the user-level fallback. dotenv does
// not overwrite existing values, so shell exports and local configuration win.
dotenv.config({ quiet: true });
if (process.env.DISCRIPT_TEST_MODE !== "1")
  dotenv.config({ path: join(homedir(), ".discript.env"), quiet: true });

import { log, registerHandlers, registerSignals } from "@eliware/common";
import parseArgs from "./args.mjs";
import commandOptions from "./args/command-options.mjs";
import { VERSION } from "./help.mjs";
import helpText from "./help.mjs";
import readSource from "./input.mjs";
import writeResult from "./output.mjs";

import withTimeout from "./cli/lifecycle.mjs";
import validateTimeout from "./cli/lifecycle/validate-timeout.mjs";
import executeInput from "./cli/script.mjs";
import brokerRequest from "./broker/broker/request.mjs";
import startGatewayBroker from "./broker/start-gateway-broker.mjs";
import loadConfig from "./config/load-config.mjs";
import validateConfig from "./config/validate-config.mjs";
import withGatewayRetry from "./gateway/retry/with-gateway-retry.mjs";

export default async function run(argv = [], dependencies = {}) {
  const { stdout = console.log, stdin = process.stdin } = dependencies;
  const { positionals, options } = parseArgs(argv);
  if (options.help) return stdout(helpText());
  if (options.version) return stdout(VERSION);
  if (positionals[0] === "config") return runConfig(options, stdout);
  if (positionals[0] === "mcp") return runMcp(options);
  if (positionals[0] === "mcp-client")
    return runMcpClient(positionals[1], options, stdout, positionals.slice(2), stdin);
  if (positionals[0] === "daemon") return runDaemon(positionals[1] ?? "status", options, stdout);
  const config = loadConfig();
  if (config.connectionMode === "mcp-client" && !options.direct) {
    const input = await readSource(positionals, options, stdin);
    const runRemoteDiscript = (await import("./mcp/client/run-remote-discript.mjs")).default;
    const result = await runRemoteDiscript(config, {
      ...(input.kind === "source" ? { source: input.source } : { command: input.command }),
      ...(input.kind === "command" ? { commandOptions: commandOptions(options) } : {}),
      dryRun: options.dry_run === true,
      force: options.yes === true,
      timeout: options.timeout,
      rest: options.rest === true,
    });
    writeResult(result, options, stdout);
    return result;
  }
  if (options.broker || (config.connectionMode === "daemon" && !options.direct)) {
    const brokerInput = await readSource(positionals, options, stdin);
    if (brokerInput.kind === "source") return runBrokerScript(brokerInput.source, options, stdout);
    return runBrokerCommand(brokerInput.command, options, stdout);
  }

  const source = await readSource(positionals, options, stdin);
  validateTimeout(options.timeout);
  const errors = registerHandlers({ log });
  let shutdownHook;
  let activeRuntime;
  try {
    shutdownHook = registerSignals({
      log,
      exit: false,
      shutdownHook: async (signal) => activeRuntime?.shutdown(signal),
    });
    const result = await withTimeout(
      executeInput(
        source,
        options,
        { ...dependencies, capabilities: config.capabilities },
        (runtime) => {
          activeRuntime = runtime;
        },
      ),
      options.timeout,
    );
    if (result !== undefined) writeResult(result, options, stdout);
    return result;
  } finally {
    await shutdownHook?.shutdown?.();
    shutdownHook?.removeHandlers?.();
    errors.removeHandlers();
  }
}

function runMcpClient(...args) {
  return createRunMcpClientHandler({ readSource, loadConfig, writeResult })(...args);
}

function runDaemon(...args) {
  return createRunDaemonHandler({
    validateConfig,
    loadConfig,
    withGatewayRetry,
    startGatewayBroker,
    validateMcpPort,
    brokerRequest,
  })(...args);
}
