import subject from "../../src/rest-api/channel-type.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("converts channel types to Discord values", () => {
  expect(subject()).toBe(0);
  expect(subject("text")).toBe(0);
  expect(subject("voice")).toBe(2);
  expect(subject("category")).toBe(4);
  expect(subject("5")).toBe(5);
});
