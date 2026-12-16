export default function createListMethodsGroup3Part1({
  guild,
  normalizeChannel,
  normalizeChannelType,
  requirePermission,
  requireApproval,
  dryRun,
  previewChannelOptions,
  channelCreateOptions,
}) {
  return {
    list: () => guild.channels.cache.map(normalizeChannel),
    create: async (name, operationOptions = {}) => {
      const type = normalizeChannelType(operationOptions.type);
      const parent =
        operationOptions.parent !== undefined ? operationOptions.parent : operationOptions.category;
      requirePermission(guild, "ManageChannels");
      requireApproval("Creating a channel", operationOptions);
      if (dryRun || operationOptions.dryRun === true)
        return {
          dryRun: true,
          guildId: guild.id,
          name,
          type,
          ...previewChannelOptions(parent, operationOptions),
        };
      return normalizeChannel(
        await guild.channels.create({
          name: String(name),
          type,
          ...channelCreateOptions(parent, operationOptions),
        }),
      );
    },
  };
}
