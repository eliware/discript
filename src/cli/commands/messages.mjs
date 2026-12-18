import required from "./validation.mjs";
export default function createMessagesHandler({ command, options, api }) {
  if (
    command[0] !== "messages" ||
    !["send", "list", "get", "edit", "delete", "react", "pin", "unpin", "bulk-delete"].includes(
      command[1],
    )
  )
    return { handled: false };
  const op = command[1],
    c = required(options, "channel", `messages ${op} requires --channel <id>.`, "CHANNEL_REQUIRED");
  if (op === "send")
    return {
      handled: true,
      value: api.channels
        .get(c)
        .send(
          required(
            options,
            "content",
            "messages send requires --content <text>.",
            "CONTENT_REQUIRED",
          ),
        ),
    };
  if (op === "list")
    return { handled: true, value: api.messages.list(c, { limit: options.limit }) };
  if (op === "bulk-delete")
    return {
      handled: true,
      value: api.messages.bulkDelete(
        c,
        required(
          options,
          "messages",
          "messages bulk-delete requires --messages <id,id,...>.",
          "MESSAGES_REQUIRED",
        ),
      ),
    };
  const m = required(
    options,
    "message",
    `messages ${op} requires --message <id>.`,
    "MESSAGE_REQUIRED",
  );
  if (op === "get") return { handled: true, value: api.messages.get(c, m) };
  if (op === "edit")
    return {
      handled: true,
      value: api.messages.edit(
        c,
        m,
        required(
          options,
          "content",
          "messages edit requires --content <text>.",
          "CONTENT_REQUIRED",
        ),
      ),
    };
  if (op === "delete") return { handled: true, value: api.messages.delete(c, m) };
  if (op === "react")
    return {
      handled: true,
      value: api.messages.react(
        c,
        m,
        required(options, "emoji", "messages react requires --emoji <emoji>.", "EMOJI_REQUIRED"),
      ),
    };
  return { handled: true, value: api.messages[op](c, m) };
}
