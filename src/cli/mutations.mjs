import validateMutation from "./mutations/validate.mjs";
export default function previewMutation(command, options) {
  validateMutation(command, options);
  const action = `${command[0]}.${command[1] ?? "run"}`;
  return {
    dryRun: true,
    action,
    command,
    parameters: Object.fromEntries(
      Object.entries(options).filter(
        ([key]) => !["json", "pretty", "dry_run", "yes"].includes(key),
      ),
    ),
  };
}
