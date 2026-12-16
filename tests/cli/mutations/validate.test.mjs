import { expect, test } from "@jest/globals";
import "../../../test-fixtures/setup-env.mjs";
import validateMutation from "../../../src/cli/mutations/validate.mjs";

test("requires message content for a send", () => {
  expect(() => validateMutation(["messages", "send"], { channel: "1" })).toThrow(
    "messages.send requires --content",
  );
});

test("accepts a complete message send", () => {
  expect(() =>
    validateMutation(["messages", "send"], { channel: "1", content: "Hello" }),
  ).not.toThrow();
});

test("requires a permission change for a set command", () => {
  expect(() => validateMutation(["permissions", "set"], { channel: "1", target: "2" })).toThrow(
    "--allow and/or --deny",
  );
});
