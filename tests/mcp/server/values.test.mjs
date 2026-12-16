import * as subject from "../../../src/mcp/server/values.mjs";
import { expect, test } from "@jest/globals";

test("exports the module values", () => {
  expect(Object.keys(subject)).toEqual(["closePromises"]);
});
