import createAssignPatternHandler from "../../../src/evaluator/control-flow/assign-pattern.mjs";
import subject from "../../../src/evaluator/control-flow/assign-pattern.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("validates iterable and object destructuring patterns", async () => {
  const scope = new Map();
  const assign = createAssignPatternHandler({
    scope,
    runtimeError: (message) => new Error(message),
  });
  const array = { type: "ArrayExpression", elements: [{ type: "Identifier", name: "first" }] };
  await assign(array, "abc");
  expect(scope.get("first")).toBe("a");
  await expect(assign(array, null)).rejects.toThrow("iterable");
  await expect(assign(array, 42)).rejects.toThrow("iterable");
  await expect(assign({ type: "Unknown" }, 1)).rejects.toThrow("Invalid destructuring pattern");
});
