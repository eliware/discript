import createIdMethodsGroup1Part1 from "./members/id-methods.mjs";
import createVoiceGroup1Part2 from "./members/voice.mjs";
import createAddRoleMethodsGroup1Part3 from "./members/add-role-methods.mjs";
export default function createGuildMembersApi({
  guild,
  dryRun,
  mapCache,
  requireApproval,
  requirePermission,
  requireManageableRole,
  requireManageableMember,
}) {
  return {
    list: () =>
      mapCache(guild.members.cache, (member) => ({
        id: member.id,
        username: member.user?.username ?? null,
        displayName: member.displayName ?? null,
      })),
    get: (id) => {
      const member = guild.members.cache.get(String(id));
      if (!member)
        throw Object.assign(new Error(`Member not found: ${id}`), {
          code: "MEMBER_NOT_FOUND",
          exitCode: 1,
        });
      return {
        ...createIdMethodsGroup1Part1({ member, mapCache }),
        ...createVoiceGroup1Part2({
          member,
          requireManageableMember,
          guild,
          requirePermission,
          requireApproval,
          dryRun,
        }),
        ...createAddRoleMethodsGroup1Part3({
          requireManageableRole,
          guild,
          requirePermission,
          requireApproval,
          dryRun,
          member,
          requireManageableMember,
        }),
      };
    },
  };
}
