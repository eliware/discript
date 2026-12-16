export default function enforceScope({ source, command, dryRun, force }, extra) {
  const scopes = extra.mcpAuth?.scopes || extra._meta?.mcpAuth?.scopes;
  if (!Array.isArray(scopes)) return;
  const required =
    source !== undefined
      ? force
        ? "discord:admin"
        : dryRun
          ? "discord:read"
          : "discord:write"
      : commandScope(command, { dryRun, force });
  if (!hasScope(scopes, required)) {
    throw Object.assign(new Error(`Missing scope: ${required}`), {
      code: "MCP_SCOPE_REQUIRED",
      exitCode: 5,
      details: { scope: required },
    });
  }
}

function hasScope(scopes, scope) {
  return (
    scopes.includes(scope) ||
    (scope === "discord:read" &&
      (scopes.includes("discord:write") || scopes.includes("discord:admin"))) ||
    (scope === "discord:write" && scopes.includes("discord:admin"))
  );
}

function commandScope(command = [], { dryRun, force }) {
  const action = String(command[1] || "").toLowerCase();
  const destructive = [
    "delete",
    "remove",
    "kick",
    "ban",
    "unban",
    "bulk-delete",
    "leave",
    "timeout",
    "disconnect",
  ].includes(action);
  if (force && destructive) return "discord:admin";
  if (dryRun || !action || ["get", "list", "status"].includes(action)) return "discord:read";
  return "discord:write";
}
