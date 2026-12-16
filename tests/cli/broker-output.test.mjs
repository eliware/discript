import "../../test-fixtures/setup-env.mjs";
import { afterEach, describe, expect, jest, test } from "@jest/globals";

const brokerRequest = jest.fn();
jest.unstable_mockModule("../../src/broker.mjs", () => {
  const values = (() => ({
    brokerRequest,
    startGatewayBroker: jest.fn(),
  }))();
  return { ...values, default: values["brokerEndpoint"] };
});
jest.unstable_mockModule("../../src/broker/start-gateway-broker.mjs", () => {
  const values = (() => ({
    brokerRequest,
    startGatewayBroker: jest.fn(),
  }))();
  return { ...values, default: values["startGatewayBroker"] };
});
jest.unstable_mockModule("../../src/broker/broker/request.mjs", () => {
  const values = (() => ({
    brokerRequest,
    startGatewayBroker: jest.fn(),
  }))();
  return { ...values, default: values["brokerRequest"] };
});

const run = (await import("../../src/cli.mjs")).default;

const original = {
  token: process.env.DISCORD_TOKEN,
  mode: process.env.DISCRIPT_CONNECTION_MODE,
};

afterEach(() => {
  brokerRequest.mockReset();
  if (original.token === undefined) delete process.env.DISCORD_TOKEN;
  else process.env.DISCORD_TOKEN = original.token;
  if (original.mode === undefined) delete process.env.DISCRIPT_CONNECTION_MODE;
  else process.env.DISCRIPT_CONNECTION_MODE = original.mode;
});

describe("broker output formatting", () => {
  test("formats broker command results as JSON", async () => {
    process.env.DISCORD_TOKEN = "test-token";
    process.env.DISCRIPT_CONNECTION_MODE = "daemon";
    brokerRequest.mockResolvedValue({ ok: true, value: [{ id: "1", name: "general" }] });
    const output = [];

    await run(["guilds", "list", "--json"], {
      stdout: (value) => output.push(value),
      stdin: { isTTY: true },
    });

    expect(output).toEqual(['[\n  {\n    "id": "1",\n    "name": "general"\n  }\n]']);
  });

  test("formats broker script results as JSONL", async () => {
    process.env.DISCORD_TOKEN = "test-token";
    process.env.DISCRIPT_CONNECTION_MODE = "daemon";
    brokerRequest.mockResolvedValue({ ok: true, value: { complete: true } });
    const output = [];

    await run(["--eval", "1", "--output", "jsonl"], {
      stdout: (value) => output.push(value),
      stdin: { isTTY: true },
    });

    expect(output).toEqual(['{"complete":true}']);
  });
});

test("handles command broker failures and empty results", async () => {
  jest.resetModules();
  const config = {};
  const request = jest.fn();
  const write = jest.fn();
  jest.unstable_mockModule("../../src/config/load-config.mjs", () => ({ default: () => config }));
  jest.unstable_mockModule("../../src/broker/broker/request.mjs", () => ({ default: request }));
  jest.unstable_mockModule("../../src/output.mjs", () => ({ default: write }));
  const { default: run } = await import("../../src/cli/broker-output.mjs");
  const execute = () => run(["guilds", "list"], {}, () => {});
  await expect(execute()).rejects.toMatchObject({ code: "DISCORD_TOKEN_MISSING" });
  config.socketPath = "test-socket";
  request.mockResolvedValueOnce({ ok: false, error: "denied", code: "DENIED" });
  await expect(execute()).rejects.toMatchObject({ code: "DENIED", exitCode: 1 });
  request.mockResolvedValueOnce({ ok: true });
  await expect(execute()).resolves.toBeUndefined();
  request.mockResolvedValueOnce({ ok: true, value: 42 });
  await expect(execute()).resolves.toBe(42);
  expect(write).toHaveBeenCalled();
  expect(request).toHaveBeenLastCalledWith(expect.objectContaining({ method: "command" }));
});
