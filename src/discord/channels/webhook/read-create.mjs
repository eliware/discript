export default function createListMethodsGroup1Part1({
  channel,
  mapCache,
  normalizeWebhook,
  requireChannelPermission,
  requireApproval,
  dryRun,
}) {
  return {
    list: async () => {
      if (!channel.fetchWebhooks)
        throw Object.assign(new Error("Webhook listing is unavailable."), {
          code: "WEBHOOKS_UNSUPPORTED",
          exitCode: 1,
        });
      return mapCache(await channel.fetchWebhooks(), normalizeWebhook);
    },
    create: async (name, operationOptions = {}) => {
      if (!name)
        throw Object.assign(new Error("Webhook creation requires name."), {
          code: "NAME_REQUIRED",
          exitCode: 2,
        });
      requireChannelPermission(channel.id, "ManageWebhooks");
      requireApproval("Creating a webhook", operationOptions);
      if (dryRun || operationOptions.dryRun === true)
        return { dryRun: true, channelId: channel.id, name: String(name), created: true };
      if (!channel.createWebhook)
        throw Object.assign(new Error("Webhook creation is unavailable."), {
          code: "WEBHOOKS_UNSUPPORTED",
          exitCode: 1,
        });
      return {
        ...normalizeWebhook(
          await channel.createWebhook({
            name: String(name),
            reason: operationOptions.reason,
          }),
        ),
        created: true,
      };
    },
  };
}
