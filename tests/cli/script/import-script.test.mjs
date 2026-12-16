import { expect, test } from "@jest/globals";
import "../../../test-fixtures/setup-env.mjs";
import { join } from "node:path";
import {
  createTemporaryDirectory,
  removeDirectory,
  writeText,
} from "../../../test-fixtures/files.mjs";
import createScriptImporter from "../../../src/cli/script/import-script.mjs";

test("caches isolated modules and removes failed imports", async () => {
  const directory = await createTemporaryDirectory("discript-import-");
  const cache = new Map();
  const load = createScriptImporter({ baseDir: directory, moduleCache: cache });
  try {
    const path = join(directory, "module.ds");
    await writeText(path, "export fn value() { return 7 }");
    const first = await load("module.ds", new Map(), directory, true);
    expect(await first.value()).toBe(7);
    expect(await load("module.ds", new Map(), directory, true)).toBe(first);
    await writeText(join(directory, "bad.ds"), 'throw "failure"');
    await expect(load("bad.ds", new Map(), directory, true)).rejects.toBeDefined();
    expect(cache.has(join(directory, "bad.ds"))).toBe(false);
  } finally {
    await removeDirectory(directory);
  }
});
