# Discord Function Surface

Discript must give a standard library covering the major Discord resources and operations needed for automation.

Use these resource areas from `/opt/discommand`, such as guilds, channels, threads, messages, members, roles, moderation, invites, emojis, stickers, scheduled events, voice operations, permissions, and bot identity.

Discommand is a reference for function coverage and behavior. Discript must not depend on or require its MCP server.

One-shot operations use the lightest available transport. Supported reads and mutations use Discord `REST`. Event listeners, cache-dependent workflows, and Gateway-only voice operations use the Gateway runtime. The continuous broker is an optional local process boundary, not an MCP server and not a replacement for the Discord API.

Functions must classify operations as read-only, mutating, or destructive. Mutations must support preview-only execution, and destructive operations must require explicit force approval from both the CLI and scripting language.

Channel provisioning must support text, voice, and category channel creation. Parent assignment. Moving channels between categories. Removing a channel from its category. And explicit channel location/sort-order changes. These operations must be available through the scripting API and equivalent CLI options, with dry-run and approval behavior preserved.

## CRUD matrix

| Object                             | Create | Read | Update | Delete | Current implementation                                                              |
| ---------------------------------- | ------ | ---- | ------ | ------ | ----------------------------------------------------------------------------------- |
| Guild                              | N/A    | Yes  | N/A    | N/A    | Guild lifecycle is managed outside the bot API.                                     |
| Bot identity                       | N/A    | Yes  | N/A    | N/A    | `bot.get()`.                                                                        |
| Text, voice, and category channels | Yes    | Yes  | Yes    | Yes    | Type, parent/category, uncategorized, channel order, name, and topic are supported. |
| Messages                           | Yes    | Yes  | Yes    | Yes    | Send, list, get, edit, delete, react, pin, unpin, and bulk-delete.                  |
| Members                            | N/A    | Yes  | Yes*   | Yes*   | Role and voice updates. Kick/ban describe deletion.                                 |
| Roles                              | Yes    | Yes  | Yes    | Yes    | Guarded by permissions and role hierarchy.                                          |
| Permission overwrites              | N/A    | Yes  | Yes    | Yes    | Set and delete overwrite state.                                                     |
| Threads                            | Yes    | Yes  | Yes    | Yes    | Create, list, update, archive, and delete.                                          |
| Webhooks                           | Yes    | Yes  | Yes    | Yes    | Create, list, update, and delete.                                                   |
| Invites                            | Yes    | Yes  | N/A    | Yes    | Discord does not support changes to existing invite codes.                          |
| Emojis                             | Yes    | Yes  | Yes    | Yes    | Guild emoji lifecycle.                                                              |
| Stickers                           | Yes    | Yes  | Yes    | Yes    | Guild sticker lifecycle.                                                            |
| Scheduled events                   | Yes    | Yes  | Yes    | Yes    | Full lifecycle.                                                                     |
| Voice connection/state             | N/A    | Yes  | Yes    | N/A    | Status, join, exit, mute, deafen, move, and disconnect.                             |

`*` Member update/delete are Discord actions without literal member-record CRUD: role/voice/moderation updates and kick/ban are the supported equivalents.
