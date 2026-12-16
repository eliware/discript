# Architecture

The execution path is:

`bin/discript.mjs` → CLI/input selection → parser or direct-command handler → runtime/API adapters → Discord.js → converted output.

The parser must know language structure, not Discord behavior. CLI handlers must check command shape, not duplicate Discord.js implementation. Discord adapters own API calls, safety options, and conversion. Runtime owns connection and shutdown. This separation keeps direct commands and `.ds` scripts on the same Discord operations.
