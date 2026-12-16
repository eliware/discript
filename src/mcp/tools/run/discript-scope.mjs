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
  const destructive = ["delete", "remove", "kick", "ban", "unban", "bulk-delete", "leave"].includes(
    action,
  );
  const mutating = [
    "create",
    "update",
    "set",
    "add",
    "send",
    "edit",
    "react",
    "pin",
    "unpin",
    "join",
    "move",
    "archive",
    "timeout",
  ].includes(action);
  if (force && destructive) return "discord:admin";
  if (dryRun || (!mutating && !destructive)) return "discord:read";
  return "discord:write";
}
