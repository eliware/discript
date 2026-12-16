import restMutation from "../rest-mutation.mjs";

export default async function executeRestOperation(command, options, rest) {
  const key = command.join(" ");
  const operation = restMutation(key, options);
  if (!operation) return undefined;
  if (options.dry_run === true)
    return {
      dryRun: true,
      method: operation.method,
      route: operation.route,
      ...(operation.body ? { body: operation.body } : {}),
    };
  if (operation.destructive && options.yes !== true)
    throw Object.assign(new Error(`${key} requires --yes or -y.`), {
      code: "APPROVAL_REQUIRED",
      exitCode: 2,
    });
  return rest.request(operation.route, {
    method: operation.method,
    ...(operation.body ? { body: operation.body } : {}),
  });
}
