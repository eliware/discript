import subject from "../../../src/mcp/client/normalize-remote-response.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("preserves structured remote values and reports remote failures", () => {
  const value = { ok: true, value: 42 };
  expect(subject({ structuredContent: value })).toBe(value);
  expect(subject({ content: [{ type: "text", text: '{"ok":true,"value":7}' }] })).toEqual({
    ok: true,
    value: 7,
  });
  expect(subject("plain")).toEqual({ ok: true, exitCode: 0, value: "plain" });
  expect(() => subject({ isError: true })).toThrow("Remote Discript execution failed.");
  expect(() =>
    subject({ structuredContent: { ok: false, error: "denied", code: "DENIED", exitCode: 5 } }),
  ).toThrow("denied");
  expect(subject({ content: [{ type: "text", text: "invalid" }] })).toMatchObject({ ok: true });
});
