import subject from "../../../../src/mcp/tools/discript/prompts.mjs";
import { expect, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

test("registers prompts with and without a guild", () => {
  const prompts = new Map();
  subject({
    registerPrompt(name, metadata, render) {
      prompts.set(name, { metadata, render });
    },
  });

  const cases = [
    ["inventory", {}, "Inventory"],
    ["safe-mutation", { request: "create a role" }, "dryRun=true"],
    ["server-provisioning", { request: "create channels" }, "provisioning"],
    ["rollback", { change: "rename a channel" }, "rollback"],
    ["debugging", { symptom: "missing messages" }, "Diagnose"],
    ["script-generation", { request: "list channels" }, "Generate"],
  ];

  expect(prompts.size).toBe(cases.length);
  for (const [name, args, text] of cases) {
    const { metadata, render } = prompts.get(name);
    expect(metadata.argsSchema).toHaveProperty("guild");
    expect(render(args).messages[0].content.text).toContain(text);
    expect(render({ ...args, guild: "123" }).messages[0].content.text).toContain("123");
  }
});
