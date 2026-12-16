export default function bounded(config, value) {
  const limit = Number(config.client?.maxOutputBytes);
  if (Number.isFinite(limit) && Buffer.byteLength(JSON.stringify(value)) > limit) {
    throw Object.assign(new Error(`MCP response exceeded the ${limit}-byte output limit.`), {
      code: "MCP_OUTPUT_LIMIT",
      exitCode: 1,
    });
  }
  return value;
}
