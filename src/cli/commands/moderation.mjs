import required from "./validation.mjs";
export default function createModerationHandler({ command, options, api }) {
  if (command[0] !== "moderation" || !["ban", "kick", "timeout"].includes(command[1]))
    return { handled: false };
  const op = command[1],
    m = api.guilds
      .get(required(options, "guild", `moderation ${op} requires --guild <id>.`, "GUILD_REQUIRED"))
      .members.get(
        required(options, "user", `moderation ${op} requires --user <id>.`, "USER_REQUIRED"),
      );
  if (op === "timeout")
    return {
      handled: true,
      value: m.timeout(
        required(
          options,
          "duration",
          "moderation timeout requires --duration <milliseconds>.",
          "DURATION_REQUIRED",
        ),
        options.reason,
      ),
    };
  return { handled: true, value: m[op](options.reason) };
}
