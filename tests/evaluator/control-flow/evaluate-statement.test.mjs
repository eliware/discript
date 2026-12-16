import createEvaluateStatement from "../../../src/evaluator/control-flow/evaluate-statement.mjs";
import "../../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import { ScriptExit } from "../../../src/evaluator.mjs";
import evaluate from "../../../src/evaluator.mjs";
const program = (body) => ({
  type: "Program",
  body,
});
const expr = (type) => ({
  type,
});
describe("evaluate", () => {
  test("evaluates every binary operator and error normalization variant", async () => {
    const expressions = ["==", "!=", ">", "<", ">=", "<=", "+", "-", "*", "/"];
    for (const operator of expressions) {
      await expect(
        evaluate(
          program([
            {
              type: "ExpressionStatement",
              expression: {
                type: "BinaryExpression",
                operator,
                left: {
                  type: "Literal",
                  value: 2,
                },
                right: {
                  type: "Literal",
                  value: 2,
                },
              },
            },
          ]),
        ),
      ).resolves.toBeDefined();
    }
    await expect(
      evaluate(
        program([
          {
            type: "IfStatement",
            test: {
              type: "Literal",
              value: false,
            },
            consequent: [],
            alternate: null,
          },
        ]),
      ),
    ).resolves.toBeUndefined();
    await expect(
      evaluate(
        program([
          {
            type: "WhileStatement",
            test: {
              type: "Literal",
              value: false,
            },
            body: [],
          },
        ]),
      ),
    ).resolves.toBeUndefined();
    await expect(
      evaluate(
        program([
          {
            type: "ExpressionStatement",
            expression: {
              type: "TryExpression",
              body: [
                {
                  type: "ExpressionStatement",
                  expression: expr("bad"),
                },
              ],
              binding: "error",
              handler: [],
            },
          },
        ]),
      ),
    ).resolves.toMatchObject({
      ok: false,
    });
    await expect(
      evaluate(
        program([
          {
            type: "ExpressionStatement",
            expression: {
              type: "TryExpression",
              body: [
                {
                  type: "ExpressionStatement",
                  expression: {
                    type: "CallExpression",
                    callee: {
                      type: "Identifier",
                      name: "fail",
                    },
                    arguments: [],
                  },
                },
              ],
              binding: "error",
              handler: [],
            },
          },
        ]),
        {
          fail: () => {
            throw {};
          },
        },
      ),
    ).resolves.toMatchObject({
      ok: false,
      error: {
        code: "DISCRIPT_ERROR",
        exitCode: 1,
      },
    });
    expect(new ScriptExit()).toMatchObject({
      code: "SCRIPT_EXIT",
      exitCode: 0,
    });
    expect(new ScriptExit(2)).toMatchObject({
      code: "SCRIPT_EXIT",
      exitCode: 2,
    });
    const iterable = {
      values: () => new Set([1]),
    };
    await expect(
      evaluate(
        program([
          {
            type: "ForInStatement",
            binding: "x",
            iterable: {
              type: "Identifier",
              name: "iterable",
            },
            body: [
              {
                type: "Assignment",
                name: "seen",
                value: {
                  type: "Identifier",
                  name: "x",
                },
              },
            ],
          },
        ]),
        {
          iterable,
        },
      ),
    ).resolves.toBe(1);
  });
});

test("rejects unavailable exports and unnamed declarations", async () => {
  const scope = new Map();
  const evaluateStatement = createEvaluateStatement({
    scope,
    runtimeError: (message) => new Error(message),
    evaluateExpression: async () => 1,
    createClosure: () => () => 1,
  });
  const declaration = { type: "FunctionDeclaration", name: "example" };
  await expect(evaluateStatement({ type: "ExportStatement", declaration })).rejects.toThrow(
    "Exports are unavailable",
  );
  scope.set("exports", {});
  await expect(
    evaluateStatement({
      type: "ExportStatement",
      declaration: { type: "Assignment", value: 1, name: "x" },
    }),
  ).resolves.toBe(1);
  await expect(
    evaluateStatement({
      type: "ExportStatement",
      declaration: { type: "ExpressionStatement", expression: 1 },
    }),
  ).rejects.toThrow("Only named declarations");
  await expect(evaluateStatement({ type: "ExportStatement", declaration })).resolves.toEqual(
    expect.any(Function),
  );
  expect(scope.get("exports").example).toBe(1);
});
