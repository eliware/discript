import required from "./validation.mjs";
export default function createChannelsHandler({ command, options, api }) {
  if (
    command[0] !== "channels" ||
    !["list", "get", "update", "create", "delete"].includes(command[1])
  )
    return { handled: false };
  const op = command[1];
  if (op === "list" || op === "create") {
    const g = required(options, "guild", `channels ${op} requires --guild <id>.`, "GUILD_REQUIRED");
    if (op === "list") return { handled: true, value: api.guilds.get(g).channels.list() };
    return {
      handled: true,
      value: api.guilds
        .get(g)
        .channels.create(
          required(options, "name", "channels create requires --name <name>.", "NAME_REQUIRED"),
          {
            type: options.type,
            parent: options.parent ?? options.category,
            position: options.position,
            dryRun: options.dry_run,
            force: options.yes,
          },
        ),
    };
  }
  const id = required(
    options,
    "channel",
    `channels ${op} requires --channel <id>.`,
    "CHANNEL_REQUIRED",
  );
  const c = api.channels.get(id);
  if (op === "get")
    return {
      handled: true,
      value: {
        id: c.id,
        name: c.name,
        type: c.type,
        parentId: c.parentId,
        position: c.position,
        ...(c.topic !== undefined ? { topic: c.topic } : {}),
      },
    };
  if (op === "delete") return { handled: true, value: c.delete() };
  if (
    !options.name &&
    options.topic === undefined &&
    options.parent === undefined &&
    options.category === undefined &&
    options.position === undefined &&
    !options.uncategorized
  )
    throw Object.assign(
      new Error(
        "channels update requires --name, --topic, --parent, --category, --position, or --uncategorized.",
      ),
      { code: "CHANNEL_FIELDS_REQUIRED", exitCode: 2 },
    );
  return {
    handled: true,
    value: c.update(
      {
        name: options.name,
        topic: options.topic,
        parent: options.parent ?? options.category,
        position: options.position,
        uncategorized: options.uncategorized,
      },
      { force: options.yes, dryRun: options.dry_run },
    ),
  };
}
