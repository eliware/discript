import subject from "../../../src/evaluator/control-flow/loops.mjs";
import "../../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import evaluate from "../../../src/evaluator.mjs";
const program = (body) => ({
  type: "Program",
  body,
});
const expr = (type) => ({
  type,
});
describe("extracted behavior", () => {
  test("rejects unavailable integrations and malformed loops", async () => {
    await expect(
      evaluate(
        program([
          {
            type: "ImportStatement",
            path: "x",
          },
        ]),
      ),
    ).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
    await expect(
      evaluate(
        program([
          {
            type: "EventStatement",
            event: "x",
            body: [],
          },
        ]),
      ),
    ).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
    await expect(
      evaluate(
        program([
          {
            type: "EveryStatement",
            delay: {
              type: "Literal",
              value: 1,
            },
            body: [],
          },
        ]),
      ),
    ).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
    await expect(
      evaluate(
        program([
          {
            type: "ForInStatement",
            binding: "x",
            iterable: {
              type: "Literal",
              value: 1,
            },
            body: [],
          },
        ]),
      ),
    ).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
    await expect(
      evaluate(
        program([
          {
            type: "ForInStatement",
            binding: "x",
            iterable: {
              type: "ArrayExpression",
              elements: [],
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
            type: "ForInStatement",
            binding: "x",
            iterable: {
              type: "ObjectExpression",
              properties: [],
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
            type: "ForInStatement",
            binding: "x",
            iterable: {
              type: "ArrayExpression",
              elements: [
                {
                  type: "Literal",
                  value: 1,
                },
              ],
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
      ),
    ).resolves.toBe(1);
    await expect(
      evaluate(
        program([
          {
            type: "FunctionDeclaration",
            name: "broken",
            parameters: [],
            body: [
              {
                type: "UnknownStatement",
              },
            ],
          },
          {
            type: "ExpressionStatement",
            expression: {
              type: "CallExpression",
              callee: {
                type: "Identifier",
                name: "broken",
              },
              arguments: [],
            },
          },
        ]),
      ),
    ).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
  });
  test("covers unsupported AST operations and callable failures", async () => {
    await expect(
      evaluate(
        program([
          {
            type: "UnknownStatement",
          },
        ]),
      ),
    ).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
    await expect(
      evaluate(
        program([
          {
            type: "ExpressionStatement",
            expression: expr("UnknownExpression"),
          },
        ]),
      ),
    ).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
    await expect(
      evaluate(
        program([
          {
            type: "ExpressionStatement",
            expression: {
              type: "UnaryExpression",
              operator: "+",
              argument: {
                type: "Literal",
                value: 1,
              },
            },
          },
        ]),
      ),
    ).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
    await expect(
      evaluate(
        program([
          {
            type: "ExpressionStatement",
            expression: {
              type: "BinaryExpression",
              operator: "%",
              left: {
                type: "Literal",
                value: 5,
              },
              right: {
                type: "Literal",
                value: 2,
              },
            },
          },
        ]),
      ),
    ).resolves.toBe(1);
    await expect(
      evaluate(
        program([
          {
            type: "ExpressionStatement",
            expression: {
              type: "CallExpression",
              callee: {
                type: "Literal",
                value: 1,
              },
              arguments: [],
            },
          },
        ]),
      ),
    ).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
    await expect(
      evaluate(
        program([
          {
            type: "ExpressionStatement",
            expression: {
              type: "Identifier",
              name: "missing",
            },
          },
        ]),
      ),
    ).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
  });
});

test("evaluates loop collections and handles control signals", async () => {
  class BreakSignal {}
  class ContinueSignal {}
  const scope = new Map();
  const runtimeError = (message) => new Error(message);
  const deps = {
    scope,
    BreakSignal,
    ContinueSignal,
    runtimeError,
    evaluateExpression: async (value) => value,
    evaluateStatement: async (value) => {
      if (value === "break") throw new BreakSignal();
      if (value === "continue") throw new ContinueSignal();
      if (value === "error") throw new Error("failed");
      return value;
    },
  };
  const loop = (iterable, body) => ({ type: "ForInStatement", iterable, binding: "item", body });
  await expect(subject(loop([1, 2], ["continue"]), deps)).resolves.toBeUndefined();
  expect(scope.get("item")).toBe(2);
  await expect(subject(loop(new Map([["a", 3]]), ["ok"]), deps)).resolves.toBe("ok");
  await expect(subject(loop({ a: 1 }, ["break"]), deps)).resolves.toBeUndefined();
  await expect(subject(loop(null, []), deps)).rejects.toThrow("collection");
  await expect(subject(loop(Array(10001), []), deps)).rejects.toMatchObject({ code: "LOOP_LIMIT" });
  await expect(subject(loop([1], ["error"]), deps)).rejects.toThrow("failed");
  const whileLoop = (body) => ({ type: "WhileStatement", test: true, body });
  await expect(subject(whileLoop(["break"]), deps)).resolves.toBeUndefined();
  await expect(subject(whileLoop(["error"]), deps)).rejects.toThrow("failed");
  let checks = 0;
  await subject(whileLoop(["continue"]), { ...deps, evaluateExpression: async () => checks++ < 2 });
  await expect(subject(whileLoop([]), deps)).rejects.toMatchObject({ code: "LOOP_LIMIT" });
});

test("ignores unsupported loop statement types", async () => {
  await expect(subject({ type: "Unknown" }, {})).resolves.toBeUndefined();
});
