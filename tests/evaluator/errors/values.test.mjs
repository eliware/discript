import * as subject from "../../../src/evaluator/errors/values.mjs";
import { expect, test } from "@jest/globals";

test("exports the module values", () => {
  expect(Object.keys(subject)).toEqual([
    "BreakSignal",
    "ContinueSignal",
    "ScriptExit",
    "ScriptThrow",
  ]);
});

test("preserves messages from thrown values", () => {
  expect(new subject.ScriptThrow("failed").message).toBe("failed");
  expect(new subject.ScriptThrow({ message: "failed" }).message).toBe("failed");
  expect(new subject.ScriptThrow(null).message).toBe("Script threw a value.");
});
