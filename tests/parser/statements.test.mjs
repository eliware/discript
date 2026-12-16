import "../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";

describe("parser/statements", () => {
  test("module loads", async () => {
    await expect(import("../../src/parser/statements.mjs")).resolves.toBeDefined();
  });
});

test("rejects invalid import aliases and exports", async () => {
  const { parse } = await import("../../src/parser.mjs");
  expect(() => parse('import alias "file.ds"')).toThrow("Expected `from`");
  expect(() => parse("export 1")).toThrow("Only functions and assignments");
});
