#!/usr/bin/env node

import run from "../src/cli.mjs";

try {
  await run(process.argv.slice(2));
} catch (error) {
  const formatError = (await import("../src/errors.mjs")).default;
  const parseArgs = (await import("../src/args.mjs")).default;
  let options = {};
  try {
    ({ options } = parseArgs(process.argv.slice(2)));
  } catch {
    /* Preserve the initial CLI error. */
  }
  if (
    process.argv.includes("--json") ||
    process.argv.some((argument) => argument.startsWith("--json="))
  )
    options.json = true;
  console.error(formatError(error, options));
  process.exitCode = error.exitCode ?? 1;
}
