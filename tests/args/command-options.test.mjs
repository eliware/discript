import { expect, test } from "@jest/globals";
import commandOptions from "../../src/args/command-options.mjs";

test("preserves command values and excludes global options", () => {
  expect(commandOptions()).toEqual({});
  expect(
    commandOptions({
      channel: "1",
      content: "hello",
      limit: 10,
      uncategorized: true,
      yes: true,
      dry_run: false,
      timeout: 100,
      name: {},
      unknown: "x",
    }),
  ).toEqual({ channel: "1", content: "hello", limit: 10, uncategorized: true });
});
