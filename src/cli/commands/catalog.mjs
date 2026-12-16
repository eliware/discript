import commandCatalog from "../../commands/command-catalog.mjs";
import completionScript from "../../commands/completion-script.mjs";
import normalizeCommand from "../../commands.mjs";
import suggestCommands from "../../commands/suggest-commands.mjs";
export { commandCatalog, completionScript, normalizeCommand, suggestCommands };
export default function createCatalogHandler(command) {
  if (command.join(" ") === "commands list") return { handled: true, value: commandCatalog() };
  if (command[0] === "completion")
    return { handled: true, value: completionScript(command[1] ?? "bash") };
  return { handled: false };
}
