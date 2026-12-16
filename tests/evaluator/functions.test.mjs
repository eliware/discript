import createClosure from "../../src/evaluator/functions.mjs";
import "../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import evaluate from "../../src/evaluator.mjs";

import { parse } from "../../src/parser.mjs";

describe("functions", () => {
  test("declares functions with parameters and return values", async () => {
    await expect(evaluate(parse("fn double(value) { return value * 2 }; double(4)"))).resolves.toBe(
      8,
    );
  });

  test("supports multi-step function bodies and local parameter restoration", async () => {
    await expect(
      evaluate(
        parse(
          "value = 10; fn add(value, amount) { result = value + amount; return result }; total = add(3, 4); value",
        ),
      ),
    ).resolves.toBe(10);
  });

  test("adds user function names to propagated runtime diagnostics", async () => {
    await expect(
      evaluate(parse("fn inner() { missing }; fn outer() { inner() }; outer()")),
    ).rejects.toMatchObject({
      details: { stack: ["inner", "outer"] },
      scriptStack: ["inner", "outer"],
    });
  });
});

test("captures a fallback scope when no async context exists", async () => {
  const scope = new Map();
  const closure = createClosure(
    { name: "identity", parameters: ["value"], body: [] },
    {
      scope,
      scopeContext: { getStore: () => undefined, run: (_scope, callback) => callback() },
      createChildScope: (parent) => ({ parent, values: new Map() }),
      evaluateBlock: async () => 42,
    },
  );
  await expect(closure(1)).resolves.toBe(42);
});
