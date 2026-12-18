# Roles

Role workflows can list, create, update, reorder, and delete roles subject to Discord hierarchy and permission rules. A bot cannot manage roles above its highest role. Use stable role IDs after lookup without relying on role names alone.

Use `discript roles get --guild <guild-id> --role <role-id>` to read a role. The command does not update the role.
Use `roles update` with `--name` and `--yes` to rename a role.

Provisioning must create roles before channel overwrites, then check both role order and active channel permissions. Deleting a role is destructive and requires explicit approval. Dry-run must show the role and dependent permission changes that can be affected.

See [permissions and overwrites](permissions-and-overwrites.md), [CRUD coverage](crud-matrix.md), and the [examples index](../../examples/README.md).
