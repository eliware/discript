import createExpressionEvaluator from "../../src/evaluator/expressions.mjs";
import "../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import evaluate from "../../src/evaluator.mjs";

import { parse } from "../../src/parser.mjs";

describe("callbacks", () => {
  test("evaluates arrow callbacks with lexical binding", async () => {
    const result = await evaluate(parse("map([1, 2, 3], item => item * 2)"), {
      map: async (items, callback) => Promise.all(items.map((item) => callback(item))),
    });
    expect(result).toEqual([2, 4, 6]);
  });

  test("supports callback blocks and async filter/reduce helpers", async () => {
    const result = await evaluate(parse("filter([1, 2, 3], item => { item > 1 })"), {
      filter: async (items, callback) =>
        (await Promise.all(items.map(async (item) => [item, await callback(item)])))
          .filter(([, keep]) => keep)
          .map(([item]) => item),
    });
    expect(result).toEqual([2, 3]);
    await expect(
      evaluate(parse("map([1], (item) => item)"), {
        map: async (items, callback) => Promise.all(items.map((item) => callback(item))),
      }),
    ).resolves.toEqual([1]);
  });

  test("isolates callback bindings during concurrent async work", async () => {
    const result = await evaluate(parse("map([1, 2], item => source.delayed(item))"), {
      map: async (items, callback) => Promise.all(items.map((item) => callback(item))),
      source: {
        delayed: async (item) => Promise.resolve(item),
      },
    });
    expect(result).toEqual([1, 2]);
  });
});

describe("collection helpers", () => {
  test("finds a matching structured value", async () => {
    await expect(
      evaluate(parse('find(items, "name", "two")'), {
        items: [{ name: "one" }, { name: "two" }],
        find: (items, property, value) => items.find((item) => item[property] === value),
      }),
    ).resolves.toEqual({ name: "two" });
  });
});

describe("collection access and assignment", () => {
  test("reads array indexes and computed object properties", async () => {
    await expect(
      evaluate(parse("items[1].name"), { items: [{ name: "one" }, { name: "two" }] }),
    ).resolves.toBe("two");
    await expect(
      evaluate(parse('key = "name"; object[key]'), { object: { name: "value" } }),
    ).resolves.toBe("value");
  });

  test("assigns members and array indexes", async () => {
    const object = { name: "before" };
    const items = ["zero", "before"];
    await expect(
      evaluate(parse('object.name = "after"; items[1] = object.name; items[1]'), { object, items }),
    ).resolves.toBe("after");
    expect(object.name).toBe("after");
    expect(items[1]).toBe("after");
  });

  test("supports chained computed access and method calls", async () => {
    await expect(
      evaluate(parse("groups[0].names[1].toUpperCase()"), {
        groups: [{ names: ["one", "two"] }],
      }),
    ).resolves.toBe("TWO");
  });

  test("rejects assignment through a null member", async () => {
    await expect(
      evaluate(parse('missing.name = "value"'), { missing: null }),
    ).rejects.toMatchObject({ code: "RUNTIME_ERROR" });
  });

  test("evaluates modulo, exponentiation, null coalescing, and compound assignment", async () => {
    await expect(
      evaluate(parse("count = 2; count += 3; count *= 2; count %= 4; count")),
    ).resolves.toBe(2);
    await expect(evaluate(parse("missing ?? (3 ** 2)"), { missing: null })).resolves.toBe(9);
    await expect(evaluate(parse("value = false; value ?? true"))).resolves.toBe(false);
  });

  test("evaluates conditional expressions lazily", async () => {
    await expect(evaluate(parse('true ? "yes" : missing'))).resolves.toBe("yes");
    await expect(evaluate(parse('false ? missing : "no"'))).resolves.toBe("no");
  });

  test("short-circuits optional member, index, and call access", async () => {
    await expect(evaluate(parse("user?.profile?.name"), { user: null })).resolves.toBeUndefined();
    await expect(
      evaluate(parse("user?.[key]"), { user: null, key: "name" }),
    ).resolves.toBeUndefined();
    await expect(evaluate(parse("user?.get?.()"), { user: {} })).resolves.toBeUndefined();
  });

  test("reports ordinary null access as a runtime error", async () => {
    await expect(evaluate(parse("user.profile"), { user: null })).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
  });

  test("expands array and object spread values", async () => {
    await expect(evaluate(parse("[0, ...items, 3]"), { items: [1, 2] })).resolves.toEqual([
      0, 1, 2, 3,
    ]);
    await expect(
      evaluate(parse('{...defaults, mode: "safe"}'), { defaults: { retries: 2, mode: "preview" } }),
    ).resolves.toEqual({ retries: 2, mode: "safe" });
  });

  test("rejects spreading non-iterable values", async () => {
    await expect(evaluate(parse("[...value]"), { value: 1 })).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
    await expect(evaluate(parse("{...value}"), { value: 1 })).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
  });

  test("destructures arrays, objects, and rest values", async () => {
    await expect(
      evaluate(parse("[first, second, ...remaining] = values; {first, second, remaining}"), {
        values: [1, 2, 3, 4],
      }),
    ).resolves.toEqual({ first: 1, second: 2, remaining: [3, 4] });
    await expect(
      evaluate(parse("{name, type, ...rest} = channel; {name, type, rest}"), {
        channel: { name: "general", type: "text", position: 2 },
      }),
    ).resolves.toEqual({ name: "general", type: "text", rest: { position: 2 } });
  });

  test("evaluates zero-argument arrows", async () => {
    await expect(evaluate(parse("callback = () => 42; callback()"))).resolves.toBe(42);
  });

  test("rejects destructuring incompatible values", async () => {
    await expect(evaluate(parse("[first] = value"), { value: null })).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
    await expect(evaluate(parse("{name} = value"), { value: null })).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
  });
});

describe("core language contract", () => {
  test("preserves the receiver for member method calls", async () => {
    await expect(evaluate(parse('"discript-test-1".startsWith("discript-test-")'))).resolves.toBe(
      true,
    );
    await expect(evaluate(parse('"discript-test-1".endsWith("-1")'))).resolves.toBe(true);
  });

  test("combines comments, grouped expressions, precedence, logical operators, and else-if", async () => {
    const source = `
      // choose the middle branch
      value = 2 + 3 * 4;
      if (value == (14) && true) { result = "ready" }
      else if (value == 14) { result = "fallback" }
      else { result = "invalid" }
      result
    `;
    await expect(evaluate(parse(source))).resolves.toBe("ready");
  });

  test("combines explicit await with a callback", async () => {
    await expect(
      evaluate(parse("map([1, 2], (item) => await source.double(item))"), {
        map: async (items, callback) => {
          const results = [];
          for (const item of items) results.push(await callback(item));
          return results;
        },
        source: { double: async (item) => item * 2 },
      }),
    ).resolves.toEqual([2, 4]);
  });

  test("evaluates the right side of a false logical-or expression", async () => {
    await expect(evaluate(parse("false || 7"))).resolves.toBe(7);
  });
});

test("validates expression operands and binds member functions", async () => {
  const deps = {
    scope: new Map(),
    scopeContext: { getStore: () => undefined },
    evaluateExpression: async (value) => value,
    runtimeError: (message) => new Error(message),
  };
  const evaluateNode = createExpressionEvaluator(deps);
  await expect(
    evaluateNode({ type: "BinaryExpression", operator: "**", left: 2, right: 3 }),
  ).resolves.toBe(8);
  await expect(
    evaluateNode({ type: "BinaryExpression", operator: "invalid", left: 2, right: 3 }),
  ).rejects.toThrow("Unsupported operator");
  await expect(
    evaluateNode({ type: "IndexExpression", object: null, property: 0 }),
  ).rejects.toThrow("Cannot index");
  await expect(
    evaluateNode({ type: "IndexExpression", object: null, optional: true }),
  ).resolves.toBeUndefined();
  const object = {
    value: 3,
    method() {
      return this.value;
    },
  };
  const method = await evaluateNode({ type: "MemberExpression", object, property: "method" });
  expect(method()).toBe(3);
  const indexed = await evaluateNode({ type: "IndexExpression", object, property: "method" });
  expect(indexed()).toBe(3);
  await expect(evaluateNode({ type: "CallExpression", callee: null })).rejects.toThrow(
    "not callable",
  );
  await expect(evaluateNode({ type: "CallExpression", callee: 1 })).rejects.toThrow("not callable");
  await expect(
    evaluateNode({ type: "CallExpression", callee: null, optional: true }),
  ).resolves.toBeUndefined();
});

test("evaluates arrows without an active async scope", async () => {
  const scope = new Map();
  const evaluateNode = createExpressionEvaluator({
    scope,
    scopeContext: { getStore: () => undefined, run: (_scope, callback) => callback() },
    createChildScope: (parent) => ({ parent, values: new Map() }),
    evaluateExpression: async (value) => value,
  });
  const arrow = await evaluateNode({
    type: "ArrowExpression",
    parameter: "x",
    body: { type: "ExpressionBody", body: 7 },
  });
  await expect(arrow(1)).resolves.toBe(7);
});
