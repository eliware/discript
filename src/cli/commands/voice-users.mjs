import required from "./validation.mjs";
export default function createVoiceUsersHandler({ command, options, api }) {
  if (
    command[0] !== "voice-users" ||
    !["status", "mute", "unmute", "deafen", "undeafen", "disconnect", "move"].includes(command[1])
  )
    return { handled: false };
  const op = command[1],
    v = api.guilds
      .get(required(options, "guild", `voice-users ${op} requires --guild <id>.`, "GUILD_REQUIRED"))
      .members.get(
        required(options, "user", `voice-users ${op} requires --user <id>.`, "USER_REQUIRED"),
      ).voice;
  if (op === "status") return { handled: true, value: v.status() };
  if (op === "move")
    return {
      handled: true,
      value: v.move(
        required(
          options,
          "channel",
          "voice-users move requires --channel <id>.",
          "CHANNEL_REQUIRED",
        ),
        { reason: options.reason },
      ),
    };
  if (op === "mute" || op === "unmute")
    return { handled: true, value: v.mute(op === "mute", { reason: options.reason }) };
  if (op === "deafen" || op === "undeafen")
    return { handled: true, value: v.deafen(op === "deafen", { reason: options.reason }) };
  return { handled: true, value: v.disconnect({ reason: options.reason }) };
}
