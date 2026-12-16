import subject from "../../../../src/execution/result/execution/failure.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("uses the default execution failure identifiers", () => {
  expect(subject(new Error("failed"))).toMatchObject({
    ok: false,
    requestId: expect.any(String),
    error: "failed",
  });
  expect(
    subject(new Error("failed"), {
      requestId: "id",
      warnings: ["warning"],
      diagnostics: ["detail"],
    }),
  ).toMatchObject({ requestId: "id", warnings: ["warning"], diagnostics: ["detail"] });
});
