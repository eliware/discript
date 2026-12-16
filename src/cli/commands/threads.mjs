import required from "./validation.mjs";
export default function createThreadsHandler({ command, options, api }) {
  if (
    command[0] !== "threads" ||
    !["list", "create", "update", "delete", "archive"].includes(command[1])
  )
    return { handled: false };
  const op = command[1],
    c = api.channels.get(
      required(options, "channel", `threads ${op} requires --channel <id>.`, "CHANNEL_REQUIRED"),
    );
  if (op === "list") return { handled: true, value: c.threads.list() };
  if (op === "create")
    return {
      handled: true,
      value: c.threads.create(
        required(options, "name", "threads create requires --name <name>.", "NAME_REQUIRED"),
      ),
    };
  const thread = required(
    options,
    "thread",
    `threads ${op} requires --thread <id>.`,
    "THREAD_REQUIRED",
  );
  if (op === "update")
    return {
      handled: true,
      value: c.threads.update(thread, {
        name: required(options, "name", "threads update requires --name <name>.", "NAME_REQUIRED"),
      }),
    };
  if (op === "delete") return { handled: true, value: c.threads.delete(thread) };
  return { handled: true, value: c.threads.archive(thread) };
}
