# Authentication

Discript authenticates as a Discord bot using `DISCORD_TOKEN`. Keep the token in the user's private environment file or an approved secret manager. do not put it in a script, example, command line, commit, or JSON error response.

Gateway intents are configured through environment options so deployments can request the same permissions in direct, daemon, and MCP modes. Discord may require privileged intents to be on in the Developer Portal as also as requested by the process. Request only what the workflow requires.

Authentication failures are startup failures: the command must return a non-zero status and release all resources. See [configuration](../getting-started/configuration.md), [protection](../operations/security.md), and [the adapter guide](../developers/discord-adapter.md).
