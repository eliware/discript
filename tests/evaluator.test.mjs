import "../test-fixtures/setup-env.mjs";
import { describe, expect, test, jest } from "@jest/globals";
import evaluate from "../src/evaluator.mjs";
import { parse } from "../src/parser.mjs";
const program = (body) => ({
  type: "Program",
  body,
});
describe("evaluate", () => {
  test("passes values between statements", async () => {
    await expect(
      evaluate(parse("value = source.get(); value"), {
        source: {
          get: () => ({
            id: "123",
          }),
        },
      }),
    ).resolves.toEqual({
      id: "123",
    });
  });
  test("exposes script arguments as an indexed array", async () => {
    await expect(
      evaluate(parse('args[0] + ":" + args[1]'), {
        args: ["guild-1", "preview"],
      }),
    ).resolves.toBe("guild-1:preview");
  });
  test("evaluates nested statements through the statement callback", async () => {
    await expect(evaluate(parse("if (true) { value = 42 }; value"))).resolves.toBe(42);
    await expect(
      evaluate(parse("if (false) { value = 0 } else if (true) { value = 43 }; value")),
    ).resolves.toBe(43);
  });
  test("supports environment globals supplied by the host", async () => {
    const values = {};
    const env = (await import("../src/env.mjs")).default(values);
    await expect(
      evaluate(parse('env.set("DISCRIPT_TEST", "ok"); env.DISCRIPT_TEST'), {
        env,
      }),
    ).resolves.toBe("ok");
    expect(values.DISCRIPT_TEST).toBe("ok");
  });
  test("supports asynchronous calls", async () => {
    await expect(
      evaluate(parse("source.get()"), {
        source: {
          get: async () => "ready",
        },
      }),
    ).resolves.toBe("ready");
  });
  test("supports explicit await expressions", async () => {
    await expect(
      evaluate(parse("await source.get()"), {
        source: {
          get: async () => "ready",
        },
      }),
    ).resolves.toBe("ready");
  });
  test("evaluates unary expressions", async () => {
    await expect(evaluate(parse("value = -4; !false; value"))).resolves.toBe(-4);
  });
  test("respects arithmetic precedence and short-circuits logic", async () => {
    await expect(evaluate(parse("value = 2 + 3 * 4; value"))).resolves.toBe(14);
    await expect(evaluate(parse("false && missing; true || missing"))).resolves.toBe(true);
  });
  test("handles imports, events, timers, and return signals", async () => {
    const on = jest.fn((name, handler) =>
      handler({
        id: "event-1",
      }),
    );
    const every = jest.fn((delay, handler) => handler());
    const after = jest.fn((delay, handler) => handler());
    await expect(
      evaluate(
        program([
          {
            type: "ImportStatement",
            path: "./shared.ds",
          },
          {
            type: "EventStatement",
            event: "ready",
            body: [
              {
                type: "ExpressionStatement",
                expression: {
                  type: "Identifier",
                  name: "event",
                },
              },
            ],
          },
          {
            type: "EveryStatement",
            delay: {
              type: "Literal",
              value: 1,
            },
            body: [],
          },
          {
            type: "AfterStatement",
            delay: {
              type: "Literal",
              value: 2,
            },
            body: [],
          },
          {
            type: "FunctionDeclaration",
            name: "answer",
            parameters: [],
            body: [
              {
                type: "ReturnStatement",
                value: null,
              },
            ],
          },
        ]),
        {
          importScript: jest.fn(),
          on,
          every,
          after,
        },
      ),
    ).resolves.toEqual(expect.any(Function));
    expect(on).toHaveBeenCalled();
  });
  test("supports break and continue in loops", async () => {
    await expect(
      evaluate(
        parse(
          "values = [1, 2, 3, 4]; total = 0; for (value in values) { if (value == 2) { continue } if (value == 4) { break } total = total + value }; total",
        ),
      ),
    ).resolves.toBe(4);
  });
  test("preserves closure state while keeping parameters local to each call", async () => {
    await expect(
      evaluate(
        parse(
          "count = 0; fn next() { count += 1; return count }; first = next(); second = next(); [first, second, count]",
        ),
      ),
    ).resolves.toEqual([1, 2, 2]);
  });
  test("does not leak function locals into the captured scope", async () => {
    await expect(
      evaluate(
        parse(
          'fn make(value) { local = value; return local }; result = make(7); try { local } catch (error) { "missing" }',
        ),
      ),
    ).resolves.toMatchObject({
      ok: false,
      error: {
        message: "Unknown variable: local",
      },
    });
  });
  test("throws script values and catches them with finally cleanup", async () => {
    await expect(
      evaluate(
        parse(
          'result = try { throw "bad" } catch (error) { error.message } finally { cleaned = true }; result',
        ),
      ),
    ).resolves.toEqual({
      ok: false,
      exitCode: 1,
      error: {
        code: "SCRIPT_THROW",
        message: "bad",
        exitCode: 1,
      },
    });
  });
  test("rejects defer when the host does not provide cleanup support", async () => {
    await expect(evaluate(parse("defer cleanup()"))).rejects.toMatchObject({
      code: "RUNTIME_ERROR",
    });
  });
  test("runs finally when a try body succeeds", async () => {
    await expect(
      evaluate(parse("result = try { 7 } catch (error) { 0 } finally { 9 }; result")),
    ).resolves.toEqual({
      ok: true,
      exitCode: 0,
      value: 7,
    });
  });
});
