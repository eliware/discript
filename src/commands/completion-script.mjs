import { COMMANDS } from "./values.mjs";

export default function completionScript(shell = "bash") {
  const commands = COMMANDS.map((command) => command.replace(" ", "\\ ")).join(" ");
  if (shell === "bash")
    return `_discript_complete() { COMPREPLY=( $(compgen -W "${commands}" -- "${"${COMP_WORDS[COMP_CWORD]}"}") ); }; complete -F _discript_complete discript`;
  if (shell === "zsh") return `#compdef discript\n_arguments '1:command:(${COMMANDS.join(" ")})'`;
  if (shell === "fish")
    return COMMANDS.map((command) => `complete -c discript -f -a '${command}'`).join("\n");
  throw Object.assign(new Error(`Unsupported shell: ${shell}`), {
    code: "UNSUPPORTED_SHELL",
    exitCode: 2,
  });
}
