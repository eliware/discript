import { ALIASES } from "./commands/values.mjs";

export default function normalizeCommand(command = []) {
  return command.map((part, index) => (index === 0 ? (ALIASES.get(part) ?? part) : part));
}

export { default as commandCatalog } from "./commands/command-catalog.mjs";
export { default as suggestCommands } from "./commands/suggest-commands.mjs";
export { default as completionScript } from "./commands/completion-script.mjs";
export { COMMANDS } from "./commands/values.mjs";
