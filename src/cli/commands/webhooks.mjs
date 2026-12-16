import required from "./validation.mjs";
export default function createWebhooksHandler({ command, options, api }) {
  if (command[0] !== "webhooks" || !["list", "create", "update", "delete"].includes(command[1]))
    return { handled: false };
  const op = command[1],
    w = api.channels.get(
      required(options, "channel", `webhooks ${op} requires --channel <id>.`, "CHANNEL_REQUIRED"),
    ).webhooks;
  if (op === "list") return { handled: true, value: w.list() };
  if (op === "create")
    return {
      handled: true,
      value: w.create(
        required(options, "name", "webhooks create requires --name <name>.", "NAME_REQUIRED"),
        { reason: options.reason },
      ),
    };
  const id = required(
    options,
    "webhook",
    `webhooks ${op} requires --webhook <id>.`,
    "WEBHOOK_REQUIRED",
  );
  if (op === "update")
    return {
      handled: true,
      value: w.update(
        id,
        {
          name: required(
            options,
            "name",
            "webhooks update requires --name <name>.",
            "NAME_REQUIRED",
          ),
        },
        { reason: options.reason },
      ),
    };
  return { handled: true, value: w.delete(id, { reason: options.reason }) };
}
