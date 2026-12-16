# Permissions

The bot requires `ViewChannel` and the related read intents for inspection. Mutations require Discord permissions such as `ManageChannels`, `ManageRoles`, `ManageMessages`, `ManageWebhooks`, `ManageGuild`, or moderation permissions depending on the operation.

Discript’s `permissions` API manages channel permission overwrites. read role and user IDs as hidden strings. Discord’s `@everyone` overwrite is represented by the guild ID. Check active permissions in Discord when diagnosing a failed mutation. A complete API request does not guarantee the bot can run a later dependent operation.
