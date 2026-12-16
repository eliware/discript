# Invites and events

Invite workflows can list and create invites when the bot has permission. Deleting or revoking an invite is a mutation and must be explicitly approved. Keep invite codes private and prevent printing them in broad logs.

Event handlers subscribe to gateway events such as messages, member changes, channel changes, and reactions. A handler may run asynchronous work, but it must be bounded, process errors, and prevent recursively triggering an unplanned event storm.

For long-lived listeners, use daemon mode and make shutdown explicit. One-shot commands must complete after their work and remove listeners. See [events and handlers](../language/events-and-handlers.md) and [daemon operations](../user-guide/events-and-daemons.md).
