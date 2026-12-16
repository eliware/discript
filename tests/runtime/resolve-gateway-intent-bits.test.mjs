import subject from "../../src/runtime/resolve-gateway-intent-bits.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});
