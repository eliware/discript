# Guilds

Guild commands read the current server identity, options, channels, roles, members, and other resources shown to the bot. A bot can update supported guild options and run scoped provisioning, but guild deletion is not exposed because it is an owner-level permanent action.

Use a stable guild ID in automation. Names can change and are not unique. To keep provisioning idempotent, find resources by a deterministic name or marker before creating them.

The recommended safe workflow is inventory, dry-run, approved mutation, verification, and cleanup. See [resource aliases](../cli/resource-aliases.md), [CRUD coverage](crud-matrix.md), and the [test-guild guide](../developers/test-guild.md).
