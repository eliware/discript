import "../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import { readText as readFile } from "../../test-fixtures/files.mjs";

import { parse } from "../../src/parser.mjs";

describe("agent examples", () => {
  test("all packaged examples parse successfully", async () => {
    for (const file of ["list-guilds.ds", "safe-channel-workflow.ds", "event-monitor.ds"]) {
      const source = await readFile(new URL(`../../examples/${file}`, import.meta.url), "utf8");
      expect(() => parse(source)).not.toThrow();
    }
  });
});

import "../../test-fixtures/setup-env.mjs";
import {
  listDirectory as readdirLegacySuite,
  readText as readFileLegacySuite,
} from "../../test-fixtures/files.mjs";
import { dirname as dirnameLegacySuite, join as joinLegacySuite } from "node:path";
import { fileURLToPath as fileURLToPathLegacySuite } from "node:url";
import {
  describe as describeLegacySuite,
  expect as expectLegacySuite,
  test as testLegacySuite,
} from "@jest/globals";
import evaluateLegacySuite from "../../src/evaluator.mjs";
import parseLegacySuite from "../../src/parser/index.mjs";
import createEnvironmentLegacySuite from "../../src/env.mjs";
import createLanguageBuiltinsLegacySuite from "../../src/language/builtins.mjs";
const rootLegacySuite = fileURLToPathLegacySuite(new URL("../..", import.meta.url));
const examplesLegacySuite = joinLegacySuite(rootLegacySuite, "examples");
async function filesUnderLegacySuite(directory) {
  const entries = await readdirLegacySuite(directory, {
    withFileTypes: true,
  });
  return (
    await Promise.all(
      entries.map(async (entry) => {
        const file = joinLegacySuite(directory, entry.name);
        return entry.isDirectory()
          ? filesUnderLegacySuite(file)
          : entry.name.endsWith(".ds")
            ? [file]
            : [];
      }),
    )
  ).flat();
}
describeLegacySuite("executable documentation", () => {
  testLegacySuite("every example parses", async () => {
    const files = await filesUnderLegacySuite(examplesLegacySuite);
    expectLegacySuite(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const source = await readFileLegacySuite(file, "utf8");
      expectLegacySuite(() => parseLegacySuite(source)).not.toThrow();
    }
  });
  testLegacySuite("fundamental examples execute with the documented host functions", async () => {
    const output = [];
    const values = {};
    const globals = {
      env: createEnvironmentLegacySuite(values),
      print: (value) => {
        output.push(value);
        return value;
      },
      sleep: async (delay) => {
        await Promise.resolve(delay);
        return undefined;
      },
      parallel: (...operations) => Promise.all(operations),
      map: async (items, callback) => Promise.all(items.map((item) => callback(item))),
      filter: async (items, callback) =>
        (await Promise.all(items.map(async (item) => [item, await callback(item)])))
          .filter(([, keep]) => keep)
          .map(([item]) => item),
      reduce: async (items, callback, initial) => {
        let value = initial;
        for (const item of items) value = await callback(value, item);
        return value;
      },
      ...createLanguageBuiltinsLegacySuite(),
      capabilities: {
        list: () => ["discord:read"],
        has: (capability) => capability === "discord:read",
        require: () => true,
      },
    };
    const names = [
      "hello",
      "values",
      "functions",
      "closures",
      "runtime-compatibility",
      "conditionals",
      "loops",
      "while",
      "callbacks",
      "parallel",
      "standard-library",
      "exit-codes",
    ];
    for (const name of names) {
      const file = joinLegacySuite(examplesLegacySuite, "fundamentals", `${name}.ds`);
      await expectLegacySuite(
        evaluateLegacySuite(parseLegacySuite(await readFileLegacySuite(file, "utf8")), globals, {
          baseDir: dirnameLegacySuite(file),
        }),
      ).resolves.toBeDefined();
    }
    expectLegacySuite(output.length).toBeGreaterThan(0);
  });
});
