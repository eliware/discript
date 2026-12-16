import "../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import createRequestId from "../../src/execution/result.mjs";
import executionFailure from "../../src/execution/result/execution/failure.mjs";
import executionSuccess from "../../src/execution/result/execution/success.mjs";
import isExecutionResult from "../../src/execution/result/is-execution-result.mjs";

describe("execution results", () => {
  test("creates a successful result with a request identifier", () => {
    const requestId = createRequestId();
    const result = executionSuccess({ count: 2 }, { requestId, warnings: ["notice"] });
    expect(result).toEqual({
      ok: true,
      requestId,
      exitCode: 0,
      value: { count: 2 },
      warnings: ["notice"],
      diagnostics: [],
    });
    expect(isExecutionResult(result)).toBe(true);
  });

  test("preserves structured failures and diagnostics", () => {
    const error = Object.assign(new Error("Invalid input"), {
      code: "INVALID_ARGUMENT",
      exitCode: 2,
      warnings: ["notice"],
    });
    const result = executionFailure(error, { requestId: "test" });
    expect(result).toMatchObject({
      ok: false,
      requestId: "test",
      code: "INVALID_ARGUMENT",
      exitCode: 2,
      warnings: ["notice"],
      diagnostics: [],
    });
    expect(isExecutionResult(result)).toBe(true);
  });

  test("rejects values without a result shape", () => {
    expect(isExecutionResult(null)).toBe(false);
    expect(isExecutionResult({ ok: true })).toBe(false);
    expect(isExecutionResult("result")).toBe(false);
  });
});
