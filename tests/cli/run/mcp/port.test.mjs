import { expect, test } from "@jest/globals";
import "../../../../test-fixtures/setup-env.mjs";
import validateMcpPort from "../../../../src/cli/run/mcp/port.mjs";

test("accepts valid port boundaries", () => {
  expect(validateMcpPort("1")).toBe(1);
  expect(validateMcpPort(65535)).toBe(65535);
});

test("rejects invalid ports", () => {
  for (const value of [0, 65536, 1.5, "invalid"]) {
    expect(() => validateMcpPort(value)).toThrow();
  }
});
