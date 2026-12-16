import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import evaluate from "../../evaluator.mjs";
import parse from "../../parser.mjs";

export default function createScriptImporter({ baseDir, moduleCache }) {
  return async (sourcePath, sharedScope, importerBaseDir = baseDir, isolated = false) => {
    const importedPath = resolve(importerBaseDir, sourcePath);
    if (isolated && moduleCache.has(importedPath)) return moduleCache.get(importedPath);
    const source = await readFile(importedPath, "utf8");
    const moduleExports = {};
    if (isolated) {
      moduleCache.set(importedPath, moduleExports);
      const moduleScope = new Map(sharedScope);
      moduleScope.set("exports", moduleExports);
      try {
        await evaluate(parse(source), {}, { scope: moduleScope, baseDir: dirname(importedPath) });
      } catch (error) {
        moduleCache.delete(importedPath);
        throw error;
      }
    } else {
      sharedScope.set("exports", moduleExports);
      try {
        await evaluate(parse(source), {}, { scope: sharedScope, baseDir: dirname(importedPath) });
      } finally {
        sharedScope.delete("exports");
      }
    }
    return moduleExports;
  };
}
