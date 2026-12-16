# Permissions and overwrites

Permissions depend on guild roles, channel overwrites, member identity, and Discord's hierarchy rules. Provisioning must create roles before applying role overwrites, then check the active result from the target channel.

Overwrites are channel-scoped and must be expressed by stable role or member IDs. Be explicit about allow and deny sets. An omitted field is not the same as an intentional deny. Changes can lock users out, so preview them and require approval for broad or destructive permission changes.

See [permission concepts](permissions.md), [roles](roles.md), and the [examples index](../../examples/README.md).
