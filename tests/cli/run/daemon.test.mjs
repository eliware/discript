import "../../../test-fixtures/setup-env.mjs";
import { expect, jest, test } from "@jest/globals";

process.env.DISCORD_TOKEN = "test-token";
process.env.DISCRIPT_CONNECTION_MODE = "daemon";
process.env.DISCRIPT_DAEMON_MODE = "hybrid";
process.env.DISCRIPT_MCP_PORT = "8765";

const setOnClose = jest.fn();
const startGatewayBroker = jest.fn(async () => ({
  endpoint: "/tmp/hybrid.sock",
  runtime: {},
  setOnClose,
  close: jest.fn(),
}));
const brokerRequest = jest.fn(async () => ({ ok: true, ready: true }));
jest.unstable_mockModule("../../../src/broker.mjs", () => {
  const values = (() => ({ startGatewayBroker, brokerRequest }))();
  return { ...values, default: values["brokerEndpoint"] };
});
jest.unstable_mockModule("../../../src/broker/start-gateway-broker.mjs", () => {
  const values = (() => ({ startGatewayBroker, brokerRequest }))();
  return { ...values, default: values["startGatewayBroker"] };
});
jest.unstable_mockModule("../../../src/broker/broker/request.mjs", () => {
  const values = (() => ({ startGatewayBroker, brokerRequest }))();
  return { ...values, default: values["brokerRequest"] };
});
const startMcpServer = jest.fn(async () => ({ transport: "http" }));
const closeMcpServer = jest.fn();
jest.unstable_mockModule("../../../src/mcp/server.mjs", () => {
  const values = (() => ({ startMcpServer, closeMcpServer }))();
  return { ...values, default: values["createMcpServerOptions"] };
});
jest.unstable_mockModule("../../../src/mcp/server/start-mcp-server.mjs", () => {
  const values = (() => ({ startMcpServer, closeMcpServer }))();
  return { ...values, default: values["startMcpServer"] };
});
jest.unstable_mockModule("../../../src/mcp/server/close-mcp-server.mjs", () => {
  const values = (() => ({ startMcpServer, closeMcpServer }))();
  return { ...values, default: values["closeMcpServer"] };
});

const run = (await import("../../../src/cli.mjs")).default;

test("hybrid daemon starts the local broker and MCP server on the same runtime", async () => {
  const stdout = jest.fn();
  await run(["daemon", "start"], { stdout });
  expect(startGatewayBroker).toHaveBeenCalledWith(expect.objectContaining({ token: "test-token" }));
  expect(startMcpServer).toHaveBeenCalledWith(
    expect.objectContaining({ httpPort: 8765, context: { runtime: {} } }),
  );
  expect(setOnClose).toHaveBeenCalled();
  expect(stdout).toHaveBeenCalledWith({
    started: true,
    endpoint: "/tmp/hybrid.sock",
    mcpPort: 8765,
  });
});

test("defaults to status and rejects invalid MCP ports", async () => {
  const stdout = jest.fn();
  await expect(run(["daemon"], { stdout })).resolves.toMatchObject({ ok: true });
  await expect(run(["daemon", "start", "--mcp-port", "0"], { stdout })).rejects.toMatchObject({
    code: "INVALID_MCP_PORT",
  });
});

test("validates daemon credentials and closes the broker if MCP startup fails", async () => {
  const { default: createHandler } = await import("../../../src/cli/run/daemon.mjs");
  const broker = { endpoint: "socket", runtime: {}, close: jest.fn(), setOnClose: jest.fn() };
  const config = { token: "", socketPath: "socket", daemonMode: "hybrid", mcp: { port: 1234 } };
  const handler = createHandler({
    validateConfig: (value) => value,
    loadConfig: () => config,
    withGatewayRetry: (operation) => operation(),
    startGatewayBroker: async () => broker,
    validateMcpPort: Number,
    brokerRequest: jest.fn(),
  });
  await expect(handler("status", {}, jest.fn())).rejects.toMatchObject({
    code: "DISCORD_TOKEN_MISSING",
  });
  config.token = "test";
  startMcpServer.mockRejectedValueOnce(new Error("startup failed"));
  await expect(handler("start", {}, jest.fn())).rejects.toThrow("startup failed");
  expect(broker.close).toHaveBeenCalledTimes(1);
  await handler("start", {}, jest.fn());
  await broker.setOnClose.mock.calls[0][0]();
  expect(closeMcpServer).toHaveBeenCalled();
});

test("loads fallback configuration and handles an empty execution result", async () => {
  jest.resetModules();
  const config = jest.fn();
  const execute = jest.fn(async () => undefined);
  jest.unstable_mockModule("dotenv", () => ({ default: { config } }));
  jest.unstable_mockModule("../../../src/cli/script.mjs", () => ({ default: execute }));
  const previous = process.env.DISCRIPT_TEST_MODE;
  delete process.env.DISCRIPT_TEST_MODE;
  try {
    const { default: run } = await import("../../../src/cli.mjs");
    expect(config).toHaveBeenCalledTimes(2);
    const stdout = jest.fn();
    await expect(run(["--direct", "--eval", "1"], { stdout })).resolves.toBeUndefined();
    expect(stdout).not.toHaveBeenCalled();
    await expect(run(undefined, { stdin: { isTTY: true } })).rejects.toMatchObject({
      code: "MISSING_INPUT",
    });
  } finally {
    if (previous === undefined) delete process.env.DISCRIPT_TEST_MODE;
    else process.env.DISCRIPT_TEST_MODE = previous;
  }
});
