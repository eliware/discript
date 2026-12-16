import "../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";

describe("input", () => {
  test("module loads", async () => {
    await expect(import("../src/input.mjs")).resolves.toBeDefined();
  });

  test("treats a script path followed by values as script arguments", async () => {
    const readSource = (await import("../src/input.mjs")).default;
    const source = await readSource(
      ["examples/fundamentals/hello.ds", "guild-1", "preview"],
      {},
      { isTTY: true },
    );
    expect(source).toMatchObject({
      kind: "source",
      origin: "examples/fundamentals/hello.ds",
      args: ["guild-1", "preview"],
    });
  });

  test("passes trailing values to evaluated source", async () => {
    const readSource = (await import("../src/input.mjs")).default;
    await expect(readSource([], { eval: "args[0]" }, { isTTY: true })).resolves.toMatchObject({
      args: [],
    });
  });
});

test("reports missing input and ignores blank stdin", async () => {
  const readSource = (await import("../src/input.mjs")).default;
  const stream = (value) => ({
    isTTY: false,
    async *[Symbol.asyncIterator]() {
      yield value;
    },
  });
  await expect(readSource([], {}, stream("  "))).rejects.toMatchObject({ code: "MISSING_INPUT" });
  await expect(readSource([], {}, stream("42"))).resolves.toMatchObject({
    kind: "source",
    origin: "stdin",
    source: "42",
  });
  await expect(readSource([], {}, { isTTY: true })).rejects.toMatchObject({
    code: "MISSING_INPUT",
  });
});

test("uses default input and output streams when omitted", async () => {
  const readSource = (await import("../src/input.mjs")).default;
  await expect(readSource(["guilds", "list"], {})).resolves.toEqual({
    kind: "command",
    command: ["guilds", "list"],
  });
});
