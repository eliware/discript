import "../../../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";

const runRemoteDiscript = jest.fn(async (_config, input) => ({
  ok: true,
  exitCode: 0,
  value: input,
}));
jest.unstable_mockModule("../../../../src/mcp/client.mjs", () => {
  const values = (() => ({ runRemoteDiscript }))();
  return { ...values, default: values["createMcpClientOptions"] };
});
jest.unstable_mockModule("../../../../src/mcp/client/inspect-mcp-server.mjs", () => {
  const values = (() => ({ runRemoteDiscript }))();
  return { ...values, default: runRemoteDiscript };
});
jest.unstable_mockModule("../../../../src/mcp/client/call-mcp-client.mjs", () => {
  const values = (() => ({ runRemoteDiscript }))();
  return { ...values, default: runRemoteDiscript };
});
jest.unstable_mockModule("../../../../src/mcp/client/run-remote-discript.mjs", () => {
  const values = (() => ({ runRemoteDiscript }))();
  return { ...values, default: values["runRemoteDiscript"] };
});
const executeInput = jest.fn(async () => 1);
jest.unstable_mockModule("../../../../src/cli/script.mjs", () => {
  const values = (() => ({ executeInput }))();
  return { ...values, default: values["executeInput"] };
});

const run = (await import("../../../../src/cli.mjs")).default;

describe("configured MCP client CLI mode", () => {
  const original = {
    mode: process.env.DISCRIPT_CONNECTION_MODE,
    url: process.env.DISCRIPT_CLIENT_URL,
  };

  test("routes ordinary commands through the configured remote client", async () => {
    process.env.DISCRIPT_CONNECTION_MODE = "mcp-client";
    process.env.DISCRIPT_CLIENT_URL = "http://localhost/mcp";
    const stdout = jest.fn();
    await run(["guilds", "list"], { stdout });
    expect(runRemoteDiscript).toHaveBeenCalledWith(
      expect.objectContaining({ connectionMode: "mcp-client" }),
      expect.objectContaining({ command: ["guilds", "list"] }),
    );
    expect(stdout).toHaveBeenCalled();
  });

  test("preserves direct override", async () => {
    process.env.DISCRIPT_CONNECTION_MODE = "mcp-client";
    process.env.DISCRIPT_CLIENT_URL = "http://localhost/mcp";
    await expect(run(["--direct", "--eval", "1"], { stdout: jest.fn() })).resolves.toBe(1);
    expect(runRemoteDiscript).toHaveBeenCalledTimes(1);
  });

  afterAll(() => {
    if (original.mode === undefined) delete process.env.DISCRIPT_CONNECTION_MODE;
    else process.env.DISCRIPT_CONNECTION_MODE = original.mode;
    if (original.url === undefined) delete process.env.DISCRIPT_CLIENT_URL;
    else process.env.DISCRIPT_CLIENT_URL = original.url;
  });
});

test("routes MCP actions and sends their results to the output", async () => {
  const { default: createHandler } = await import("../../../../src/cli/run/mcp/client.mjs");
  const readSource = jest.fn(async (_args, options) =>
    options.commandInput
      ? { kind: "command", command: ["guilds", "list"] }
      : { kind: "source", source: "1" },
  );
  const loadConfig = () => ({ endpoint: "local" });
  const writeResult = jest.fn();
  const handler = createHandler({ readSource, loadConfig, writeResult });
  for (const [action, mapped] of [
    [undefined, "inspect"],
    ["list-tools", "tools"],
    ["list-resources", "resources"],
    ["list-prompts", "prompts"],
  ]) {
    await expect(handler(action, {})).resolves.toMatchObject({ value: { action: mapped } });
  }
  for (const action of ["call", "read-resource", "get-prompt"]) {
    await expect(
      handler(action, { tool: "info", uri: "discript://help", arguments: {} }),
    ).resolves.toMatchObject({
      value: { action, name: "info", uri: "discript://help" },
    });
  }
  await expect(
    handler("run", { dry_run: true, yes: true, rest: true, timeout: 100 }),
  ).resolves.toMatchObject({
    value: { source: "1", dryRun: true, force: true, rest: true, timeout: 100 },
  });
  await expect(handler("run", { commandInput: true })).resolves.toMatchObject({
    value: { command: ["guilds", "list"] },
  });
  expect(writeResult).toHaveBeenCalledTimes(9);
});

test("routes explicit MCP client commands", async () => {
  const stdout = jest.fn();
  await expect(run(["mcp-client", "list-tools"], { stdout })).resolves.toMatchObject({
    value: { action: "tools" },
  });
  expect(stdout).toHaveBeenCalled();
});
