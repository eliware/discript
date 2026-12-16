export default function cliError(message, code = "DISCRIPT_ERROR", exitCode = 1) {
  return Object.assign(new Error(message), { code, exitCode });
}
