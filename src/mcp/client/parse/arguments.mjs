export default function parseArguments(value) {
  if (value === undefined || value === null || value === "") return {};
  try {
    const result = JSON.parse(value);
    if (!result || Array.isArray(result) || typeof result !== "object")
      throw new Error("not an object");
    return result;
  } catch {
    throw Object.assign(new Error("--arguments must be a JSON object."), {
      code: "INVALID_MCP_ARGUMENTS",
      exitCode: 2,
    });
  }
}
