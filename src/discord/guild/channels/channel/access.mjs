import createPermissionOverwrites from "./permission-overwrites.mjs";
export default function createGetGroup3Part2({
  guild,
  normalizeChannel,
  requirePermission,
  requireApproval,
  channelUpdateOptions,
  dryRun,
  createListMethodsGroup1Part1,
  mapCache,
  normalizeWebhook,
  requireChannelPermission,
  createUpdateMethodsGroup1Part2,
  client,
  normalizeOverwrite,
  createListMethodsGroup2Part1,
  createDeleteGroup2Part2,
  normalizeMessage,
}) {
  return {
    get: (channelId) => {
      const channel = guild.channels.cache.get(String(channelId));
      if (!channel)
        throw Object.assign(new Error(`Channel not found: ${channelId}`), {
          code: "CHANNEL_NOT_FOUND",
          exitCode: 1,
        });
      return {
        ...normalizeChannel(channel),
        update: async (settings = {}, operationOptions = {}) => {
          if (
            !settings.name &&
            settings.topic === undefined &&
            settings.parent === undefined &&
            settings.category === undefined &&
            settings.position === undefined &&
            settings.uncategorized !== true
          )
            throw Object.assign(
              new Error(
                "Channel update requires name, topic, parent, category, position, or uncategorized.",
              ),
              { code: "CHANNEL_FIELDS_REQUIRED", exitCode: 2 },
            );
          requirePermission(guild, "ManageChannels");
          requireApproval("Updating a channel", operationOptions);
          const parent =
            settings.uncategorized === true ? null : (settings.parent ?? settings.category);
          const changes = channelUpdateOptions(settings, parent);
          if (dryRun || operationOptions.dryRun === true)
            return { dryRun: true, channelId: channel.id, ...changes, updated: true };
          if (!channel.edit)
            throw Object.assign(new Error("Channel editing is unavailable."), {
              code: "CHANNELS_UNSUPPORTED",
              exitCode: 1,
            });
          return {
            ...normalizeChannel(await channel.edit(changes, operationOptions.reason)),
            ...changes,
            updated: true,
          };
        },
        webhooks: {
          ...createListMethodsGroup1Part1({
            channel,
            mapCache,
            normalizeWebhook,
            requireChannelPermission,
            requireApproval,
            dryRun,
          }),
          ...createUpdateMethodsGroup1Part2({
            requireChannelPermission,
            channel,
            requireApproval,
            dryRun,
            client,
          }),
        },
        ...createPermissionOverwrites({
          mapCache,
          channel,
          normalizeOverwrite,
          requireChannelPermission,
          requireApproval,
          dryRun,
        }),
        threads: {
          ...createListMethodsGroup2Part1({
            mapCache,
            channel,
            requireChannelPermission,
            requireApproval,
            dryRun,
          }),
          ...createDeleteGroup2Part2({
            requireChannelPermission,
            channel,
            requireApproval,
            dryRun,
          }),
        },
        send: async (content, operationOptions = {}) => {
          requireChannelPermission(channel.id, "SendMessages");
          requireApproval("Sending a message", operationOptions);
          if (dryRun || operationOptions.dryRun === true)
            return { dryRun: true, channelId: channel.id, content };
          return normalizeMessage(await channel.send(String(content)));
        },
      };
    },
  };
}
