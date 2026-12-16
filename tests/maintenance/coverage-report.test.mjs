import { expect, jest, test } from "@jest/globals";

test("exports the module entry point", () => {
  expect(subject).toEqual(expect.any(Function));
});

const readFile = jest.fn();
jest.unstable_mockModule("node:fs/promises", () => ({ readFile }));
const { default: subject } = await import("../../src/maintenance/coverage-report.mjs");
test("reports only modules with missing coverage", async () => {
  readFile.mockResolvedValue(
    JSON.stringify({
      "covered.mjs": { s: { 0: 1 }, f: { 0: 1 }, b: { 0: [1, 1] } },
      "partial.mjs": { s: { 0: 0 }, f: { 0: 0 }, b: { 0: [1, 0] } },
      "empty.mjs": {},
    }),
  );
  const log = jest.spyOn(console, "log").mockImplementation(() => {});
  try {
    await subject();
    expect(log).toHaveBeenCalledTimes(1);
    expect(log).toHaveBeenCalledWith("partial.mjs: 1 statements, 1 functions, 1 branches");
  } finally {
    log.mockRestore();
  }
});
