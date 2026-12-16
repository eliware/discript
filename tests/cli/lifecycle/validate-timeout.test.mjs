import subject from "../../../src/cli/lifecycle/validate-timeout.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});
