import createChannelUpdate from "./update.mjs";
import createPermissionOverwrites from "../../../channels/permission-overwrites.mjs";
export default function createGetGroup3Part2({
  guild,
  normalizeChannel,
  requirePermission,
  requireApproval,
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
        update: createChannelUpdate({
          channel,
          normalizeChannel,
          requireApproval,
          dryRun,
          checkPermission: () => requirePermission(guild, "ManageChannels"),
        }),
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
