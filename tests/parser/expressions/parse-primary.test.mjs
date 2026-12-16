import subject from "../../../src/parser/expressions/parse-primary.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("parses zero-argument arrow blocks", async () => {
  const { parse } = await import("../../../src/parser.mjs");
  expect(parse("() => { 1 }").body[0].expression).toMatchObject({
    type: "ArrowExpression",
    parameter: null,
    body: { type: "BlockBody" },
  });
});
