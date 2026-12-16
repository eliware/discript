import "../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import run from "../src/cli.mjs";

describe("CLI execution", () => {
  test("returns help without connecting", async () => {
    const output = [];
    await run(["--help"], { stdout: (value) => output.push(value) });
    expect(output[0]).toContain("Usage: discript");
  });

  test("rejects invalid timeouts", async () => {
    await expect(run(["--timeout", "0", "--eval", "1"])).rejects.toMatchObject({
      code: "INVALID_TIMEOUT",
    });
  });

  test("prints a redacted effective configuration", async () => {
    const output = [];
    await run(["config", "--json"], { stdout: (value) => output.push(value) });
    const config = JSON.parse(output[0]);
    expect(config).toEqual(
      expect.objectContaining({ mcp: expect.any(Object), client: expect.any(Object) }),
    );
    expect([null, "[redacted]"]).toContain(config.token);
    expect(JSON.stringify(config)).not.toContain(
      process.env.DISCORD_TOKEN ?? "token-that-is-not-set",
    );
  });
});

import "../test-fixtures/setup-env.mjs";
import { EventEmitter as EventEmitterLegacySuite } from "node:events";
import { readText as readFileLegacySuite } from "../test-fixtures/files.mjs";
import {
  afterEach as afterEachLegacySuite,
  describe as describeLegacySuite,
  expect as expectLegacySuite,
  jest as jestLegacySuite,
  test as testLegacySuite,
} from "@jest/globals";
const runtimesLegacySuite = [];
jestLegacySuite.unstable_mockModule("../src/runtime.mjs", () => {
  const values = (() => ({
    createDiscordRuntime: jestLegacySuite.fn(async () => {
      const client = new EventEmitterLegacySuite();
      const runtime = {
        client,
        shutdown: jestLegacySuite.fn(async () => {
          runtime.stopped = true;
        }),
        waitForStop: jestLegacySuite.fn(() => new Promise(() => {})),
        stopped: false,
      };
      runtimesLegacySuite.push(runtime);
      return runtime;
    }),
  }))();
  return {
    ...values,
    default: values["createDiscordRuntime"],
  };
});
jestLegacySuite.unstable_mockModule("../src/runtime/resolve-gateway-intent-bits.mjs", () => {
  const values = (() => ({
    createDiscordRuntime: jestLegacySuite.fn(async () => {
      const client = new EventEmitterLegacySuite();
      const runtime = {
        client,
        shutdown: jestLegacySuite.fn(async () => {
          runtime.stopped = true;
        }),
        waitForStop: jestLegacySuite.fn(() => new Promise(() => {})),
        stopped: false,
      };
      runtimesLegacySuite.push(runtime);
      return runtime;
    }),
  }))();
  return {
    ...values,
    default: values["resolveGatewayIntentBits"],
  };
});
const startMcpServer = jestLegacySuite.fn(async (options) => options);
const runRemoteDiscript = jestLegacySuite.fn(async (_config, input) => ({
  ok: true,
  value: input,
}));
jestLegacySuite.unstable_mockModule("../src/mcp/server/start-mcp-server.mjs", () => ({
  default: startMcpServer,
}));
jestLegacySuite.unstable_mockModule("../src/mcp/client/run-remote-discript.mjs", () => ({
  default: runRemoteDiscript,
}));
const runLegacySuite = (await import("../src/cli.mjs")).default;
afterEachLegacySuite(() => {
  runtimesLegacySuite.length = 0;
});
describeLegacySuite("CLI script runtime integration", () => {
  testLegacySuite("executes inline source and emits JSON output", async () => {
    const output = [];
    const result = await runLegacySuite(
      ["--eval", 'print({ok: true, source: "inline"})', "--json"],
      {
        stdout: (value) => output.push(value),
        stdin: {
          isTTY: true,
        },
      },
    );
    expectLegacySuite(result).toEqual({
      ok: true,
      source: "inline",
    });
    expectLegacySuite(output).toEqual([
      '{\n  "ok": true,\n  "source": "inline"\n}',
      '{\n  "ok": true,\n  "source": "inline"\n}',
    ]);
    expectLegacySuite(runtimesLegacySuite[0].shutdown).toHaveBeenCalled();
  });
  testLegacySuite("executes source from stdin and emits JSONL records", async () => {
    const output = [];
    const stdin = {
      isTTY: false,
      async *[Symbol.asyncIterator]() {
        yield 'print("one"); print("two")';
      },
    };
    const result = await runLegacySuite(["--output", "jsonl"], {
      stdout: (value) => output.push(value),
      stdin,
    });
    expectLegacySuite(result).toBe("two");
    expectLegacySuite(output).toEqual(['"one"', '"two"', '"two"']);
    expectLegacySuite(runtimesLegacySuite[0].shutdown).toHaveBeenCalled();
  });
  testLegacySuite("executes a source file and resolves its result", async () => {
    const output = [];
    const source = await readFileLegacySuite("examples/fundamentals/hello.ds", "utf8");
    expectLegacySuite(source).toContain("print");
    const result = await runLegacySuite(["examples/fundamentals/hello.ds", "--json"], {
      stdout: (value) => output.push(value),
      stdin: {
        isTTY: true,
      },
    });
    expectLegacySuite(result).toBeDefined();
    expectLegacySuite(output).toHaveLength(2);
    expectLegacySuite(runtimesLegacySuite[0].shutdown).toHaveBeenCalled();
  });
  testLegacySuite("supports runtime helpers and environment access", async () => {
    const output = [];
    const result = await runLegacySuite(
      [
        "-e",
        'env.set("DISCRIPT_TEST_VALUE", "ok"); print({value: env.get("DISCRIPT_TEST_VALUE")})',
        "--json",
      ],
      {
        stdout: (value) => output.push(value),
        stdin: {
          isTTY: true,
        },
      },
    );
    expectLegacySuite(result).toEqual({
      value: "ok",
    });
    expectLegacySuite(output).toHaveLength(2);
    delete process.env.DISCRIPT_TEST_VALUE;
  });
  testLegacySuite("supports constrained JSON serialization helpers", async () => {
    const output = [];
    const result = await runLegacySuite(
      ["-e", 'json.parse(json.stringify({name: "discript", ok: true}))', "--json"],
      {
        stdout: (value) => output.push(value),
        stdin: {
          isTTY: true,
        },
      },
    );
    expectLegacySuite(result).toEqual({
      name: "discript",
      ok: true,
    });
    expectLegacySuite(output.at(-1)).toBe('{\n  "name": "discript",\n  "ok": true\n}');
  });
  testLegacySuite("runs concurrency and delay helpers", async () => {
    const output = [];
    const result = await runLegacySuite(
      ["-e", "sleep(1); print({parallel: parallel(1, 2)})", "--json"],
      {
        stdout: (value) => output.push(value),
        stdin: {
          isTTY: true,
        },
      },
    );
    expectLegacySuite(result).toEqual({
      parallel: [1, 2],
    });
    expectLegacySuite(output.length).toBeGreaterThanOrEqual(2);
    expectLegacySuite(runtimesLegacySuite[0].shutdown).toHaveBeenCalled();
  });
  testLegacySuite("cleans up the runtime when script evaluation fails", async () => {
    await expectLegacySuite(
      runLegacySuite(["-e", "missingFunction()"], {
        stdout: () => {},
        stdin: {
          isTTY: true,
        },
      }),
    ).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
    expectLegacySuite(runtimesLegacySuite[0].shutdown).toHaveBeenCalled();
  });
  testLegacySuite("returns timeout status and still shuts down long-running scripts", async () => {
    await expectLegacySuite(
      runLegacySuite(["-e", 'on("messageCreate") { print(event) }', "--timeout", "10"], {
        stdout: () => {},
        stdin: {
          isTTY: true,
        },
      }),
    ).rejects.toMatchObject({
      code: "EXECUTION_TIMEOUT",
      exitCode: 6,
    });
    expectLegacySuite(runtimesLegacySuite[0].shutdown).toHaveBeenCalled();
  });
  testLegacySuite("supports script-level exit codes", async () => {
    await expectLegacySuite(
      runLegacySuite(["-e", 'exit(12, "needs approval")'], {
        stdout: () => {},
        stdin: {
          isTTY: true,
        },
      }),
    ).rejects.toMatchObject({
      code: "SCRIPT_EXIT",
      exitCode: 12,
      details: {
        message: "needs approval",
      },
    });
    expectLegacySuite(runtimesLegacySuite[0].shutdown).toHaveBeenCalled();
  });
  testLegacySuite(
    "returns a source preview without connecting when CLI dry-run is used",
    async () => {
      const output = [];
      const result = await runLegacySuite(["-e", 'print("would run")', "--dry-run", "--json"], {
        stdout: (value) => output.push(value),
        stdin: {
          isTTY: true,
        },
      });
      expectLegacySuite(result).toEqual({
        dryRun: true,
        source: 'print("would run")',
      });
      expectLegacySuite(output).toHaveLength(1);
      expectLegacySuite(runtimesLegacySuite).toHaveLength(0);
    },
  );
});

testLegacySuite("routes version and MCP server commands", async () => {
  const output = [];
  await runLegacySuite(["--version"], { stdout: (value) => output.push(value) });
  expectLegacySuite(output[0]).toMatch(/^\d+\.\d+\.\d+/);
  await expectLegacySuite(runLegacySuite(["mcp", "--stdio"])).resolves.toMatchObject({
    stdio: true,
  });
  await expectLegacySuite(runLegacySuite(["mcp"])).resolves.toMatchObject({ stdio: false });
});

testLegacySuite("routes remote source and commands through the configured client", async () => {
  const previous = process.env.DISCRIPT_CONNECTION_MODE;
  process.env.DISCRIPT_CONNECTION_MODE = "mcp-client";
  try {
    await expectLegacySuite(
      runLegacySuite(["--eval", "1"], { stdout: () => {} }),
    ).resolves.toMatchObject({
      value: { source: "1" },
    });
    await expectLegacySuite(
      runLegacySuite(["guilds", "list"], { stdout: () => {} }),
    ).resolves.toMatchObject({
      value: { command: ["guilds", "list"] },
    });
  } finally {
    if (previous === undefined) delete process.env.DISCRIPT_CONNECTION_MODE;
    else process.env.DISCRIPT_CONNECTION_MODE = previous;
  }
});
