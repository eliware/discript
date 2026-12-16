import * as subject from "../../src/args/values.mjs";
import { expect, test } from "@jest/globals";

test("exports the module values", () => {
  expect(Object.keys(subject)).toEqual(["KNOWN_OPTIONS", "OPTION_ALIASES", "VALUE_OPTIONS"]);
});
