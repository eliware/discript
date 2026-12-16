export default function createIdMethodsGroup1Part1({ member, mapCache }) {
  return {
    id: member.id,
    username: member.user?.username ?? null,
    displayName: member.displayName ?? null,
    roles: mapCache(member.roles?.cache, (role) => ({ id: role.id, name: role.name })),
  };
}
