# Discord adapter

The Discord adapter is the boundary between Discript operations and `discord.js`. Keep Discord-specific fetch, conversion, mutation, and error translation in the adapter without copying SDK calls through the parser or evaluator.

The adapter must expose stable resource operations for guilds, channels, roles, members, messages, threads, webhooks, emojis, stickers, invites, and voice-related objects. Convert results into JSON-safe values and preserve Discord IDs as strings. Destructive operations must receive explicit approval. Dry-run must describe the intended request without sending it.

Inject the adapter in unit tests. Live checks must be explicit, use `TEST_GUILD`, and check cleanup. Changes to gateway intents, rate-limit processing, pagination, permissions, or channel ordering require focused tests and documentation updates.
