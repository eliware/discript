import subject from "../../src/args/cli-error.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("uses default error codes and exit status", () => {
  expect(subject("failure")).toMatchObject({
    message: "failure",
    code: "DISCRIPT_ERROR",
    exitCode: 1,
  });
  expect(subject("failure", "CUSTOM")).toMatchObject({ code: "CUSTOM", exitCode: 1 });
});
