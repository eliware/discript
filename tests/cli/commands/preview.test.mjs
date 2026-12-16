import "../../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import createPreviewHandler from "../../../src/cli/commands/preview.mjs";

describe("mutation preview handler", () => {
  test("does nothing when dry-run is disabled", () =>
    expect(createPreviewHandler(["messages", "send"], {})).toEqual({ handled: false }));
});

test("previews validated mutations through the connected handler", () => {
  expect(
    createPreviewHandler(["channels", "create"], {
      dry_run: true,
      validate: true,
      guild: "1",
      name: "room",
    }),
  ).toEqual({ handled: false });
  expect(
    createPreviewHandler(["channels", "create"], {
      dry_run: true,
      guild: "1",
      name: "room",
    }),
  ).toMatchObject({ handled: true, value: { dryRun: true } });
});
