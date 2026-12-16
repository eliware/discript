import subject from "../../../../src/mcp/tools/run/discript-scope.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("enforces read, write, and admin scopes for scripts and commands", () => {
  const auth = (...scopes) => ({ mcpAuth: { scopes } });
  expect(() => subject({ source: "print(1)", dryRun: true }, auth("discord:read"))).not.toThrow();
  expect(() => subject({ source: "print(1)" }, auth("discord:read"))).toThrow("discord:write");
  expect(() => subject({ source: "print(1)", force: true }, auth("discord:write"))).toThrow(
    "discord:admin",
  );
  expect(() => subject({ source: "", force: true }, auth("discord:admin"))).not.toThrow();
  expect(() =>
    subject({ command: ["messages", "delete"], force: true }, auth("discord:write")),
  ).toThrow("discord:admin");
  expect(() =>
    subject({ command: ["messages", "delete"], force: true }, auth("discord:admin")),
  ).not.toThrow();
  expect(() => subject({ command: ["messages", "delete"] }, auth("discord:write"))).not.toThrow();
  expect(() =>
    subject({ command: ["messages", "send"], dryRun: true }, auth("discord:read")),
  ).not.toThrow();
  expect(() =>
    subject({ command: ["messages", "send"] }, { _meta: auth("discord:write") }),
  ).not.toThrow();
  expect(() => subject({ command: ["messages", "list"] }, auth("discord:write"))).not.toThrow();
  expect(() => subject({ command: ["messages", "list"] }, auth("discord:admin"))).not.toThrow();
  expect(() => subject({}, {})).not.toThrow();
  expect(() => subject({ command: ["voice-users", "mute"] }, auth("discord:read"))).toThrow(
    "discord:write",
  );
  expect(() =>
    subject({ command: ["moderation", "timeout"], force: true }, auth("discord:write")),
  ).toThrow("discord:admin");
});

test("enforces scopes when authentication is attached to request metadata", () => {
  expect(() => subject({}, { _meta: { mcpAuth: { scopes: ["discord:read"] } } })).not.toThrow();
  expect(() => subject({ command: ["guilds"] }, { mcpAuth: { scopes: [] } })).toThrow(
    "discord:read",
  );
});
