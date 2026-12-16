import required from "./validation.mjs";
export default function createStickersHandler({ command, options, api }) {
  if (
    command[0] !== "stickers" ||
    !["list", "get", "create", "update", "delete"].includes(command[1])
  )
    return { handled: false };
  const op = command[1],
    s = api.guilds.get(
      required(options, "guild", `stickers ${op} requires --guild <id>.`, "GUILD_REQUIRED"),
    ).stickers;
  if (op === "list") return { handled: true, value: s.list() };
  if (op === "create")
    return {
      handled: true,
      value: s.create({
        name: required(
          options,
          "name",
          "stickers create requires --name, --file, and --tags.",
          "STICKER_FIELDS_REQUIRED",
        ),
        file: required(
          options,
          "file",
          "stickers create requires --name, --file, and --tags.",
          "STICKER_FIELDS_REQUIRED",
        ),
        tags: required(
          options,
          "tags",
          "stickers create requires --name, --file, and --tags.",
          "STICKER_FIELDS_REQUIRED",
        ),
        description: options.description,
      }),
    };
  const id = required(
    options,
    "sticker",
    `stickers ${op} requires --sticker <id>.`,
    "STICKER_REQUIRED",
  );
  if (op === "get") return { handled: true, value: s.get(id) };
  if (op === "delete") return { handled: true, value: s.delete(id) };
  if (!options.name && !options.description && !options.tags)
    throw Object.assign(new Error("stickers update requires --name, --description, or --tags."), {
      code: "STICKER_FIELDS_REQUIRED",
      exitCode: 2,
    });
  return {
    handled: true,
    value: s.update(id, {
      name: options.name,
      description: options.description,
      tags: options.tags,
    }),
  };
}
