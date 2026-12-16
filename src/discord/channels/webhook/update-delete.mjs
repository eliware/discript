export default function createUpdateMethodsGroup1Part2({
  requireChannelPermission,
  channel,
  requireApproval,
  dryRun,
  client,
}) {
  return {
    update: async (webhookId, settings = {}, operationOptions = {}) => {
      if (!settings.name)
        throw Object.assign(new Error("Webhook update requires name."), {
          code: "NAME_REQUIRED",
          exitCode: 2,
        });
      requireChannelPermission(channel.id, "ManageWebhooks");
      requireApproval("Updating a webhook", operationOptions);
      if (dryRun || operationOptions.dryRun === true)
        return {
          dryRun: true,
          channelId: channel.id,
          webhookId: String(webhookId),
          name: String(settings.name),
          updated: true,
        };
      if (!client.fetchWebhook)
        throw Object.assign(new Error("Webhook update is unavailable."), {
          code: "WEBHOOKS_UNSUPPORTED",
          exitCode: 1,
        });
      const webhook = await client.fetchWebhook(String(webhookId));
      const updated = await webhook.edit({
        name: String(settings.name),
        reason: operationOptions.reason,
      });
      return {
        id: updated.id ?? String(webhookId),
        name: updated.name ?? String(settings.name),
        channelId: channel.id,
        updated: true,
      };
    },
    delete: async (webhookId, operationOptions = {}) => {
      requireChannelPermission(channel.id, "ManageWebhooks");
      requireApproval("Deleting a webhook", operationOptions);
      if (dryRun || operationOptions.dryRun === true)
        return {
          dryRun: true,
          channelId: channel.id,
          webhookId: String(webhookId),
          deleted: true,
        };
      if (!client.fetchWebhook)
        throw Object.assign(new Error("Webhook deletion is unavailable."), {
          code: "WEBHOOKS_UNSUPPORTED",
          exitCode: 1,
        });
      const webhook = await client.fetchWebhook(String(webhookId));
      await webhook.delete(operationOptions.reason);
      return { id: String(webhookId), deleted: true };
    },
  };
}
