export default function createTrimMethodsGroup1Part2({ LANGUAGE_VERSION, parseVersion }) {
  return {
    trim(value) {
      if (typeof value !== "string")
        throw Object.assign(new Error("trim() expects a string."), {
          code: "INVALID_ARGUMENT",
          exitCode: 2,
        });
      return value.trim();
    },
    language: {
      version: LANGUAGE_VERSION,
      supports(feature) {
        return new Set([
          "arrays",
          "objects",
          "functions",
          "closures",
          "events",
          "modules",
          "optional-access",
          "destructuring",
          "async",
          "capabilities",
        ]).has(String(feature));
      },
      requireVersion(required) {
        const requested = parseVersion(required);
        const current = parseVersion(LANGUAGE_VERSION);
        if (!requested || requested.major !== current.major || requested.minor > current.minor)
          throw Object.assign(
            new Error(
              `Discript language version ${required} is not supported; current version is ${LANGUAGE_VERSION}.`,
            ),
            {
              code: "LANGUAGE_VERSION_UNSUPPORTED",
              exitCode: 2,
              details: { requested: String(required), current: LANGUAGE_VERSION },
            },
          );
        return true;
      },
    },
  };
}
