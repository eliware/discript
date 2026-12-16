import subject from "../../src/parser/errors.mjs";
import "../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";

describe("parser/errors", () => {
  test("module loads", async () => {
    await expect(import("../../src/parser/errors.mjs")).resolves.toBeDefined();
  });
});

test("includes offsets only when available", () => {
  expect(subject("bad", { line: 2, column: 3 })).toMatchObject({ details: { line: 2, column: 3 } });
  expect(subject("bad", { location: { line: 2, column: 3, offset: 4 } }).details.offset).toBe(4);
});
