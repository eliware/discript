# Channels

Channel workflows can list, create, update, reorder, move, uncategorize, and delete channels when the bot has permission. Text, announcement, forum, stage, and voice channels share a resource model. Their supported fields can change by channel type.

Provisioning scripts must create categories first, create children with a `parent` or category ID, then apply names, topics, positions, and permission overwrites. A channel can be moved by updating its parent. Set the parent to null makes it uncategorized. Use dry-run for a preview and explicit approval for deletion.

See the [examples index](../../examples/README.md), especially the safe [channel workflow](../../examples/safe-channel-workflow.ds).
