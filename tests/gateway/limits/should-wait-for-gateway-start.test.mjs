import subject from "../../../src/gateway/limits/should-wait-for-gateway-start.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});
