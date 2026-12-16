export default function createPermissionOverwrites({
  mapCache,
  channel,
  normalizeOverwrite,
  requireChannelPermission,
  requireApproval,
  dryRun,
}) {
  return {
    permissions: {
      list: () => mapCache(channel.permissionOverwrites?.cache, normalizeOverwrite),
      set: async (targetId, settings = {}, operationOptions = {}) => {
        if (!targetId)
          throw Object.assign(new Error("Permission overwrite requires targetId."), {
            code: "TARGET_REQUIRED",
            exitCode: 2,
          });
        if (!Array.isArray(settings.allow) && !Array.isArray(settings.deny))
          throw Object.assign(new Error("Permission overwrite requires allow or deny arrays."), {
            code: "PERMISSIONS_REQUIRED",
            exitCode: 2,
          });
        requireChannelPermission(channel.id, "ManageChannels");
        requireApproval("Setting channel permissions", operationOptions);
        const changes = {
          ...(Array.isArray(settings.allow) ? { allow: settings.allow } : {}),
          ...(Array.isArray(settings.deny) ? { deny: settings.deny } : {}),
        };
        if (dryRun || operationOptions.dryRun === true)
          return {
            dryRun: true,
            channelId: channel.id,
            targetId: String(targetId),
            ...changes,
            updated: true,
          };
        if (!channel.permissionOverwrites?.edit)
          throw Object.assign(new Error("Channel permission editing is unavailable."), {
            code: "PERMISSIONS_UNSUPPORTED",
            exitCode: 1,
          });
        const overwrite = await channel.permissionOverwrites.edit(String(targetId), changes, {
          reason: operationOptions.reason,
        });
        return { channelId: channel.id, ...normalizeOverwrite(overwrite), updated: true };
      },
      delete: async (targetId, operationOptions = {}) => {
        if (!targetId)
          throw Object.assign(new Error("Permission overwrite requires targetId."), {
            code: "TARGET_REQUIRED",
            exitCode: 2,
          });
        requireChannelPermission(channel.id, "ManageChannels");
        requireApproval("Deleting channel permissions", operationOptions);
        if (dryRun || operationOptions.dryRun === true)
          return {
            dryRun: true,
            channelId: channel.id,
            targetId: String(targetId),
            deleted: true,
          };
        if (!channel.permissionOverwrites?.delete)
          throw Object.assign(new Error("Channel permission deletion is unavailable."), {
            code: "PERMISSIONS_UNSUPPORTED",
            exitCode: 1,
          });
        await channel.permissionOverwrites.delete(String(targetId), operationOptions.reason);
        return { channelId: channel.id, targetId: String(targetId), deleted: true };
      },
    },
  };
}
