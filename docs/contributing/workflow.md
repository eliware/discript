# Contribution workflow

Start by inspecting the working tree and the related architecture or specification pages. Make the smallest coherent change, keep implementation and tests together, and update examples and docs when user-shown behavior changes.

Run focused tests first, then the broader checks applicable to the change:

```bash
npm test
npm run test:gaps
npm run docs:check
git diff --check
```

Use small commits with imperative messages at stable checkpoints. Before publishing, examine the diff for secrets and local .env files. Update release notes when behavior or packaging changes. Follow the [release checklist](release-checklist.md). Push only after the local checks pass.

For Discord mutations, check with dry-run first and use explicit approval for destructive operations. For daemon or MCP changes, also test startup, shutdown, reconnect, and transport-specific behavior.
