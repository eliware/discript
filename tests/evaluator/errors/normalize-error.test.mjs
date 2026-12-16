import subject from "../../../src/evaluator/errors/normalize-error.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("normalizes script errors with and without stacks", () => {
  expect(subject({ message: "failed", scriptStack: ["main"] })).toMatchObject({
    stack: ["main"],
    message: "failed",
  });
  expect(subject("failed")).toEqual({ code: "DISCRIPT_ERROR", message: "failed", exitCode: 1 });
});
