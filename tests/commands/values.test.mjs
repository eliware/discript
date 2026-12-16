import * as subject from "../../src/commands/values.mjs";
import { expect, test } from "@jest/globals";

test("exports the module values", () => {
  expect(Object.keys(subject)).toEqual(["ALIASES", "COMMANDS"]);
});
