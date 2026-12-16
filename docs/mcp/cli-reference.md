# MCP CLI reference

## Start a server

Run a local stdio server for a harness:

```sh
discript mcp --stdio
```

Run the configured HTTP or HTTPS daemon profile:

```sh
discript daemon start
```

The server exposes one compact tool, `run_discript`, plus instructions, help resources, command/example catalogs, language and safety resources, and workflow prompts.

## Inspect a remote server

```sh
discript mcp-client inspect --json
discript mcp-client list-tools --json
discript mcp-client list-resources --json
discript mcp-client list-prompts --json
```

The client profile comes from `~/.discript.env` or the process environment. Use `discript config --json` to inspect active options with secrets redacted.

## Execute remotely

Run a direct command:

```sh
discript mcp-client run guilds list --json
```

Pipe a script without creating a file:

```sh
printf 'guilds = guilds list\nprint(guilds)\n' | discript mcp-client run --json
```

Preview mutations with `--dry-run`. Authorize destructive operations only with `-y`/`--yes`. Remote results preserve `ok`, `requestId`, `exitCode`, warnings, diagnostics, and structured error codes.

Direct commands also accept their usual options. For example, use `discript mcp-client run messages send --channel <id> --content <text> --dry-run`.
Programmatic callers can supply these values in the `commandOptions` object. Set approval and preview flags through `force` and `dryRun` on the tool request.

Execution discovery checks all tool pages for `run_discript`. It does not require the server to expose resources or prompts.

## Function calls

Use `call`, `read-resource`, and `get-prompt` for lower-level MCP access:

```sh
discript mcp-client call --tool run_discript --arguments '{"command":["guilds","list"]}' --json
discript mcp-client read-resource --uri discript://help --json
discript mcp-client get-prompt --name safe-mutation --arguments '{"request":"create a channel"}' --json
```

Source scripts can opt into the supported `REST` facade with `--rest` (or `rest: true` when invoked through MCP). In that mode, `REST` operations are available under `discord.rest`. The existing `discord.*` facade remains Gateway-backed. This is useful for bounded reads and mutations that do not require Gateway state.
