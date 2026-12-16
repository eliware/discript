import subject from "../../src/broker/reply.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});
