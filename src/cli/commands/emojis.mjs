import required from "./validation.mjs";
export default function createEmojisHandler({ command, options, api }) {
  if (
    command[0] !== "emojis" ||
    !["list", "get", "create", "update", "delete"].includes(command[1])
  )
    return { handled: false };
  const op = command[1],
    e = api.guilds.get(
      required(options, "guild", `emojis ${op} requires --guild <id>.`, "GUILD_REQUIRED"),
    ).emojis;
  if (op === "list") return { handled: true, value: e.list() };
  if (op === "create")
    return {
      handled: true,
      value: e.create({
        name: required(
          options,
          "name",
          "emojis create requires --name and --file.",
          "EMOJI_FIELDS_REQUIRED",
        ),
        attachment: required(
          options,
          "file",
          "emojis create requires --name and --file.",
          "EMOJI_FIELDS_REQUIRED",
        ),
      }),
    };
  const id = required(options, "emoji", `emojis ${op} requires --emoji <id>.`, "EMOJI_REQUIRED");
  if (op === "get") return { handled: true, value: e.get(id) };
  if (op === "delete") return { handled: true, value: e.delete(id) };
  return {
    handled: true,
    value: e.update(id, {
      name: required(options, "name", "emojis update requires --name <name>.", "NAME_REQUIRED"),
    }),
  };
}
