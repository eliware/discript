# Messages and threads

Message workflows can list or fetch messages, send content, edit messages, delete messages, and work with `thread` resources where Discord permissions allow. Use IDs for repeatable automation and keep message content explicit in scripts or templates.

Message deletion is destructive and requires preview and approval. Limit bulk cleanup to the intended messages. Use pagination, respect rate limits, and support resumption. Use daemon mode or an event or timer declaration to keep a message listener active.

Use `messages bulk-delete` with `--channel` and a comma-separated `--messages` list. The command does not require `--message`.
Add `--dry-run --validate` to check required inputs before approving deletion with `--yes`.

Examples are indexed in the [examples guide](../../examples/README.md). Event-driven work is demonstrated by [event monitoring](../../examples/event-monitor.ds).
