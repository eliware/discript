import createLengthMethodsGroup1Part1 from "./builtins/length-methods.mjs";
import createTrimMethodsGroup1Part2 from "./builtins/trim-methods.mjs";
import createRangeMethodsGroup1Part3 from "./builtins/range-methods.mjs";
import createRetryMethodsGroup1Part4 from "./builtins/retry-methods.mjs";
export const LANGUAGE_VERSION = "1.0";

export default function createLanguageBuiltins({ clock = () => new Date() } = {}) {
  return {
    ...createLengthMethodsGroup1Part1({}),
    ...createTrimMethodsGroup1Part2({ LANGUAGE_VERSION, parseVersion }),
    ...createRangeMethodsGroup1Part3({ clock }),
    ...createRetryMethodsGroup1Part4({}),
  };
}

function parseVersion(value) {
  const match = /^(\d+)\.(\d+)$/.exec(String(value ?? "").trim());
  return match ? { major: Number(match[1]), minor: Number(match[2]) } : null;
}
