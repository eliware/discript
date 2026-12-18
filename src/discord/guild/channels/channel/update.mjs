export default function createChannelUpdate({
  channel,
  normalizeChannel,
  requireApproval,
  dryRun,
  checkPermission,
}) {
  return async (settings = {}, operationOptions = {}) => {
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
        {
          code: "CHANNEL_FIELDS_REQUIRED",
          exitCode: 2,
        },
      );
    checkPermission();
    requireApproval("Updating a channel", operationOptions);
    const parent = settings.uncategorized === true ? null : (settings.parent ?? settings.category);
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
  };
}

function channelUpdateOptions(settings, parent) {
  const changes = {};
  if (settings.name) changes.name = String(settings.name);
  if (settings.topic !== undefined)
    changes.topic = settings.topic === null ? null : String(settings.topic);
  if (parent !== undefined || settings.uncategorized === true) changes.parent = parent || null;
  if (settings.position !== undefined) changes.position = Number(settings.position);
  return changes;
}
