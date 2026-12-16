import subject from "../../../../src/mcp/client/parse/arguments.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("rejects non-object argument values", () => {
  for (const value of ["null", "[]", "1", '"text"']) {
    expect(() => subject(value)).toThrow(
      expect.objectContaining({ code: "INVALID_MCP_ARGUMENTS" }),
    );
  }
  expect(subject("")).toEqual({});
});
