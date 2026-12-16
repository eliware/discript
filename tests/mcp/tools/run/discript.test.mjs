import "../../../../test-fixtures/setup-env.mjs";
import { describe, expect, jest, test } from "@jest/globals";

const executeInput = jest.fn(async (input, options) => ({ input, options }));
jest.unstable_mockModule("../../../../src/cli/script.mjs", () => {
  const values = (() => ({ executeInput }))();
  return { ...values, default: values["executeInput"] };
});

const { default: registerRunDiscript } = await import("../../../../src/mcp/tools/run/discript.mjs");

describe("MCP run_discript tool", () => {
  function registeredTool(context = {}) {
    const tool = {};
    const mcpServer = {
      context,
      registerTool: jest.fn((name, config, handler) =>
        Object.assign(tool, {
          name,
          description: config.description,
          schema: config.inputSchema,
          handler,
        }),
      ),
    };
    registerRunDiscript({ mcpServer });
    return tool;
  }

  test("registers one compact execution tool and runs source through the engine", async () => {
    const tool = registeredTool();
    expect(tool.name).toBe("run_discript");
    expect(tool.description).toContain("dryRun=true");
    const result = await tool.handler({
      source: "guilds = []",
      dryRun: true,
      force: false,
      rest: true,
    });
    expect(result.content[0].type).toBe("text");
    expect(JSON.parse(result.content[0].text)).toMatchObject({ ok: true, exitCode: 0 });
    expect(executeInput).toHaveBeenCalledWith(
      { kind: "source", source: "guilds = []", origin: "mcp" },
      { dry_run: true, dryRun: true, yes: false, keep_alive: false, keepAlive: false, rest: true },
      { runtime: undefined, signal: expect.any(AbortSignal) },
    );
    expect(JSON.parse(result.content[0].text)).toMatchObject({ warnings: [], diagnostics: [] });
  });

  test("returns sanitized structured execution failures with exit codes", async () => {
    executeInput.mockRejectedValueOnce(
      Object.assign(new Error("missing access token"), {
        code: "DISCORD_TOKEN_MISSING",
        exitCode: 4,
        details: { message: "missing access token", token: "must-not-leak" },
        warnings: ["check environment"],
        diagnostics: [{ phase: "startup" }],
      }),
    );
    const result = await registeredTool().handler({ source: "guilds list" });
    expect(result.isError).toBe(true);
    expect(JSON.parse(result.content[0].text)).toEqual(
      expect.objectContaining({
        ok: false,
        exitCode: 4,
        code: "DISCORD_TOKEN_MISSING",
        error: "missing access token",
        details: { message: "missing access token" },
        warnings: ["check environment"],
        diagnostics: [{ phase: "startup" }],
      }),
    );
    expect(JSON.parse(result.content[0].text).requestId).toEqual(expect.any(String));
  });

  test("logs a correlated, sanitized execution outcome", async () => {
    const log = { debug: jest.fn(), info: jest.fn() };
    const result = await registeredTool({ mcpLog: log }).handler({ command: ["guilds", "list"] });
    const payload = JSON.parse(result.content[0].text);
    expect(log.debug).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "mcp.execution.started",
        requestId: payload.requestId,
        mode: "command",
        dryRun: false,
        force: false,
      }),
    );
    expect(log.info).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "mcp.execution.completed",
        requestId: payload.requestId,
        mode: "command",
        ok: true,
        exitCode: 0,
        durationMs: expect.any(Number),
      }),
    );
    expect(JSON.stringify(log.info.mock.calls)).not.toContain("DISCORD_TOKEN");
  });

  test("forwards command options without allowing approval overrides", async () => {
    await registeredTool().handler({
      command: ["messages", "send"],
      commandOptions: { channel: "1", content: "hello", yes: true, dry_run: false },
      dryRun: true,
    });
    expect(executeInput).toHaveBeenLastCalledWith(
      { kind: "command", command: ["messages", "send"] },
      { channel: "1", content: "hello", dry_run: true, dryRun: true, yes: false, rest: true },
      { runtime: undefined, signal: expect.any(AbortSignal) },
    );
  });

  test("passes force approval and preview flags to both execution layers", async () => {
    const tool = registeredTool();
    await tool.handler({ command: ["roles", "delete"], force: true, dryRun: false });
    expect(executeInput).toHaveBeenLastCalledWith(
      { kind: "command", command: ["roles", "delete"] },
      { dry_run: false, dryRun: false, yes: true, rest: true },
      { runtime: undefined, signal: expect.any(AbortSignal) },
    );
  });

  test("maps authenticated requests to read, write, and admin scopes", async () => {
    const tool = registeredTool();
    await tool.handler({ command: ["guilds", "list"] }, { mcpAuth: { scopes: ["discord:read"] } });
    await expect(
      tool.handler({ command: ["messages", "send"] }, { mcpAuth: { scopes: ["discord:read"] } }),
    ).rejects.toMatchObject({ code: "MCP_SCOPE_REQUIRED", details: { scope: "discord:write" } });
    await expect(
      tool.handler(
        { command: ["roles", "delete"], force: true },
        { mcpAuth: { scopes: ["discord:write"] } },
      ),
    ).rejects.toMatchObject({ code: "MCP_SCOPE_REQUIRED", details: { scope: "discord:admin" } });
    await tool.handler(
      { command: ["roles", "delete"], force: true },
      { mcpAuth: { scopes: ["discord:admin"] } },
    );
  });

  test("aborts an MCP execution when its timeout expires", async () => {
    let signal;
    executeInput.mockImplementationOnce(async (_input, _options, dependencies) => {
      signal = dependencies.signal;
      return new Promise(() => {});
    });
    const result = await registeredTool().handler({ source: "sleep(1000)", timeout: 5 });
    expect(signal.aborted).toBe(true);
    expect(JSON.parse(result.content[0].text)).toMatchObject({
      ok: false,
      code: "EXECUTION_TIMEOUT",
      exitCode: 6,
    });
  });

  test("requires exactly one execution input", async () => {
    const tool = registeredTool();
    await expect(tool.handler({})).rejects.toMatchObject({
      code: "MCP_INPUT_REQUIRED",
      exitCode: 2,
    });
    await expect(tool.handler({ source: "1", command: ["guilds", "list"] })).rejects.toMatchObject({
      code: "MCP_INPUT_REQUIRED",
      exitCode: 2,
    });
  });
});

test("returns a structured error when the output exceeds its limit", async () => {
  const { default: register } = await import("../../../../src/mcp/tools/run/discript.mjs");
  const release = jest.fn();
  const acquire = jest.fn(async () => release);
  const mcpServer = {
    context: { mcpLimits: { maxOutputBytes: 10, limiter: { acquire } } },
    registerTool: jest.fn(),
  };
  register({ mcpServer });
  const handler = mcpServer.registerTool.mock.calls[0][2];
  executeInput.mockResolvedValueOnce({ warnings: ["warning"], diagnostics: ["diagnostic"] });
  const response = await handler({ source: "1" });
  expect(response.isError).toBe(true);
  expect(JSON.parse(response.content[0].text)).toMatchObject({ code: "MCP_OUTPUT_LIMIT" });
  expect(release).toHaveBeenCalledTimes(1);
});
