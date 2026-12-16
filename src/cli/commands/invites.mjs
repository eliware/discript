import required from "./validation.mjs";
export default function createInvitesHandler({ command, options, api }) {
  if (command[0] !== "invites" || !["list", "create", "delete"].includes(command[1]))
    return { handled: false };
  const op = command[1];
  if (op === "delete")
    return {
      handled: true,
      value: api.guilds
        .get(options.guild ?? "")
        .invites.delete(
          required(
            options,
            "invite",
            "invites delete requires --invite <code>.",
            "INVITE_REQUIRED",
          ),
        ),
    };
  const g = api.guilds.get(
    required(options, "guild", `invites ${op} requires --guild <id>.`, "GUILD_REQUIRED"),
  ).invites;
  if (op === "list") return { handled: true, value: g.list() };
  return {
    handled: true,
    value: g.create(
      required(options, "channel", "invites create requires --channel <id>.", "CHANNEL_REQUIRED"),
      {
        maxAge: options.duration ? Number(options.duration) : 0,
        maxUses: options.messages ? Number(options.messages) : 0,
      },
    ),
  };
}
