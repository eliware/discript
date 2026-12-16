export default function createAddRoleMethodsGroup1Part3({
  requireManageableRole,
  guild,
  requirePermission,
  requireApproval,
  dryRun,
  member,
  requireManageableMember,
}) {
  return {
    addRole: async (roleId, operationOptions = {}) => {
      requireManageableRole(guild, roleId);
      requirePermission(guild, "ManageRoles");
      requireApproval("Adding a role", operationOptions);
      if (dryRun || operationOptions.dryRun === true)
        return { dryRun: true, memberId: member.id, roleId: String(roleId), added: true };
      await member.roles.add(String(roleId));
      return { memberId: member.id, roleId: String(roleId), added: true };
    },
    removeRole: async (roleId, operationOptions = {}) => {
      requireManageableRole(guild, roleId);
      requirePermission(guild, "ManageRoles");
      requireApproval("Removing a role", operationOptions);
      if (dryRun || operationOptions.dryRun === true)
        return { dryRun: true, memberId: member.id, roleId: String(roleId), removed: true };
      await member.roles.remove(String(roleId));
      return { memberId: member.id, roleId: String(roleId), removed: true };
    },
    ban: async (reason, operationOptions = {}) => {
      requireManageableMember(guild, member);
      requirePermission(guild, "BanMembers");
      requireApproval("Banning a member", operationOptions);
      if (dryRun || operationOptions.dryRun === true)
        return { dryRun: true, memberId: member.id, banned: true, reason: reason ?? null };
      await member.ban({ reason: reason ?? undefined });
      return { memberId: member.id, banned: true };
    },
    kick: async (reason, operationOptions = {}) => {
      requireManageableMember(guild, member);
      requirePermission(guild, "KickMembers");
      requireApproval("Kicking a member", operationOptions);
      if (dryRun || operationOptions.dryRun === true)
        return { dryRun: true, memberId: member.id, kicked: true, reason: reason ?? null };
      await member.kick(reason ?? undefined);
      return { memberId: member.id, kicked: true };
    },
    timeout: async (durationMs, reason, operationOptions = {}) => {
      requireManageableMember(guild, member);
      requirePermission(guild, "ModerateMembers");
      requireApproval("Timing out a member", operationOptions);
      if (!Number.isInteger(Number(durationMs)) || Number(durationMs) < 1)
        throw Object.assign(
          new Error("Timeout duration must be a positive number of milliseconds."),
          { code: "INVALID_DURATION", exitCode: 2 },
        );
      if (dryRun || operationOptions.dryRun === true)
        return {
          dryRun: true,
          memberId: member.id,
          timeoutMs: Number(durationMs),
          reason: reason ?? null,
        };
      await member.timeout(Number(durationMs), reason ?? undefined);
      return { memberId: member.id, timeoutMs: Number(durationMs), timedOut: true };
    },
  };
}
