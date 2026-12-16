# Test guild

`TEST_GUILD` identifies the disposable Discord guild used for opt-in live testing. It is deliberately separate from the usual example environment. Configure it only in a private local environment and do not commit its value or a bot token.

Begin live tests with inventory and read-only checks. For mutations, use dry-run first, scope names and IDs narrowly, and require `--yes`/`-y` or the equivalent script-level approval for destructive work. Clean up resources created by a test and keep the guild in the documented baseline state.

Default unit and documentation checks must not contact Discord or read a home .env file. Use injected adapters for deterministic tests. For live Gateway or daemon diagnostics, record the transport, intents, process lifecycle, and exit status. A complete API response alone does not show that shutdown succeeded.
