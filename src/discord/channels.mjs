import createPermissionOverwrites from "./channels/permission-overwrites.mjs";
import createListMethodsGroup2Part1 from "./channels/thread/read-update.mjs";
import createDeleteGroup2Part2 from "./channels/thread/delete.mjs";
import createListMethodsGroup1Part1 from "./channels/webhook/read-create.mjs";
import createUpdateMethodsGroup1Part2 from "./channels/webhook/update-delete.mjs";
export default function createChannelsApi({
  client,
  dryRun,
  mapCache,
  normalizeChannel,
  normalizeMessage,
  normalizeWebhook,
  normalizeOverwrite,
  requireApproval,
  requireChannelPermission,
}) {
  return {
    get: (id) => {
      const channel = client.channels.cache.get(String(id));
      if (!channel)
        throw Object.assign(new Error(`Channel not found: ${id}`), {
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
          requireChannelPermission(channel.id, "ManageChannels");
          requireApproval("Updating a channel", operationOptions);
          const parent =
            settings.uncategorized === true ? null : (settings.parent ?? settings.category);
          const changes = {
            ...(settings.name ? { name: String(settings.name) } : {}),
            ...(settings.topic !== undefined
              ? { topic: settings.topic === null ? null : String(settings.topic) }
              : {}),
            ...(parent !== undefined || settings.uncategorized === true
              ? { parent: parent || null }
              : {}),
            ...(settings.position !== undefined ? { position: Number(settings.position) } : {}),
          };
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
        delete: async (operationOptions = {}) => {
          requireChannelPermission(channel.id, "ManageChannels");
          requireApproval("Deleting a channel", operationOptions);
          if (dryRun || operationOptions.dryRun === true)
            return { dryRun: true, channelId: channel.id, deleted: true };
          await channel.delete();
          return { id: channel.id, deleted: true };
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
