# [![eliware.org](https://eliware.org/logos/brand.png)](https://discord.gg/M6aTR9eTwN)

## @eliware/discript [![License](https://img.shields.io/github/license/eliware/discript)](https://github.com/eliware/discript/blob/main/LICENSE) [![CI](https://github.com/eliware/discript/actions/workflows/ci.yaml/badge.svg)](https://github.com/eliware/discript/actions/workflows/ci.yaml)

Scripting language and CLI for controlled Discord automation with structured results and explicit side-effect controls.

## Table of Contents

- [Features](#features)
- [Requirements](#requirements)
- [Setup](#setup)
- [Usage](#usage)
- [Development](#development)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Security](#security)
- [Configuration](#configuration)
- [Commands](#commands)
- [Exit codes](#exit-codes)
- [Support](#support)
- [Links](#links)
- [License](#license)

## Features

Run direct Discord commands or execute scripts from files, stdin, or inline source.
Use the local daemon for repeated commands.
Use MCP to expose or access tools through supported transports.

## Requirements

Use Node.js 26 or later and npm 12 or later.
Set a Discord bot token for operations that access Discord.

## Setup

Run `npm ci` from the repository root.
Copy `.env.example` to `.env`.
Set `DISCORD_TOKEN` in your private environment.

## Usage

Run `npm start -- commands list --json` to list commands.
Run `npm start -- -e "print(1 + 2)"` to run a script.
Read the [documentation index](docs/README.md) for guides and examples.
Read the [release notes](RELEASE_NOTES.md) for version history.

## Development

Read [AGENTS.md](AGENTS.md) and the [specifications index](specs/README.md).
Read the [behavior requirements](docs/requirements/README.md) for language and CLI contracts.

## Testing

Run `npm test` for repository validation.
Run `npm run docs:check` to check links and examples.

## Troubleshooting

Run `npm start -- --help` for CLI options.
Read the [troubleshooting guide](docs/getting-started/troubleshooting.md) for runtime errors.

## Security

Keep tokens and private data out of Git.
Use `--dry-run` to preview supported mutations.
Use `--yes` only with explicit approval.

## Configuration

Set environment variables in the shell or in a private `.env` file.
Read the [configuration guide](docs/getting-started/configuration.md) for settings.

## Commands

Run `discript --help` after installation.
Run `discript commands list --json` for the command catalog.
Read the [CLI reference](docs/cli/README.md) for options.

## Exit codes

Read the [exit status reference](docs/cli/exit-statuses.md) for code meanings.

## Support

For help, questions, or to chat with the author and community, visit:

[![Discord](https://eliware.org/logos/discord_96.png)](https://discord.gg/M6aTR9eTwN)[![eliware.org](https://eliware.org/logos/eliware_96.png)](https://discord.gg/M6aTR9eTwN)

**[eliware.org on Discord](https://discord.gg/M6aTR9eTwN)**

## Links

- [Home Page](https://eliware.org)
- [GitHub Org](https://github.com/eliware)
- [GitHub Repo](https://github.com/eliware/discript)
- [Bug Reports](https://github.com/eliware/discript/issues)
- [Discord](https://discord.gg/M6aTR9eTwN)

## License

[MIT © Eliware](LICENSE)
